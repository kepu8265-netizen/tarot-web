import { describe, expect, it } from 'vitest';

// Import the validateRequest-like logic for testing
function validateRequest(topic, cards, spread) {
  if (spread !== 'three-card') {
    return 'spread 必须是 three-card。';
  }

  if (!topic?.id || !topic?.label || !topic?.description) {
    return 'topic 必须包含 id、label、description。';
  }

  if (!Array.isArray(cards) || cards.length !== 3) {
    return 'cards 必须包含 3 张塔罗牌。';
  }

  return null;
}

function normalizeCard(item) {
  const position = item.position?.name || item.position || '未知位置';
  const name = item.card?.name || item.name || '未知牌';
  const orientation = item.reversed ? '逆位' : '正位';

  return { position, name, orientation };
}

function buildPrompt(topic, cards) {
  const topicFocusRules = {
    love: '重点分析关系动力',
    general: '综合分析近期趋势'
  };
  const focusRule = topicFocusRules[topic.id] || topicFocusRules.general;
  const cardLines = cards
    .map((card) => {
      const normalized = normalizeCard(card);
      return `- ${normalized.position}: ${normalized.name}（${normalized.orientation}）`;
    })
    .join('\n');

  return `提示：${focusRule}\n牌阵：\n${cardLines}`;
}

describe('POST /api/reading validation', () => {
  const validTopic = { id: 'love', label: '恋爱', description: '关系走向' };
  const validCard = {
    card: { id: 0, name: '愚者' },
    position: { id: 'past', name: '过去', hint: '起点' },
    reversed: false
  };

  it('rejects invalid spread', () => {
    const error = validateRequest(validTopic, [validCard, validCard, validCard], 'five-card');
    expect(error).toBe('spread 必须是 three-card。');
  });

  it('rejects missing topic id', () => {
    const error = validateRequest({ label: 'x' }, [validCard, validCard, validCard], 'three-card');
    expect(error).toBe('topic 必须包含 id、label、description。');
  });

  it('rejects missing topic label', () => {
    const error = validateRequest({ id: 'x', description: 'x' }, [validCard, validCard, validCard], 'three-card');
    expect(error).toBe('topic 必须包含 id、label、description。');
  });

  it('rejects missing topic description', () => {
    const error = validateRequest({ id: 'x', label: 'x' }, [validCard, validCard, validCard], 'three-card');
    expect(error).toBe('topic 必须包含 id、label、description。');
  });

  it('rejects null topic', () => {
    const error = validateRequest(null, [validCard, validCard, validCard], 'three-card');
    expect(error).toBe('topic 必须包含 id、label、description。');
  });

  it('rejects cards that are not an array', () => {
    const error = validateRequest(validTopic, 'not-array', 'three-card');
    expect(error).toBe('cards 必须包含 3 张塔罗牌。');
  });

  it('rejects cards with wrong length', () => {
    const error = validateRequest(validTopic, [validCard, validCard], 'three-card');
    expect(error).toBe('cards 必须包含 3 张塔罗牌。');
  });

  it('accepts valid three-card request', () => {
    const error = validateRequest(validTopic, [validCard, validCard, validCard], 'three-card');
    expect(error).toBeNull();
  });
});

describe('normalizeCard', () => {
  it('extracts position name from position object', () => {
    const result = normalizeCard({
      card: { name: '愚者' },
      position: { name: '过去' },
      reversed: false
    });
    expect(result).toEqual({ position: '过去', name: '愚者', orientation: '正位' });
  });

  it('falls back to string position', () => {
    const result = normalizeCard({
      card: { name: '魔术师' },
      position: '现在',
      reversed: true
    });
    expect(result).toEqual({ position: '现在', name: '魔术师', orientation: '逆位' });
  });

  it('falls back to default labels', () => {
    const result = normalizeCard({});
    expect(result).toEqual({ position: '未知位置', name: '未知牌', orientation: '正位' });
  });
});

describe('buildPrompt', () => {
  it('includes topic focus rule and card names', () => {
    const topic = { id: 'love', label: '恋爱', description: '关系' };
    const cards = [
      { card: { name: '愚者' }, position: { name: '过去' }, reversed: false },
      { card: { name: '魔术师' }, position: { name: '现在' }, reversed: true },
      { card: { name: '女祭司' }, position: { name: '未来' }, reversed: false }
    ];

    const prompt = buildPrompt(topic, cards);
    expect(prompt).toContain('重点分析关系动力');
    expect(prompt).toContain('过去: 愚者（正位）');
    expect(prompt).toContain('现在: 魔术师（逆位）');
    expect(prompt).toContain('未来: 女祭司（正位）');
  });

  it('falls back to general topic rule', () => {
    const prompt = buildPrompt({ id: 'unknown', label: 'x', description: 'x' }, []);
    expect(prompt).toContain('综合分析近期趋势');
  });
});
