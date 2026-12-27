// Sons suaves sintetizados com Web Audio API (sem arquivos MP3 externos).
const SOUND_KEY = "som-na-caixa:soundAlerts";
let audioCtx = null;

export function isSoundEnabled() {
  try {
    return window.localStorage.getItem(SOUND_KEY) !== "off";
  } catch {
    return true;
  }
}

export function setSoundEnabled(enabled) {
  try {
    window.localStorage.setItem(SOUND_KEY, enabled ? "on" : "off");
  } catch {
    // ignora
  }
}

function getContext() {
  if (typeof window === "undefined") return null;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  if (!audioCtx) audioCtx = new AudioCtx();
  if (audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playNotes(notes) {
  if (!isSoundEnabled()) return;
  const ctx = getContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  notes.forEach(({ freq, start, duration, gain = 0.08 }) => {
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now + start);
    amp.gain.setValueAtTime(0.0001, now + start);
    amp.gain.exponentialRampToValueAtTime(gain, now + start + 0.02);
    amp.gain.exponentialRampToValueAtTime(0.0001, now + start + duration);
    osc.connect(amp);
    amp.connect(ctx.destination);
    osc.start(now + start);
    osc.stop(now + start + duration + 0.02);
  });
}

// Acorde suave de duas notas quando chega sua vez de tocar como DJ.
export function playTurnChime() {
  playNotes([
    { freq: 523.25, start: 0, duration: 0.22, gain: 0.08 },
    { freq: 659.25, start: 0.14, duration: 0.3, gain: 0.09 },
  ]);
}

// Toque curto quando alguém cita @seuNome no chat.
export function playMentionChime() {
  playNotes([{ freq: 783.99, start: 0, duration: 0.18, gain: 0.06 }]);
}
