const STORAGE_KEY = "som-na-caixa:savedQueue";
const PLAYLISTS_KEY = "som-na-caixa:playlists";

function sanitizeTracks(tracks) {
  if (!Array.isArray(tracks)) return [];
  return tracks
    .filter((item) => item && typeof item.videoId === "string" && typeof item.title === "string")
    .slice(0, 20)
    .map(({ videoId, title }) => ({ videoId, title }));
}

export function getStoredQueue() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return sanitizeTracks(JSON.parse(raw));
  } catch {
    return [];
  }
}

export function storeQueue(queue) {
  try {
    const slim = sanitizeTracks(queue);
    if (slim.length === 0) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(slim));
  } catch {
    // localStorage indisponível
  }
}

export function clearStoredQueue() {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignora
  }
}

export function getSavedPlaylists() {
  try {
    const raw = window.localStorage.getItem(PLAYLISTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((p) => p && typeof p.id === "string" && typeof p.name === "string")
      .map((p) => ({ id: p.id, name: p.name.slice(0, 32), tracks: sanitizeTracks(p.tracks) }))
      .filter((p) => p.tracks.length > 0)
      .slice(0, 12);
  } catch {
    return [];
  }
}

export function saveNamedPlaylist(name, tracks) {
  const cleanName = String(name || "").trim().slice(0, 32);
  const slim = sanitizeTracks(tracks);
  if (!cleanName || slim.length === 0) return getSavedPlaylists();
  const current = getSavedPlaylists().filter(
    (p) => p.name.toLowerCase() !== cleanName.toLowerCase()
  );
  const next = [{ id: `${Date.now()}`, name: cleanName, tracks: slim }, ...current].slice(0, 12);
  try {
    window.localStorage.setItem(PLAYLISTS_KEY, JSON.stringify(next));
  } catch {
    // ignora
  }
  return next;
}

export function deleteNamedPlaylist(id) {
  const next = getSavedPlaylists().filter((p) => p.id !== id);
  try {
    window.localStorage.setItem(PLAYLISTS_KEY, JSON.stringify(next));
  } catch {
    // ignora
  }
  return next;
}
