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

function GhostSvg({ idKey, color, mood, isDj, isCheer }) {
  const gradBodyId = `ghost-body-${idKey}`;
  const gradRimId = `ghost-rim-${idKey}`;
  const gradGlossId = `ghost-gloss-${idKey}`;

  return (
    <svg
      className="ghost__svg"
      viewBox="0 0 80 84"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        {/* Brilho 3D suave estilo vinyl/clay */}
        <radialGradient id={gradBodyId} cx="36%" cy="24%" r="74%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.46" />
          <stop offset="38%" stopColor="#ffffff" stopOpacity="0.08" />
          <stop offset="72%" stopColor="#000000" stopOpacity="0.04" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0.34" />
        </radialGradient>
        <linearGradient id={gradRimId} x1="40" y1="10" x2="40" y2="76" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.32" />
          <stop offset="55%" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0.28" />
        </linearGradient>
        <radialGradient id={gradGlossId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Bracinhos fofos e rechonchudos integrados ao corpo */}
      <g className={`ghost__arm ghost__arm--left${isCheer ? " is-raised" : ""}`}>
        <path
          d={
            isCheer
              ? "M20 44 C11 40, 6 31, 11 26 C15 22, 22 28, 24 36 Z"
              : "M19 45 C10 47, 7 54, 12 58 C16 61, 22 56, 23 49 Z"
          }
          fill={color}
        />
        <path
          d={
            isCheer
              ? "M20 44 C11 40, 6 31, 11 26 C15 22, 22 28, 24 36 Z"
              : "M19 45 C10 47, 7 54, 12 58 C16 61, 22 56, 23 49 Z"
          }
          fill={`url(#${gradBodyId})`}
        />
      </g>
      <g className={`ghost__arm ghost__arm--right${isCheer ? " is-raised" : ""}`}>
        <path
          d={
            isCheer
              ? "M60 44 C69 40, 74 31, 69 26 C65 22, 58 28, 56 36 Z"
              : "M61 45 C70 47, 73 54, 68 58 C64 61, 58 56, 57 49 Z"
          }
          fill={color}
        />
        <path
          d={
            isCheer
              ? "M60 44 C69 40, 74 31, 69 26 C65 22, 58 28, 56 36 Z"
              : "M61 45 C70 47, 73 54, 68 58 C64 61, 58 56, 57 49 Z"
          }
          fill={`url(#${gradBodyId})`}
        />
      </g>

      {/* Silhueta gordinha de sino com 3 ondas bem macias na base (igual ao mockup) */}
      <path
        d="M16 42 C16 22, 25 12, 40 12 C55 12, 64 22, 64 42 C64 55, 66 64, 63 70 C60 75, 54 75, 50 71 C47 68, 45 68, 43 71 C41 75, 39 75, 37 71 C35 68, 33 68, 30 71 C26 75, 20 75, 17 70 C14 64, 16 55, 16 42 Z"
        fill={color}
      />
      <path
        d="M16 42 C16 22, 25 12, 40 12 C55 12, 64 22, 64 42 C64 55, 66 64, 63 70 C60 75, 54 75, 50 71 C47 68, 45 68, 43 71 C41 75, 39 75, 37 71 C35 68, 33 68, 30 71 C26 75, 20 75, 17 70 C14 64, 16 55, 16 42 Z"
        fill={`url(#${gradBodyId})`}
      />
      <path
        d="M16 42 C16 22, 25 12, 40 12 C55 12, 64 22, 64 42 C64 55, 66 64, 63 70 C60 75, 54 75, 50 71 C47 68, 45 68, 43 71 C41 75, 39 75, 37 71 C35 68, 33 68, 30 71 C26 75, 20 75, 17 70 C14 64, 16 55, 16 42 Z"
        stroke={`url(#${gradRimId})`}
        strokeWidth="1.2"
      />

      {/* Reflexo especular suave na testa */}
      <ellipse
        cx="31"
        cy="24"
        rx="11"
        ry="6.5"
        transform="rotate(-22 31 24)"
        fill={`url(#${gradGlossId})`}
      />

      {/* Fone de ouvido branco encorpado para o DJ */}
      {isDj && (
        <g className="ghost__headphones">
          <path
            d="M15 39 C15 19, 25 8, 40 8 C55 8, 65 19, 65 39"
            stroke="#e8eaf2"
            strokeWidth="5.2"
            strokeLinecap="round"
          />
          <path
            d="M17 37 C17 19, 26 9.5, 40 9.5 C54 9.5, 63 19, 63 37"
            stroke="#ffffff"
            strokeWidth="2"
            strokeLinecap="round"
            opacity="0.85"
          />
          <rect x="9.5" y="32" width="9" height="17" rx="4.5" fill="#f2f3f8" stroke="#c8ccdc" strokeWidth="1" />
          <rect x="61.5" y="32" width="9" height="17" rx="4.5" fill="#f2f3f8" stroke="#c8ccdc" strokeWidth="1" />
          <rect x="16.5" y="34.5" width="3" height="12" rx="1.5" fill="#2c2e3e" />
          <rect x="60.5" y="34.5" width="3" height="12" rx="1.5" fill="#2c2e3e" />
        </g>
      )}

      {/* Bochechas rosadas fofas */}
      {mood !== "afk" && mood !== "meh" && (
        <g opacity="0.34">
          <ellipse cx="25.5" cy="45.5" rx="4.5" ry="2.6" fill="#ff7eb6" />
          <ellipse cx="54.5" cy="45.5" rx="4.5" ry="2.6" fill="#ff7eb6" />
        </g>
      )}

      {/* Olhos e boquinha estilo mockup */}
      {mood === "happy" ? (
        <g>
          <path
            d="M27.5 40.5 C29.2 36.8, 33.3 36.8, 35 40.5"
            stroke="#16161d"
            strokeWidth="3.1"
            strokeLinecap="round"
          />
          <path
            d="M45 40.5 C46.7 36.8, 50.8 36.8, 52.5 40.5"
            stroke="#16161d"
            strokeWidth="3.1"
            strokeLinecap="round"
          />
          <path
            d="M35.5 46.5 Q40 53.5 44.5 46.5 Z"
            fill="#16161d"
          />
          <path
            d="M37.5 49.6 Q40 51.4 42.5 49.6"
            stroke="#ff8fab"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </g>
      ) : mood === "afk" ? (
        <g stroke="#16161d" strokeWidth="2.6" strokeLinecap="round">
          <path d="M28 40 C30 42.5, 33.5 42.5, 35.5 40" />
          <path d="M44.5 40 C46.5 42.5, 50 42.5, 52 40" />
          <circle cx="40" cy="48" r="2.2" fill="#16161d" stroke="none" opacity="0.65" />
        </g>
      ) : mood === "meh" ? (
        <g stroke="#16161d" strokeWidth="2.8" strokeLinecap="round">
          <line x1="28" y1="39.5" x2="35" y2="41" />
          <line x1="52" y1="39.5" x2="45" y2="41" />
          <line x1="36" y1="49" x2="44" y2="49" strokeWidth="2.4" />
        </g>
      ) : (
        <g className="ghost__eyes">
          <ellipse cx="31.5" cy="39.5" rx="3.9" ry="4.5" fill="#16161d" />
          <ellipse cx="48.5" cy="39.5" rx="3.9" ry="4.5" fill="#16161d" />
          {/* Brilho duplo nos olhos */}
          <circle cx="30.2" cy="37.8" r="1.5" fill="#ffffff" />
          <circle cx="32.7" cy="41.2" r="0.8" fill="#ffffff" opacity="0.8" />
          <circle cx="47.2" cy="37.8" r="1.5" fill="#ffffff" />
          <circle cx="49.7" cy="41.2" r="0.8" fill="#ffffff" opacity="0.8" />
          {/* Sorrisinho discreto */}
          <path
            d="M36.8 46.8 Q40 49.8 43.2 46.8"
            stroke="#16161d"
            strokeWidth="2.3"
            strokeLinecap="round"
          />
        </g>
      )}
    </svg>
  );
}

export default function Dancefloor({ users, currentDjId, currentTrack, chatHistory, myId }) {
  const [now, setNow] = useState(() => Date.now());

  const latestMessageAt = chatHistory.length > 0 ? chatHistory[chatHistory.length - 1].at : 0;
  useEffect(() => {
    if (!latestMessageAt) return;
    const remaining = latestMessageAt + BUBBLE_TTL_MS - Date.now();
    if (remaining <= 0) return;
    const timer = setTimeout(() => setNow(Date.now()), remaining + 80);
    return () => clearTimeout(timer);
  }, [latestMessageAt, now]);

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

  const { rows, overflowCount } = useMemo(() => {
    const floorUsers = users.filter((u) => u.id !== currentDjId);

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
          <GhostSvg
            idKey={user.id.replace(/[^a-zA-Z0-9]/g, "")}
            color={color}
            mood={mood}
            isDj={isDj}
            isCheer={isCheer}
          />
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
    <>
      {/* DJ posicionado exatamente atrás da mesa ilustrada no palco */}
      <div className="stage-canvas__dj">
        {currentDj && renderGhost(currentDj, { isDj: true })}
      </div>

      {/* Pista de fantasminhas dançando sobre o piso 3D */}
      <div className={`stage-canvas__crowd${isPlaying ? " is-playing" : ""}`}>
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
    </>
  );
}
