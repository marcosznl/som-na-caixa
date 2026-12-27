import { useEffect, useMemo, useState } from "react";
import { nameToColor } from "../nameColor";

const DANCE_STYLES = [
  "dance-hop",
  "dance-sway",
  "dance-spin",
  "dance-bass",
  "dance-cheer",
  "dance-float",
];

const MAX_VISIBLE_FLOOR = 18;
const BUBBLE_TTL_MS = 5500;

function hashString(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i += 1) {
    hash = (hash * 31 + str.charCodeAt(i)) | 0;
  }
  return Math.abs(hash);
}

function GhostSvg({ color, mood, isDj, isCheer }) {
  return (
    <svg
      className="ghost__svg"
      viewBox="0 0 64 70"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Bracinhos */}
      <ellipse
        className={`ghost__arm ghost__arm--left${isCheer ? " is-raised" : ""}`}
        cx="11"
        cy={isCheer ? "32" : "41"}
        rx="5.5"
        ry="4"
        transform={isCheer ? "rotate(-32 11 32)" : "rotate(20 11 41)"}
        fill={color}
      />
      <ellipse
        className={`ghost__arm ghost__arm--right${isCheer ? " is-raised" : ""}`}
        cx="53"
        cy={isCheer ? "32" : "41"}
        rx="5.5"
        ry="4"
        transform={isCheer ? "rotate(32 53 32)" : "rotate(-20 53 41)"}
        fill={color}
      />

      {/* Corpo do fantasminha */}
      <path
        d="M14 34C14 20.5 22 12 32 12C42 12 50 20.5 50 34V57.5C50 59.5 47.7 60.6 46.1 59.3L43 56.8C41.8 55.8 40.1 55.8 38.9 56.8L35.2 59.8C33.4 61.2 30.6 61.2 28.8 59.8L25.1 56.8C23.9 55.8 22.2 55.8 21 56.8L17.9 59.3C16.3 60.6 14 59.5 14 57.5V34Z"
        fill={color}
      />

      {/* Brilho suave no topo do corpo */}
      <ellipse cx="26" cy="23" rx="6" ry="3.5" transform="rotate(-24 26 23)" fill="rgba(255,255,255,0.28)" />

      {/* Fone de ouvido para o DJ */}
      {isDj && (
        <g className="ghost__headphones">
          <path
            d="M13 31C13 17.5 21 9 32 9C43 9 51 17.5 51 31"
            stroke="#f5f5f7"
            strokeWidth="3.4"
            strokeLinecap="round"
          />
          <rect x="8.5" y="26.5" width="6.5" height="12" rx="3.2" fill="#f5f5f7" />
          <rect x="49" y="26.5" width="6.5" height="12" rx="3.2" fill="#f5f5f7" />
        </g>
      )}

      {/* Olhos / expressão */}
      {mood === "happy" ? (
        <g stroke="#141418" strokeWidth="2.6" strokeLinecap="round">
          <path d="M22.5 34.5C23.8 31.8 26.7 31.8 28 34.5" />
          <path d="M36 34.5C37.3 31.8 40.2 31.8 41.5 34.5" />
          <path d="M28.5 41.5C30.4 43.4 33.6 43.4 35.5 41.5" strokeWidth="2.2" />
        </g>
      ) : mood === "afk" ? (
        <g stroke="#141418" strokeWidth="2.3" strokeLinecap="round">
          <path d="M22.5 34C24 35.8 26.5 35.8 28 34" />
          <path d="M36 34C37.5 35.8 40 35.8 41.5 34" />
        </g>
      ) : mood === "meh" ? (
        <g stroke="#141418" strokeWidth="2.4" strokeLinecap="round">
          <line x1="22.5" y1="33.5" x2="28" y2="34.5" />
          <line x1="41.5" y1="33.5" x2="36" y2="34.5" />
          <line x1="29" y1="42" x2="35" y2="42" strokeWidth="2" />
        </g>
      ) : (
        <g className="ghost__eyes">
          <circle cx="25.5" cy="34" r="3.1" fill="#141418" />
          <circle cx="38.5" cy="34" r="3.1" fill="#141418" />
          <circle cx="26.5" cy="32.9" r="1.1" fill="#ffffff" />
          <circle cx="39.5" cy="32.9" r="1.1" fill="#ffffff" />
        </g>
      )}
    </svg>
  );
}

export default function Dancefloor({ users, currentDjId, currentTrack, chatHistory, myId }) {
  const [collapsed, setCollapsed] = useState(false);
  const [now, setNow] = useState(() => Date.now());

  // Atualiza o relógio apenas quando existem mensagens recentes para apagar o
  // balãozinho de fala depois de alguns segundos.
  const latestMessageAt = chatHistory.length > 0 ? chatHistory[chatHistory.length - 1].at : 0;
  useEffect(() => {
    if (!latestMessageAt) return;
    const remaining = latestMessageAt + BUBBLE_TTL_MS - Date.now();
    if (remaining <= 0) return;
    const timer = setTimeout(() => setNow(Date.now()), remaining + 80);
    return () => clearTimeout(timer);
  }, [latestMessageAt, now]);

  // Última mensagem recente de cada pessoa (balãozinho de fala sobre o fantasminha).
  const recentBubbles = useMemo(() => {
    const map = new Map();
    for (let i = chatHistory.length - 1; i >= 0; i -= 1) {
      const msg = chatHistory[i];
      if (msg.system || !msg.authorId) continue;
      if (now - msg.at > BUBBLE_TTL_MS) break;
      if (!map.has(msg.authorId)) {
        const snippet = msg.poll ? msg.poll.question : msg.text;
        map.set(msg.authorId, snippet.length > 36 ? `${snippet.slice(0, 35)}…` : snippet);
      }
    }
    return map;
  }, [chatHistory, now]);

  const currentDj = users.find((u) => u.id === currentDjId) || null;
  const likedSet = useMemo(() => new Set(currentTrack?.up || []), [currentTrack]);
  const dislikedSet = useMemo(() => new Set(currentTrack?.down || []), [currentTrack]);
  const isPlaying = Boolean(currentTrack);

  // Separa os ouvintes na pista (todos exceto o DJ que está na cabine).
  const { rows, overflowCount } = useMemo(() => {
    const floorUsers = users.filter((u) => u.id !== currentDjId);

    // Prioriza mostrar você, quem falou agora, quem curtiu e quem está na pista.
    const sorted = [...floorUsers].sort((a, b) => {
      const score = (u) => {
        if (u.id === myId) return 4;
        if (recentBubbles.has(u.id)) return 3;
        if (likedSet.has(u.id)) return 2;
        if (u.status === "afk") return 0;
        return 1;
      };
      return score(b) - score(a);
    });

    const visible = sorted.slice(0, MAX_VISIBLE_FLOOR);
    const overflow = Math.max(0, floorUsers.length - visible.length);

    // Organiza em 1, 2 ou 3 fileiras de profundidade conforme a lotação.
    let splitRows = [];
    if (visible.length <= 6) {
      splitRows = [visible];
    } else if (visible.length <= 12) {
      const mid = Math.ceil(visible.length / 2);
      splitRows = [visible.slice(mid), visible.slice(0, mid)];
    } else {
      const perRow = Math.ceil(visible.length / 3);
      splitRows = [
        visible.slice(perRow * 2),
        visible.slice(perRow, perRow * 2),
        visible.slice(0, perRow),
      ].filter((r) => r.length > 0);
    }

    return { rows: splitRows, overflowCount: overflow };
  }, [users, currentDjId, myId, recentBubbles, likedSet]);

  const djColor = currentDj ? nameToColor(currentDj.name) : "var(--accent)";

  function renderGhost(user, { isDj = false } = {}) {
    const color = nameToColor(user.name);
    const hash = hashString(user.name);
    const danceClass = DANCE_STYLES[hash % DANCE_STYLES.length];
    const delaySec = ((hash % 12) * 0.17).toFixed(2);
    const durationSec = (1.15 + (hash % 5) * 0.16).toFixed(2);

    const isAfk = user.status === "afk";
    const isLiked = likedSet.has(user.id) || user.status === "vibing";
    const isDisliked = dislikedSet.has(user.id);
    const bubble = recentBubbles.get(user.id);

    let mood = "normal";
    if (isAfk) mood = "afk";
    else if (isDisliked) mood = "meh";
    else if (isDj ? isPlaying : isLiked) mood = "happy";

    const activeDance = !isAfk && !isDisliked && isPlaying;
    const isCheer = activeDance && (danceClass === "dance-cheer" || danceClass === "dance-hop" || isLiked);

    return (
      <div
        key={user.id}
        className={`ghost${isDj ? " ghost--dj" : ""}${isAfk ? " ghost--afk" : ""}${
          isLiked && isPlaying ? " ghost--hyped" : ""
        }${user.id === myId ? " ghost--me" : ""}`}
        style={{
          "--ghost-color": color,
          "--dance-delay": `-${delaySec}s`,
          "--dance-duration": `${durationSec}s`,
        }}
      >
        {bubble && <div className="ghost__bubble">{bubble}</div>}
        <div className={`ghost__body${activeDance ? ` ${danceClass}` : " dance-idle"}`}>
          <GhostSvg color={color} mood={mood} isDj={isDj} isCheer={isCheer} />
        </div>
        <span className="ghost__shadow" />
        <span className="ghost__name">
          {isDj ? `DJ ${user.name}` : user.name}
          {isAfk ? " (AFK)" : ""}
        </span>
      </div>
    );
  }

  return (
    <div
      className={`dancefloor${collapsed ? " is-collapsed" : ""}${isPlaying ? " is-playing" : ""}`}
      style={{ "--stage-accent": djColor }}
    >
      <div className="dancefloor__topbar">
        <span className="dancefloor__label">Pista</span>
        <button
          type="button"
          className="dancefloor__toggle"
          onClick={() => setCollapsed((prev) => !prev)}
        >
          {collapsed ? "Mostrar pista" : "Recolher"}
        </button>
      </div>

      {!collapsed && (
        <div className="dancefloor__scene">
          <div className="dancefloor__grid" aria-hidden="true" />
          <div className="dancefloor__spotlight" aria-hidden="true" />

          {/* Cabine do DJ no centro elevado */}
          <div className="dancefloor__booth">
            {currentDj ? (
              renderGhost(currentDj, { isDj: true })
            ) : (
              <div className="dancefloor__booth-empty">Cabine livre</div>
            )}
            <div className="dancefloor__deck" aria-hidden="true">
              <span className="dancefloor__deck-wheel" />
              <span className="dancefloor__deck-bars">
                <i />
                <i />
                <i />
              </span>
              <span className="dancefloor__deck-wheel" />
            </div>
          </div>

          {/* Pista com até 3 fileiras de profundidade */}
          <div className={`dancefloor__crowd dancefloor__crowd--rows-${rows.length}`}>
            {rows.map((row, rowIdx) => (
              <div
                key={rowIdx}
                className={`dancefloor__row dancefloor__row--depth-${rows.length - 1 - rowIdx}`}
              >
                {row.map((user) => renderGhost(user))}
              </div>
            ))}
          </div>

          {overflowCount > 0 && (
            <span className="dancefloor__overflow">+{overflowCount} na pista</span>
          )}
        </div>
      )}
    </div>
  );
}
