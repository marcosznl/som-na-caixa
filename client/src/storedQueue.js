const STORAGE_KEY = "som-na-caixa:savedQueue";

export function getStoredQueue() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item) => item && typeof item.videoId === "string" && typeof item.title === "string")
      .slice(0, 20);
  } catch {
    return [];
  }
}

export function storeQueue(queue) {
  try {
    if (!Array.isArray(queue) || queue.length === 0) return;
    const slim = queue.slice(0, 20).map(({ videoId, title }) => ({ videoId, title }));
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(slim));
  } catch {
    // localStorage indisponível (ex.: navegação privada restrita)
  }
}

export function clearStoredQueue() {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignora
  }
}
