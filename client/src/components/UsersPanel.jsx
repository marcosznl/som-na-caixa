import { useState } from "react";
import { nameToColor, initialOf } from "../nameColor";
import { socket } from "../socket";
import { isSoundEnabled, setSoundEnabled } from "../sound";
import {
  GHOST_COLORS,
  GHOST_STYLES,
  GHOST_DANCES,
  getStoredGhost,
  storeGhost,
} from "../storedGhost";
import { GhostSvg } from "./Dancefloor";

const STATUS_OPTIONS = [
  { id: "listening", label: "Ouvindo" },
  { id: "vibing", label: "Na pista" },
  { id: "afk", label: "AFK" },
];
const STATUS_MAP = Object.fromEntries(STATUS_OPTIONS.map((s) => [s.id, s]));

const COLOR_LABELS = {
  auto: "Automática",
  "#5ce0a8": "Menta",
  "#ff6b6b": "Coral",
  "#5ec2ff": "Azul",
  "#a78bfa": "Roxo",
  "#e879c6": "Rosa",
  "#fbbf24": "Dourado",
  "#38e8d4": "Turquesa",
  "#ff9e6d": "Pêssego",
};

const STYLE_LABELS = {
  classic: "Clássico",
  shades: "Óculos",
  cap: "Boné",
  crown: "Coroa",
  star: "Estrela",
  bowtie: "Gravata",
};

const DANCE_LABELS = {
  auto: "Auto",
  "dance-hop": "Pulo",
  "dance-sway": "Balanço",
  "dance-spin": "Giro",
  "dance-bass": "Grave",
  "dance-cheer": "Festa",
  "dance-float": "Flutuar",
};

export default function UsersPanel({ users, booth, currentDjId, hostId, myId }) {
  const [soundOn, setSoundOn] = useState(isSoundEnabled);
  const [localGhost, setLocalGhost] = useState(getStoredGhost);
  const boothIds = new Set(booth.map((u) => u.id));
  const me = users.find((u) => u.id === myId);
  const myStatus = me?.status || "listening";
  const myGhost = me?.ghost || localGhost;
  const previewColor =
    myGhost.color && myGhost.color !== "auto"
      ? myGhost.color
      : nameToColor(me?.name || "Você");
  const previewDance =
    myGhost.dance && myGhost.dance !== "auto" ? myGhost.dance : "dance-idle";

  function handleGhostChange(patch) {
    const next = { ...myGhost, ...patch };
    setLocalGhost(next);
    storeGhost(next);
    socket.emit("user:setGhost", next);
  }

  function handleStatusChange(nextStatus) {
    socket.emit("user:setStatus", nextStatus);
  }

  function handleToggleSound() {
    const next = !soundOn;
    setSoundOn(next);
    setSoundEnabled(next);
  }

  return (
    <div className="sidebar-panel users-panel">
      <div className="ghost-picker">
        <div className="ghost-picker__top">
          <div
            className="ghost-picker__preview"
            style={{ "--preview-color": previewColor }}
          >
            <div className={`ghost__body ghost-picker__preview-body ${previewDance}`}>
              <GhostSvg
                idKey="picker-preview"
                color={previewColor}
                style={myGhost.style || "classic"}
                poseVariant={2}
              />
            </div>
          </div>
          <div className="ghost-picker__intro">
            <div className="users-popover__title">Meu fantasminha</div>
            <span className="ghost-picker__subtitle">
              Escolha cor, estilo e dança na pista.
            </span>
          </div>
        </div>

        <div className="ghost-picker__group">
          <span className="ghost-picker__label">Cor</span>
          <div className="ghost-picker__swatches">
            {GHOST_COLORS.map((c) => {
              const active = (myGhost.color || "auto") === c;
              return (
                <button
                  key={c}
                  type="button"
                  className={`ghost-picker__swatch${c === "auto" ? " ghost-picker__swatch--auto" : ""}${active ? " is-active" : ""}`}
                  style={c !== "auto" ? { background: c } : undefined}
                  onClick={() => handleGhostChange({ color: c })}
                  title={COLOR_LABELS[c] || c}
                  aria-label={`Cor ${COLOR_LABELS[c] || c}`}
                />
              );
            })}
          </div>
        </div>

        <div className="ghost-picker__group">
          <span className="ghost-picker__label">Estilo</span>
          <div className="ghost-picker__pills">
            {GHOST_STYLES.map((st) => (
              <button
                key={st}
                type="button"
                className={`ghost-picker__pill${(myGhost.style || "classic") === st ? " is-active" : ""}`}
                onClick={() => handleGhostChange({ style: st })}
              >
                {STYLE_LABELS[st] || st}
              </button>
            ))}
          </div>
        </div>

        <div className="ghost-picker__group">
          <span className="ghost-picker__label">Dança</span>
          <div className="ghost-picker__pills">
            {GHOST_DANCES.map((dance) => (
              <button
                key={dance}
                type="button"
                className={`ghost-picker__pill${(myGhost.dance || "auto") === dance ? " is-active" : ""}`}
                onClick={() => handleGhostChange({ dance })}
              >
                {DANCE_LABELS[dance] || dance}
              </button>
            ))}
          </div>
        </div>
      </div>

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
              {opt.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="users-popover__sound-btn"
          onClick={handleToggleSound}
        >
          {soundOn ? "Alertas sonoros: Ligados" : "Alertas sonoros: Desligados"}
        </button>
      </div>

      <ul className="users-popover__list users-panel__list">
        {users.map((user) => {
          const color =
            user.ghost?.color && user.ghost.color !== "auto"
              ? user.ghost.color
              : nameToColor(user.name);
          const isDj = user.id === currentDjId;
          const isHost = user.id === hostId;
          const inBooth = boothIds.has(user.id);
          const st = STATUS_MAP[user.status] || STATUS_MAP.listening;
          return (
            <li key={user.id} className="users-popover__item">
              <span className="users-popover__avatar" style={{ background: color }}>
                {initialOf(user.name)}
              </span>
              <div className="users-popover__meta">
                <span className="users-popover__name" style={{ color }}>
                  {user.name}
                  {user.id === myId ? " (você)" : ""}
                </span>
                <span className="users-popover__status-label">
                  {st.label}
                  {isHost ? " · Anfitrião" : ""}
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
  );
}
