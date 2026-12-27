import { useEffect, useRef, useState } from "react";
import { nameToColor } from "../nameColor";

export default function UsersPopover({ users, booth, currentDjId, myId }) {
  const [open, setOpen] = useState(false);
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

  return (
    <div className="users-popover" ref={wrapRef}>
      <button
        type="button"
        className="users-popover__trigger"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        title="Ver quem está na sala"
      >
        <span className="room__user-count-icon">👥 </span>
        {users.length}
        <span className="room__user-count-label"> na sala</span>
      </button>

      {open && (
        <div className="users-popover__panel" role="dialog" aria-label="Pessoas na sala">
          <div className="users-popover__title">
            Na sala ({users.length})
          </div>
          <ul className="users-popover__list">
            {users.map((user) => {
              const color = nameToColor(user.name);
              const isDj = user.id === currentDjId;
              const inBooth = boothIds.has(user.id);
              return (
                <li key={user.id} className="users-popover__item">
                  <span
                    className="users-popover__avatar"
                    style={{ background: user.icon ? "var(--surface-secondary)" : color }}
                  >
                    {user.icon || user.name.slice(0, 1).toUpperCase()}
                  </span>
                  <span className="users-popover__name" style={{ color }}>
                    {user.name}
                    {user.id === myId ? " (você)" : ""}
                  </span>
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
