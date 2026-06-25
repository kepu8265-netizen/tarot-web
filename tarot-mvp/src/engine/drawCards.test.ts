import { describe, expect, it } from 'vitest';
import type { SpreadPosition } from '../data/spreads';
import type { TarotCardInfo } from '../data/tarotDeck';
import { drawCards } from './drawCards';

const deck: TarotCardInfo[] = [
  { id: 0, name: '愚者', arcana: '大阿尔卡那', suit: 'major', image: '/cards/major/00_the_fool.jpg' },
  { id: 1, name: '魔术师', arcana: '大阿尔卡那', suit: 'major', image: '/cards/major/01_the_magician.jpg' },
  { id: 2, name: '女祭司', arcana: '大阿尔卡那', suit: 'major', image: '/cards/major/02_the_high_priestess.jpg' },
  { id: 3, name: '皇后', arcana: '大阿尔卡那', suit: 'major', image: '/cards/major/03_the_empress.jpg' }
];

const spread: SpreadPosition[] = [
  { id: 'past', name: '过去', hint: '起点' },
  { id: 'present', name: '现在', hint: '核心' },
  { id: 'future', name: '未来', hint: '趋势' }
];

describe('drawCards', () => {
  it('draws one unique card for each spread position', () => {
    const result = drawCards(deck, spread, () => 0.1);

    expect(result).toHaveLength(3);
    expect(result.map((card) => card.position.name)).toEqual(['过去', '现在', '未来']);
    expect(new Set(result.map((card) => card.card.id)).size).toBe(3);
    expect(result.every((card) => typeof card.reversed === 'boolean')).toBe(true);
  });

  it('throws when the deck is smaller than the spread', () => {
    expect(() => drawCards(deck.slice(0, 2), spread)).toThrow('Deck must contain at least as many cards as spread positions.');
  });

  it('produces roughly 50% reversed cards over many draws', () => {
    let reversedCount = 0;
    const iterations = 1000;

    for (let i = 0; i < iterations; i++) {
      const result = drawCards(deck, spread);
      reversedCount += result.filter((card) => card.reversed).length;
    }

    const rate = reversedCount / (iterations * spread.length);
    expect(rate).toBeGreaterThan(0.35);
    expect(rate).toBeLessThan(0.65);
  });
});
