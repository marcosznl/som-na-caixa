// Extrai o ID de um vídeo do YouTube a partir de várias formas de URL
// (watch?v=, youtu.be/, embed/, shorts/) ou aceita um ID puro (11 caracteres).
const ID_RE = /^[a-zA-Z0-9_-]{11}$/;
const PLAYLIST_RE = /^[a-zA-Z0-9_-]{10,64}$/;

export function extractYoutubeId(input) {
  if (!input) return null;
  const trimmed = input.trim();

  if (ID_RE.test(trimmed)) return trimmed;

  try {
    const url = new URL(trimmed);
    if (url.hostname === "youtu.be") {
      const id = url.pathname.slice(1);
      return ID_RE.test(id) ? id : null;
    }
    if (url.hostname.includes("youtube.com")) {
      if (url.pathname === "/watch") {
        const id = url.searchParams.get("v");
        return id && ID_RE.test(id) ? id : null;
      }
      const embedMatch = url.pathname.match(/\/(embed|shorts)\/([a-zA-Z0-9_-]{11})/);
      if (embedMatch) return embedMatch[2];
    }
  } catch {
    // não era uma URL válida
  }
  return null;
}

// Extrai o ID de uma playlist do YouTube (?list=PL..., /playlist?list=...).
// Ignora mixes automáticos (RD...) que a API de playlists não lista.
export function extractPlaylistId(input) {
  if (!input) return null;
  try {
    const url = new URL(input.trim());
    if (!url.hostname.includes("youtube.com") && url.hostname !== "youtu.be") return null;
    const list = url.searchParams.get("list");
    if (!list || !PLAYLIST_RE.test(list) || list.startsWith("RD")) return null;
    // Só trata como importação de playlist se for /playlist ou se não houver ?v=
    if (url.pathname === "/playlist" || !url.searchParams.get("v")) {
      return list;
    }
  } catch {
    // não era uma URL válida
  }
  return null;
}
