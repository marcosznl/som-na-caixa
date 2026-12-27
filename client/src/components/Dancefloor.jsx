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

function GhostSvg({ idKey, color, mood, isDj, isCheer, poseVariant }) {
  const gradBodyId = `ghost-body-${idKey}`;
  const gradGlowId = `ghost-glow-${idKey}`;

  // Poses de bracinhos fiéis à imagem de referência (um levantado, dois levantados, ou abertos)
  const leftUp = isCheer || poseVariant === 0 || poseVariant === 2;
  const rightUp = isCheer || poseVariant === 1 || poseVariant === 2;

  return (
    <svg
      className="ghost__svg"
      viewBox="0 0 80 84"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        {/* Sombreamento 3D fosco/luminoso idêntico aos fantasmas da imagem */}
        <radialGradient id={gradBodyId} cx="42%" cy="22%" r="76%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.42" />
          <stop offset="42%" stopColor="#ffffff" stopOpacity="0.06" />
          <stop offset="78%" stopColor="#000000" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0.28" />
        </radialGradient>
        <radialGradient id={gradGlowId} cx="50%" cy="18%" r="48%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Bracinhos minimalistas integrados ao corpo (sem contorno, mesma cor + gradiente) */}
      {!isDj && (
        <>
          <path
            className={`ghost__arm ghost__arm--left${leftUp ? " is-raised" : ""}`}
            d={
              leftUp
                ? "M22 46 C14 43, 9 35, 13 31 C16 28, 22 33, 25 40 Z"
                : "M21 47 C13 49, 10 55, 14 57 C17 59, 22 55, 24 50 Z"
            }
            fill={color}
          />
          <path
            d={
              leftUp
                ? "M22 46 C14 43, 9 35, 13 31 C16 28, 22 33, 25 40 Z"
                : "M21 47 C13 49, 10 55, 14 57 C17 59, 22 55, 24 50 Z"
            }
            fill={`url(#${gradBodyId})`}
          />
          <path
            className={`ghost__arm ghost__arm--right${rightUp ? " is-raised" : ""}`}
            d={
              rightUp
                ? "M58 46 C66 43, 71 35, 67 31 C64 28, 58 33, 55 40 Z"
                : "M59 47 C67 49, 70 55, 66 57 C63 59, 58 55, 56 50 Z"
            }
            fill={color}
          />
          <path
            d={
              rightUp
                ? "M58 46 C66 43, 71 35, 67 31 C64 28, 58 33, 55 40 Z"
                : "M59 47 C67 49, 70 55, 66 57 C63 59, 58 55, 56 50 Z"
            }
            fill={`url(#${gradBodyId})`}
          />
        </>
      )}

      {/* Silhueta limpa de fantasminha de lençol/pera com base ondulada suave (igual à imagem) */}
      <path
        d="M21 42 C21 22, 28 13, 40 13 C52 13, 59 22, 59 42 C59 54, 63 63, 61 68 C59 72, 54 71, 51 69 C48 67, 46 67, 44 70 C42 73, 38 73, 36 70 C34 67, 32 67, 29 69 C26 71, 21 72, 19 68 C17 63, 21 54, 21 42 Z"
        fill={color}
      />
      <path
        d="M21 42 C21 22, 28 13, 40 13 C52 13, 59 22, 59 42 C59 54, 63 63, 61 68 C59 72, 54 71, 51 69 C48 67, 46 67, 44 70 C42 73, 38 73, 36 70 C34 67, 32 67, 29 69 C26 71, 21 72, 19 68 C17 63, 21 54, 21 42 Z"
        fill={`url(#${gradBodyId})`}
      />
      <ellipse cx="40" cy="24" rx="14" ry="9" fill={`url(#${gradGlowId})`} />

      {/* Fone de ouvido branco/prata liso pro DJ */}
      {isDj && (
        <g className="ghost__headphones">
          <path
            d="M19 39 C19 19, 27 9, 40 9 C53 9, 61 19, 61 39"
            stroke="#e4e7f2"
            strokeWidth="4.6"
            strokeLinecap="round"
          />
          <rect x="14" y="32" width="7.5" height="16" rx="3.8" fill="#f1f3fa" />
          <rect x="58.5" y="32" width="7.5" height="16" rx="3.8" fill="#f1f3fa" />
        </g>
      )}

      {/* Dois olhinhos ovais verticais escuros minimalistas — sem boca e sem bochecha, igual à imagem */}
      {mood === "afk" ? (
        <g stroke="#14121d" strokeWidth="2.4" strokeLinecap="round">
          <path d="M30 39 Q33 41.5 36 39" />
          <path d="M44 39 Q47 41.5 50 39" />
        </g>
      ) : mood === "meh" ? (
        <g stroke="#14121d" strokeWidth="2.6" strokeLinecap="round">
          <line x1="30" y1="38" x2="36" y2="39.5" />
          <line x1="50" y1="38" x2="44" y2="39.5" />
        </g>
      ) : (
        <g className="ghost__eyes">
          <ellipse cx="34" cy="38.5" rx="2.7" ry="5.1" fill="#14121d" />
          <ellipse cx="46" cy="38.5" rx="2.7" ry="5.1" fill="#14121d" />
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
            poseVariant={hash % 4}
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
