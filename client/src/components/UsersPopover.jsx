import { useEffect, useRef, useState } from "react";
import { nameToColor } from "../nameColor";
import { socket } from "../socket";
import { isSoundEnabled, setSoundEnabled } from "../sound";

const STATUS_OPTIONS = [
  { id: "listening", icon: "🎧", label: "Ouvindo" },
  { id: "vibing", icon: "🔥", label: "Na pista" },
  { id: "afk", icon: "☕", label: "AFK" },
];

const STATUS_MAP = Object.fromEntries(STATUS_OPTIONS.map((s) => [s.id, s]));

export default function UsersPopover({ users, booth, currentDjId, hostId, myId }) {
  const [open, setOpen] = useState(false);
  const [soundOn, setSoundOn] = useState(isSoundEnabled);
  const wrapRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    function handleOutside(event) {
      if (wrapRef.current && !wrapRef.current.contains(event.target)) {
        setOpen(false);
      }
    }
    function handleKey(event) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  const boothIds = new Set(booth.map((u) => u.id));
  const me = users.find((u) => u.id === myId);
  const myStatus = me?.status || "listening";

  function handleStatusChange(nextStatus) {
    socket.emit("user:setStatus", nextStatus);
  }

  function handleToggleSound() {
    const next = !soundOn;
    setSoundOn(next);
    setSoundEnabled(next);
  }

  return (
    <div className="users-popover" ref={wrapRef}>
      <button
        type="button"
        className="users-popover__trigger"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        title="Ver quem está na sala e seu status"
      >
        <span className="room__user-count-icon">👥 </span>
        {users.length}
        <span className="room__user-count-label"> na sala</span>
      </button>

      {open && (
        <div className="users-popover__panel" role="dialog" aria-label="Pessoas na sala">
          <div className="users-popover__section">
            <div className="users-popover__title">Seu status</div>
            <div className="users-popover__statuses">
              {STATUS_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className={`users-popover__status-btn${myStatus === opt.id ? " is-active" : ""}`}
                  onClick={() => handleStatusChange(opt.id)}
                >
                  {opt.icon} {opt.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              className="users-popover__sound-btn"
              onClick={handleToggleSound}
            >
              {soundOn ? "🔔 Alertas sonoros: Ligados" : "🔕 Alertas sonoros: Desligados"}
            </button>
          </div>

          <div className="users-popover__title">Na sala ({users.length})</div>
          <ul className="users-popover__list">
            {users.map((user) => {
              const color = nameToColor(user.name);
              const isDj = user.id === currentDjId;
              const isHost = user.id === hostId;
              const inBooth = boothIds.has(user.id);
              const st = STATUS_MAP[user.status] || STATUS_MAP.listening;
              return (
                <li key={user.id} className="users-popover__item">
                  <span
                    className="users-popover__avatar"
                    style={{ background: user.icon ? "var(--surface-secondary)" : color }}
                  >
                    {user.icon || user.name.slice(0, 1).toUpperCase()}
                  </span>
                  <div className="users-popover__meta">
                    <span className="users-popover__name" style={{ color }}>
                      {isHost ? "👑 " : ""}
                      {user.name}
                      {user.id === myId ? " (você)" : ""}
                    </span>
                    <span className="users-popover__status-label">
                      {st.icon} {st.label}
                    </span>
                  </div>
                  {isDj ? (
                    <span className="users-popover__badge users-popover__badge--dj">DJ</span>
                  ) : inBooth ? (
                    <span className="users-popover__badge">Fila</span>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
