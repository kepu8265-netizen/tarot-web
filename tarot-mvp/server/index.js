import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import rateLimit from 'express-rate-limit';

dotenv.config();

const app = express();
const port = process.env.PORT || 3001;
const deepseekModel = process.env.DEEPSEEK_MODEL || 'deepseek-v4-flash';

app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json({ limit: '10kb' }));

const readingLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: '请求过于频繁，请15分钟后再试。' }
});

const topicFocusRules = {
  love: '重点分析关系动力、情绪投入、边界、主动/被动、沟通方式。不要承诺"对方一定喜欢你"或"一定会复合"。',
  career: '重点分析工作机会、能力发挥、风险、合作关系、长期发展。不要承诺升职发财。',
  study: '重点分析学习状态、拖延、复习策略、考试风险、执行力。给出具体学习建议。',
  money: '重点分析收支、风险、机会、消费冲动、资源配置。不要做投资建议或保证收益。',
  relationship: '重点分析社交压力、人际边界、误解、合作、信任。避免挑拨关系。',
  self: '重点分析内在冲突、情绪模式、行动阻力、成长方向。不要替代心理治疗。',
  general: '综合分析近期趋势、提醒、行动重点。'
};

function getDeepSeekErrorMessage(status, data) {
  if (status === 401) {
    return 'DeepSeek API Key 无效、未激活，或不属于 DeepSeek 平台。请检查 .env。';
  }

  if (status === 402) {
    return 'DeepSeek 账户余额不足，请检查账户额度。';
  }

  if (status === 429) {
    return 'DeepSeek 请求过于频繁，请稍后再试。';
  }

  return data?.error?.message || 'AI解读失败，请稍后再试。';
}

function normalizeCard(item) {
  const position = item.position?.name || item.position || '未知位置';
  const name = item.card?.name || item.name || '未知牌';
  const orientation = item.reversed ? '逆位' : '正位';

  return { position, name, orientation };
}

function buildPrompt(topic, cards) {
  const focusRule = topicFocusRules[topic.id] || topicFocusRules.general;
  const cardLines = cards
    .map((card) => {
      const normalized = normalizeCard(card);
      return `- ${normalized.position}: ${normalized.name}（${normalized.orientation}）`;
    })
    .join('\n');

  return `你是一位专业塔罗解读师，也具备理性心理分析能力。

用户选择的占卜方向：
${topic.label}
${topic.description}

该方向的分析重点：
${focusRule}

牌阵：三牌阵（过去 / 现在 / 未来）

抽到的牌：
${cardLines}

请严格按照以下结构输出：

【占卜方向】
说明本次解读聚焦的领域。

【牌阵总览】
用 2-3 句话总结三张牌形成的整体故事线。

【过去：牌名（正位/逆位）】
解释这张牌在过去位置的含义。

【现在：牌名（正位/逆位）】
解释当前核心状态。

【未来：牌名（正位/逆位）】
解释趋势与可能的发展。

【核心提醒】
指出当前最需要注意的一件事。

【行动建议】
1.
2.
3.

【一句话结论】
用一句简洁、有力量的话收尾。

规则：
- 不能做绝对预言
- 不能使用恐吓式表达
- 不能说"命运注定"
- 不鼓励迷信依赖
- 必须给现实行动建议
- 语言要有神秘感，但必须清晰具体
- 不要只写空泛鸡汤`;
}

function sendError(res, status, error) {
  return res.status(status).json({
    success: false,
    error
  });
}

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

app.post('/api/reading', readingLimiter, async (req, res) => {
  const apiKey = process.env.DEEPSEEK_API_KEY?.trim();
  const cards = req.body?.cards;
  const topic = req.body?.topic;
  const spread = req.body?.spread || 'three-card';
  const stream = req.body?.stream !== false;

  if (!apiKey || apiKey === 'your_deepseek_api_key_here') {
    return sendError(res, 500, '请先在 .env 中配置有效的 DEEPSEEK_API_KEY。');
  }

  const validationError = validateRequest(topic, cards, spread);
  if (validationError) {
    return sendError(res, 400, validationError);
  }

  try {
    const response = await fetch('https://api.deepseek.com/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: deepseekModel,
        messages: [
          {
            role: 'system',
            content:
              '你是一位温和、专业、清晰的塔罗解读师。你的表达兼具神秘感与理性心理分析，不做绝对预言，不恐吓用户，不替代医疗、法律、投资或心理治疗建议。'
          },
          {
            role: 'user',
            content: buildPrompt(topic, cards)
          }
        ],
        temperature: 0.78,
        stream
      })
    });

    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      return sendError(res, response.status, getDeepSeekErrorMessage(response.status, data));
    }

    if (stream) {
      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');
      res.setHeader('X-Accel-Buffering', 'no');

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() || '';

          for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed || !trimmed.startsWith('data: ')) continue;

            const data = trimmed.slice(6);
            if (data === '[DONE]') {
              res.write('data: [DONE]\n\n');
              continue;
            }

            try {
              const parsed = JSON.parse(data);
              const content = parsed?.choices?.[0]?.delta?.content;
              if (content) {
                res.write(`data: ${JSON.stringify({ content })}\n\n`);
              }
            } catch {
              // skip unparseable chunks
            }
          }
        }
      } finally {
        reader.releaseLock();
      }

      res.end();
    } else {
      const data = await response.json().catch(() => ({}));
      const reading = data?.choices?.[0]?.message?.content;

      if (!reading) {
        return sendError(res, 500, 'AI解读失败，请稍后再试。');
      }

      return res.json({
        success: true,
        reading
      });
    }
  } catch {
    return sendError(res, 500, 'AI解读失败，请稍后再试。');
  }
});

app.use((err, _req, res, _next) => {
  console.error(err);
  return sendError(res, 500, '服务器暂时无法处理请求，请稍后再试。');
});

app.listen(port, () => {
  console.log(`Tarot API server running at http://localhost:${port}`);
  console.log(`DeepSeek model: ${deepseekModel}`);
});

export default app;
