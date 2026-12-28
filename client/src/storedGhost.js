// Personalização do fantasminha da pista. As mesmas listas existem no servidor
// (server/src/index.js) pra validar — mantenha as duas em sincronia.
export const GHOST_COLORS = [
  "auto",
  "#5ce0a8",
  "#ff6b6b",
  "#5ec2ff",
  "#a78bfa",
  "#e879c6",
  "#fbbf24",
  "#38e8d4",
  "#ff9e6d",
];

export const GHOST_STYLES = [
  "classic",
  "shades",
  "cap",
  "crown",
  "star",
  "bowtie",
];

export const GHOST_DANCES = [
  "auto",
  "dance-hop",
  "dance-sway",
  "dance-spin",
  "dance-bass",
  "dance-cheer",
  "dance-float",
];

export const DEFAULT_GHOST = {
  color: "auto",
  style: "classic",
  dance: "auto",
};

const STORAGE_KEY = "somnacaixa-ghost";

function sanitizeGhost(raw) {
  if (!raw || typeof raw !== "object") return { ...DEFAULT_GHOST };
  return {
    color: GHOST_COLORS.includes(raw.color) ? raw.color : DEFAULT_GHOST.color,
    style: GHOST_STYLES.includes(raw.style) ? raw.style : DEFAULT_GHOST.style,
    dance: GHOST_DANCES.includes(raw.dance) ? raw.dance : DEFAULT_GHOST.dance,
  };
}

export function getStoredGhost() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_GHOST };
    return sanitizeGhost(JSON.parse(raw));
  } catch {
    return { ...DEFAULT_GHOST };
  }
}

export function storeGhost(ghost) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sanitizeGhost(ghost)));
  } catch {
    // localStorage indisponível (modo privado, etc.) — sem problema, só não
    // vai lembrar da escolha na próxima visita.
  }
}
