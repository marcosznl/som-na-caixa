// Mantém o deslocamento (clock skew) entre o relógio local e o servidor,
// compensando metade do tempo de ida e volta (RTT).
let clockOffsetMs = 0;

export function syncClock(socket) {
  const sentAt = Date.now();
  socket.emit("clock:ping", (response) => {
    if (typeof response?.serverNow !== "number") return;
    const receivedAt = Date.now();
    const midpoint = (sentAt + receivedAt) / 2;
    clockOffsetMs = response.serverNow - midpoint;
  });
}

export function serverNow() {
  return Date.now() + clockOffsetMs;
}
