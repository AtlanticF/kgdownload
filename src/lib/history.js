const STORAGE_KEY = 'kgdownload.history.v1';
const MAX_ITEMS = 20;

export function readHistory() {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveHistory(entry) {
  const items = readHistory().filter((item) => item.musicUrl !== entry.musicUrl);
  const next = [{ ...entry, savedAt: Date.now() }, ...items].slice(0, MAX_ITEMS);

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // 隐私模式下 localStorage 可能不可用，此时只保留本次会话的内存状态
  }

  return next;
}

export function clearHistory() {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // 同上
  }

  return [];
}
