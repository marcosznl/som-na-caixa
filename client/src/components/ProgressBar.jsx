import { useEffect, useState } from "react";
import { nameToColor } from "../nameColor";
import { serverNow } from "../clock";
import Equalizer from "./Equalizer";

function formatTime(totalSeconds) {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;
  const mm = hours > 0 ? String(minutes).padStart(2, "0") : String(minutes);
  const ss = String(seconds).padStart(2, "0");
  return hours > 0 ? `${hours}:${mm}:${ss}` : `${mm}:${ss}`;
}

export default function ProgressBar({ currentTrack }) {
  const [now, setNow] = useState(() => serverNow());
  const hasTrack = Boolean(currentTrack);

  useEffect(() => {
    if (!hasTrack) return;
    const interval = setInterval(() => setNow(serverNow()), 500);
    return () => clearInterval(interval);
  }, [hasTrack]);

  if (!currentTrack) {
    return (
      <div className="topbar-now topbar-now--idle">
        <span>Nenhuma música tocando</span>
      </div>
    );
  }

  const duration = currentTrack.duration;
  const rawElapsed = Math.max(0, (now - currentTrack.startedAt) / 1000);
  const elapsed = duration ? Math.min(duration, rawElapsed) : rawElapsed;
  const percent = duration ? Math.min(100, Math.max(0, (elapsed / duration) * 100)) : 0;
  const djColor = nameToColor(currentTrack.djName);

  return (
    <>
      <div className="topbar-now">
        <Equalizer />
        <strong className="topbar-now__title" title={currentTrack.title}>
          {currentTrack.title}
        </strong>
        <span className="topbar-now__sep">·</span>
        <span className="topbar-now__dj">
          {/^dj\b/i.test(currentTrack.djName) ? (
            <span style={{ color: djColor }}>{currentTrack.djName}</span>
          ) : (
            <>
              DJ <span style={{ color: djColor }}>{currentTrack.djName}</span>
            </>
          )}
        </span>
        <span className="topbar-now__sep">·</span>
        <span className="topbar-now__time">
          {formatTime(elapsed)}
          {duration ? ` / ${formatTime(duration)}` : ""}
        </span>
      </div>
      {duration && (
        <div className="topbar-progress" aria-hidden="true">
          <div
            className="topbar-progress__fill"
            style={{ width: `${percent}%` }}
          />
        </div>
      )}
    </>
  );
}
