const HISTORY_KEY = 'tarot-reading-history';

export type HistoryEntry = {
  id: string;
  timestamp: number;
  topic: { id: string; label: string; description: string };
  cards: Array<{
    position: { id: string; name: string; hint: string };
    card: { id: number; name: string };
    reversed: boolean;
  }>;
  reading: string;
};

export function loadHistory(): HistoryEntry[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const data = JSON.parse(raw);
    if (!Array.isArray(data)) return [];
    return data;
  } catch {
    return [];
  }
}

export function saveHistoryEntry(entry: HistoryEntry): void {
  const history = loadHistory();
  history.unshift(entry);
  // Keep max 50 entries
  const trimmed = history.slice(0, 50);
  localStorage.setItem(HISTORY_KEY, JSON.stringify(trimmed));
}

export function deleteHistoryEntry(id: string): void {
  const history = loadHistory();
  const filtered = history.filter((entry) => entry.id !== id);
  localStorage.setItem(HISTORY_KEY, JSON.stringify(filtered));
}

export function clearHistory(): void {
  localStorage.removeItem(HISTORY_KEY);
}
