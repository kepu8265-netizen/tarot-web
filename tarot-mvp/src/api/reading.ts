import type { TarotTopic } from '../data/topics';
import type { DrawnTarotCard } from '../engine/drawCards';

export type ReadingResponse = {
  success?: boolean;
  reading?: string;
  error?: string;
};

async function parseReadingResponse(response: Response): Promise<ReadingResponse> {
  const text = await response.text();

  if (!text) {
    throw new Error('后端没有返回内容，请确认服务已启动。');
  }

  try {
    return JSON.parse(text) as ReadingResponse;
  } catch {
    throw new Error('后端返回内容格式异常，请稍后再试。');
  }
}

export async function postReading(topic: TarotTopic, cards: DrawnTarotCard[]): Promise<string> {
  const response = await fetch('/api/reading', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      spread: 'three-card',
      topic,
      cards
    })
  });

  const data = await parseReadingResponse(response);

  if (!response.ok || data.success === false) {
    throw new Error(data.error || 'AI解读失败，请稍后再试。');
  }

  if (!data.reading) {
    throw new Error('AI解读结果为空，请稍后再试。');
  }

  return data.reading;
}

export async function postReadingStream(
  topic: TarotTopic,
  cards: DrawnTarotCard[],
  onChunk: (text: string) => void,
  signal?: AbortSignal
): Promise<string> {
  const response = await fetch('/api/reading', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      spread: 'three-card',
      topic,
      cards,
      stream: true
    }),
    signal
  });

  if (!response.ok) {
    const data = await response.json().catch(() => ({} as ReadingResponse));
    throw new Error(data.error || 'AI解读失败，请稍后再试。');
  }

  const contentType = response.headers.get('Content-Type') || '';

  if (contentType.includes('text/event-stream')) {
    const reader = response.body?.getReader();
    if (!reader) throw new Error('无法读取流式响应。');

    const decoder = new TextDecoder();
    let buffer = '';
    let fullText = '';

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
          if (data === '[DONE]') continue;

          try {
            const parsed = JSON.parse(data);
            const content = parsed?.content;
            if (content) {
              fullText += content;
              onChunk(fullText);
            }
          } catch {
            // skip unparseable chunks
          }
        }
      }
    } finally {
      reader.releaseLock();
    }

    return fullText;
  }

  // Fallback to non-streaming
  const data = await response.json().catch(() => ({} as ReadingResponse));
  if (!data.reading) throw new Error('AI解读结果为空，请稍后再试。');
  onChunk(data.reading);
  return data.reading;
}
