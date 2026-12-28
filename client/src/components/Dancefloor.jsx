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
const BUBBLE_TTL_MS = 10000;
const BUBBLE_MAX_CHARS = 90;

function hashString(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i += 1) {
    hash = (hash * 31 + str.charCodeAt(i)) | 0;
  }
  return Math.abs(hash);
}

const CROWD_BODY_PATH =
  "M 24 42 C 24 21, 33 14, 48 14 C 63 14, 72 21, 72 42 C 72 54, 76 64, 76 72 C 76 78.5, 69.5 80.5, 64 78.5 C 60.5 77.2, 58.5 77.2, 55.5 79 C 52 81.2, 44 81.2, 40.5 79 C 37.5 77.2, 35.5 77.2, 32 78.5 C 26.5 80.5, 20 78.5, 20 72 C 20 64, 24 54, 24 42 Z";

const DJ_BODY_PATH =
  "M 19 54 C 19 32, 30 25, 48 25 C 66 25, 77 32, 77 54 C 77 69, 80 83, 80 96 L 16 96 C 16 83, 19 69, 19 54 Z";

const LEFT_ARM_UP = "M 27 54 C 17 51, 9 43, 11 36.5 C 12.8 31.5, 19.5 34, 25 43 Z";
const LEFT_ARM_OUT = "M 26 48 C 16 51, 10 58, 13.5 62.5 C 16.5 66, 23.5 62.5, 27 56 Z";

const RIGHT_ARM_UP = "M 69 54 C 79 51, 87 43, 85 36.5 C 83.2 31.5, 76.5 34, 71 43 Z";
const RIGHT_ARM_OUT = "M 70 48 C 80 51, 86 58, 82.5 62.5 C 79.5 66, 72.5 62.5, 69 56 Z";

const DJ_HAND_LEFT =
  "M 20 79 C 15.5 82.5, 16.5 91.5, 24.5 94.2 C 30.5 96, 35 91, 32.5 85 C 30.5 80.5, 24.5 76.5, 20 79 Z";
const DJ_HAND_RIGHT =
  "M 76 79 C 80.5 82.5, 79.5 91.5, 71.5 94.2 C 65.5 96, 61 91, 63.5 85 C 65.5 80.5, 71.5 76.5, 76 79 Z";

export function GhostSvg({
  idKey,
  color,
  mood = "normal",
  isDj = false,
  isCheer = false,
  poseVariant = 0,
  style = "classic",
}) {
  const clipId = `ghost-clip-${idKey}`;
  const gradHighlightId = `ghost-hi-${idKey}`;
  const gradBottomId = `ghost-bot-${idKey}`;
  const gradSheenId = `ghost-sheen-${idKey}`;
  const gradFloorId = `ghost-floor-${idKey}`;
  const gradHpBandId = `ghost-hp-band-${idKey}`;
  const gradHpCupId = `ghost-hp-cup-${idKey}`;
  const gradGoldId = `ghost-gold-${idKey}`;

  // Varied poses matching reference image (left raised, right raised, both raised, or arms out)
  const effectivePose = isCheer && poseVariant === 3 ? 2 : poseVariant;
  const leftUp = effectivePose === 0 || effectivePose === 2;
  const rightUp = effectivePose === 1 || effectivePose === 2;

  const leftArmPath = leftUp ? LEFT_ARM_UP : LEFT_ARM_OUT;
  const rightArmPath = rightUp ? RIGHT_ARM_UP : RIGHT_ARM_OUT;
  const eyeY = isDj ? 56 : 41.5;

  return (
    <svg
      className="ghost__svg"
      viewBox="0 0 96 96"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        {/* Unified silhouette clipPath so 3D matte-vinyl shading flows seamlessly across body + arms */}
        <clipPath id={clipId}>
          {isDj ? (
            <path d={DJ_BODY_PATH} />
          ) : (
            <>
              <path d={leftArmPath} />
              <path d={rightArmPath} />
              <path d={CROWD_BODY_PATH} />
            </>
          )}
        </clipPath>

        {/* Bright pastel upper highlight + subtle edge depth (3D matte-vinyl night-light look) */}
        <radialGradient
          id={gradHighlightId}
          gradientUnits="userSpaceOnUse"
          cx="46"
          cy="22"
          r="58"
        >
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.56" />
          <stop offset="32%" stopColor="#ffffff" stopOpacity="0.2" />
          <stop offset="66%" stopColor="#ffffff" stopOpacity="0.02" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0.14" />
        </radialGradient>

        {/* Subtle deeper bottom shading for plush 3D grounding */}
        <linearGradient
          id={gradBottomId}
          gradientUnits="userSpaceOnUse"
          x1="48"
          y1="50"
          x2="48"
          y2="83"
        >
          <stop offset="0%" stopColor="#000000" stopOpacity="0" />
          <stop offset="58%" stopColor="#000000" stopOpacity="0.06" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0.26" />
        </linearGradient>

        {/* Soft crown sheen */}
        <radialGradient id={gradSheenId} cx="50%" cy="35%" r="55%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.38" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>

        {/* Soft colored floor glow shadow underneath crowd ghosts */}
        {!isDj && (
          <radialGradient id={gradFloorId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={color} stopOpacity="0.52" />
            <stop offset="55%" stopColor={color} stopOpacity="0.2" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </radialGradient>
        )}

        {/* Sleek white/silver over-ear headphone gradients for DJ ghost */}
        {isDj && (
          <>
            <linearGradient
              id={gradHpBandId}
              gradientUnits="userSpaceOnUse"
              x1="48"
              y1="20"
              x2="48"
              y2="58"
            >
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="55%" stopColor="#dfe4f2" />
              <stop offset="100%" stopColor="#aeb6cc" />
            </linearGradient>
            <linearGradient
              id={gradHpCupId}
              gradientUnits="userSpaceOnUse"
              x1="0"
              y1="44"
              x2="0"
              y2="65"
            >
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="50%" stopColor="#e2e6f3" />
              <stop offset="100%" stopColor="#a8b0c8" />
            </linearGradient>
          </>
        )}

        {/* Warm gold gradient for crown and star accessories */}
        {(style === "crown" || style === "star") && (
          <linearGradient id={gradGoldId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#fff3a8" />
            <stop offset="50%" stopColor="#fbbf24" />
            <stop offset="100%" stopColor="#d97706" />
          </linearGradient>
        )}
      </defs>

      {/* Soft colored floor glow underneath crowd ghosts */}
      {!isDj && <ellipse cx="48" cy="87" rx="23" ry="5.5" fill={`url(#${gradFloorId})`} />}

      {/* Base unified silhouette (body + seamlessly merged arms) */}
      {isDj ? (
        <path d={DJ_BODY_PATH} fill={color} />
      ) : (
        <g>
          <path
            className={`ghost__arm ghost__arm--left${leftUp ? " is-raised" : ""}`}
            d={leftArmPath}
            fill={color}
          />
          <path
            className={`ghost__arm ghost__arm--right${rightUp ? " is-raised" : ""}`}
            d={rightArmPath}
            fill={color}
          />
          <path d={CROWD_BODY_PATH} fill={color} />
        </g>
      )}

      {/* Seamless 3D matte-vinyl shading clipped to the combined body + arms */}
      <g clipPath={`url(#${clipId})`}>
        <rect x="0" y="0" width="96" height="96" fill={`url(#${gradHighlightId})`} />
        <rect x="0" y="0" width="96" height="96" fill={`url(#${gradBottomId})`} />
        <ellipse cx="48" cy={isDj ? 33 : 22.5} rx="17" ry="8" fill={`url(#${gradSheenId})`} />
      </g>

      {/* DJ tiny hands resting forward toward the turntables */}
      {isDj && (
        <g className="ghost__dj-hands">
          <path d={DJ_HAND_LEFT} fill="#000000" opacity="0.16" transform="translate(0, 1.5)" />
          <path d={DJ_HAND_RIGHT} fill="#000000" opacity="0.16" transform="translate(0, 1.5)" />
          <path d={DJ_HAND_LEFT} fill={color} />
          <path d={DJ_HAND_LEFT} fill={`url(#${gradHighlightId})`} />
          <path d={DJ_HAND_RIGHT} fill={color} />
          <path d={DJ_HAND_RIGHT} fill={`url(#${gradHighlightId})`} />
        </g>
      )}

      {/* Sleek white/silver over-ear headphones snugly hugging the DJ crown */}
      {isDj && (
        <g className="ghost__headphones">
          <path
            d="M 19 54 C 19 31.5, 29.5 25, 48 25 C 66.5 25, 77 31.5, 77 54"
            stroke="#2a2d40"
            strokeWidth="2.4"
            strokeLinecap="round"
            opacity="0.65"
          />
          <path
            d="M 17 55 C 17 29.5, 28.5 22.5, 48 22.5 C 67.5 22.5, 79 29.5, 79 55"
            stroke={`url(#${gradHpBandId})`}
            strokeWidth="5"
            strokeLinecap="round"
          />
          <rect x="17.8" y="46" width="3.8" height="16.5" rx="1.9" fill="#2b2d3f" />
          <rect x="11.5" y="44" width="8" height="20.5" rx="4" fill={`url(#${gradHpCupId})`} />
          <rect x="74.4" y="46" width="3.8" height="16.5" rx="1.9" fill="#2b2d3f" />
          <rect x="76.5" y="44" width="8" height="20.5" rx="4" fill={`url(#${gradHpCupId})`} />
        </g>
      )}

      {/* Two simple solid dark vertical oval eyes — no mouth, no rosy cheeks, no sparkles */}
      {mood === "afk" ? (
        <g stroke="#171524" strokeWidth="2.5" strokeLinecap="round">
          <path d={`M 37 ${eyeY} Q 40.5 ${eyeY + 2.8} 44 ${eyeY}`} />
          <path d={`M 52 ${eyeY} Q 55.5 ${eyeY + 2.8} 59 ${eyeY}`} />
        </g>
      ) : mood === "meh" ? (
        <g stroke="#171524" strokeWidth="2.6" strokeLinecap="round">
          <line x1="37" y1={eyeY - 0.5} x2="44" y2={eyeY + 1} />
          <line x1="59" y1={eyeY - 0.5} x2="52" y2={eyeY + 1} />
        </g>
      ) : (
        <g className="ghost__eyes">
          <ellipse cx="40.5" cy={eyeY} rx="3.1" ry="5.5" fill="#171524" />
          <ellipse cx="55.5" cy={eyeY} rx="3.1" ry="5.5" fill="#171524" />
        </g>
      )}

      {/* Minimalist matte-3D vector accessories */}
      {style === "shades" && (
        <g className="ghost__accessory ghost__accessory--shades">
          <rect
            x="30.5"
            y={eyeY - 5.5}
            width="15.5"
            height="10.8"
            rx="4"
            fill="#141320"
            stroke="#32344a"
            strokeWidth="1.2"
          />
          <rect
            x="50"
            y={eyeY - 5.5}
            width="15.5"
            height="10.8"
            rx="4"
            fill="#141320"
            stroke="#32344a"
            strokeWidth="1.2"
          />
          <path
            d={`M 45.8 ${eyeY - 1.4} Q 48 ${eyeY - 3.2} 50.2 ${eyeY - 1.4}`}
            stroke="#32344a"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path
            d={`M 33.5 ${eyeY - 3} L 38 ${eyeY - 3} L 35 ${eyeY + 2.2} L 33 ${eyeY + 2.2} Z`}
            fill="#ffffff"
            opacity="0.22"
          />
          <path
            d={`M 53 ${eyeY - 3} L 57.5 ${eyeY - 3} L 54.5 ${eyeY + 2.2} L 52.5 ${eyeY + 2.2} Z`}
            fill="#ffffff"
            opacity="0.22"
          />
        </g>
      )}

      {style === "cap" && (
        <g
          className="ghost__accessory ghost__accessory--cap"
          transform={isDj ? "translate(0, 11)" : undefined}
        >
          <path
            d="M 28 24 C 29 12, 37 8, 48 8 C 59 8, 67 12, 68 24 Z"
            fill="#1e2030"
          />
          <path
            d="M 32 18 C 35 12, 41 10, 48 10 C 55 10, 61 12, 64 18"
            stroke="#ffffff"
            strokeOpacity="0.16"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M 26 23.5 C 36 20, 56 20, 74 24.5 C 76 25, 75.5 27.8, 72 28 C 58 26.5, 40 26.5, 26.5 26 C 25 25.8, 25 24, 26 23.5 Z"
            fill="#2c2f45"
          />
          <circle cx="48" cy="8.2" r="2.1" fill="#3a3e59" />
        </g>
      )}

      {style === "crown" && (
        <g
          className="ghost__accessory ghost__accessory--crown"
          transform={isDj ? "translate(0, 5)" : undefined}
        >
          <path
            d="M 36 16 L 38 7.5 L 43.5 12 L 48 5 L 52.5 12 L 58 7.5 L 60 16 C 54 17.5, 42 17.5, 36 16 Z"
            fill={`url(#${gradGoldId})`}
            stroke="#b45309"
            strokeWidth="0.9"
            strokeLinejoin="round"
          />
          <circle cx="38" cy="7" r="1.4" fill="#fff7cc" />
          <circle cx="48" cy="4.6" r="1.6" fill="#fff7cc" />
          <circle cx="58" cy="7" r="1.4" fill="#fff7cc" />
        </g>
      )}

      {style === "star" && (
        <g
          className="ghost__accessory ghost__accessory--star"
          transform={`translate(60, ${isDj ? 34 : 23})`}
        >
          <path
            d="M 0 -7.5 L 2 -2.2 L 7.5 -2.2 L 3.1 1.1 L 4.7 6.5 L 0 3.2 L -4.7 6.5 L -3.1 1.1 L -7.5 -2.2 L -2 -2.2 Z"
            fill="#000000"
            opacity="0.18"
            transform="translate(0, 1.2)"
          />
          <path
            d="M 0 -7.5 L 2 -2.2 L 7.5 -2.2 L 3.1 1.1 L 4.7 6.5 L 0 3.2 L -4.7 6.5 L -3.1 1.1 L -7.5 -2.2 L -2 -2.2 Z"
            fill={`url(#${gradGoldId})`}
            stroke="#ffffff"
            strokeOpacity="0.45"
            strokeWidth="0.7"
            strokeLinejoin="round"
          />
        </g>
      )}

      {style === "bowtie" && (
        <g
          className="ghost__accessory ghost__accessory--bowtie"
          transform={`translate(48, ${isDj ? 69.5 : 55.5})`}
        >
          <path
            d="M -11 -4.8 L -1.5 -1 L -1.5 1 L -11 4.8 C -12.6 5.2, -13.5 3.6, -13.5 0 C -13.5 -3.6, -12.6 -5.2, -11 -4.8 Z"
            fill="#1b1929"
          />
          <path
            d="M 11 -4.8 L 1.5 -1 L 1.5 1 L 11 4.8 C 12.6 5.2, 13.5 3.6, 13.5 0 C 13.5 -3.6, 12.6 -5.2, 11 -4.8 Z"
            fill="#1b1929"
          />
          <rect x="-3" y="-3.2" width="6" height="6.4" rx="2.4" fill="#2c2942" />
          <ellipse cx="-7" cy="-1.4" rx="2.8" ry="1" fill="#ffffff" opacity="0.2" />
          <ellipse cx="7" cy="-1.4" rx="2.8" ry="1" fill="#ffffff" opacity="0.2" />
        </g>
      )}
    </svg>
  );
}

function splitStaggeredRows(visible) {
  const n = visible.length;
  if (n <= 6) {
    return [visible];
  }
  if (n <= 12) {
    // Larger back row + slightly smaller front row so front ghosts nestle cleanly into the gaps
    const backCount = n % 2 === 0 ? n / 2 + 1 : Math.ceil(n / 2);
    const frontCount = n - backCount;
    return [visible.slice(frontCount), visible.slice(0, frontCount)];
  }
  // 3 rows with natural staggered counts (e.g. 6 / 5 / 4 or 7 / 6 / 5)
  const frontCount = Math.floor(n / 3);
  const midCount = Math.round((n - frontCount) / 2);
  const backCount = n - frontCount - midCount;
  return [
    visible.slice(n - backCount),
    visible.slice(frontCount, frontCount + midCount),
    visible.slice(0, frontCount),
  ].filter((r) => r.length > 0);
}

export default function Dancefloor({ users, currentDjId, currentTrack, chatHistory, myId }) {
  const [now, setNow] = useState(() => Date.now());

  const nextExpiryAt = useMemo(() => {
    let earliest = 0;
    for (let i = chatHistory.length - 1; i >= 0; i -= 1) {
      const msg = chatHistory[i];
      if (msg.system || !msg.authorId) continue;
      const exp = msg.at + BUBBLE_TTL_MS;
      if (exp <= now) break;
      earliest = earliest === 0 ? exp : Math.min(earliest, exp);
    }
    return earliest;
  }, [chatHistory, now]);

  useEffect(() => {
    if (!nextExpiryAt) return;
    const remaining = nextExpiryAt - Date.now();
    if (remaining <= 0) {
      const timer = setTimeout(() => setNow(Date.now()), 0);
      return () => clearTimeout(timer);
    }
    const timer = setTimeout(() => setNow(Date.now()), remaining + 80);
    return () => clearTimeout(timer);
  }, [nextExpiryAt]);

  const recentBubbles = useMemo(() => {
    const map = new Map();
    for (let i = chatHistory.length - 1; i >= 0; i -= 1) {
      const msg = chatHistory[i];
      if (msg.system || !msg.authorId) continue;
      if (now - msg.at > BUBBLE_TTL_MS) break;
      if (!map.has(msg.authorId)) {
        const snippet = msg.poll ? msg.poll.question : msg.text;
        map.set(
          msg.authorId,
          snippet.length > BUBBLE_MAX_CHARS
            ? `${snippet.slice(0, BUBBLE_MAX_CHARS - 1)}…`
            : snippet
        );
      }
    }
    return map;
  }, [chatHistory, now]);

  const currentDj = users.find((u) => u.id === currentDjId) || null;
  const djBubble = currentDj ? recentBubbles.get(currentDj.id) : null;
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

    return { rows: splitStaggeredRows(visible), overflowCount: overflow };
  }, [users, currentDjId, myId, recentBubbles, likedSet]);

  function renderGhost(user, { isDj = false, slotIdx = 0, rowIdx = 0 } = {}) {
    const hash = hashString(user.name);
    const customGhost = user.ghost || null;
    const color =
      customGhost?.color && customGhost.color !== "auto"
        ? customGhost.color
        : nameToColor(user.name);
    const danceClass =
      customGhost?.dance && customGhost.dance !== "auto"
        ? customGhost.dance
        : DANCE_STYLES[hash % DANCE_STYLES.length];
    const ghostStyle = customGhost?.style || "classic";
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
    const isCheer =
      !isDj &&
      activeDance &&
      (danceClass === "dance-cheer" || danceClass === "dance-hop" || isLiked);

    // Subtle organic wave offset for crowd ghosts so rows look naturally staggered, never a rigid grid
    const staggerY = isDj ? 0 : ((slotIdx + rowIdx) % 2 === 0 ? -3 : 3) + ((hash % 3) - 1);

    // DJ ghost uses gentle idle bob when playing so it never jumps into the video screen or lifts off the desk
    const bodyAnimClass = isDj
      ? "dance-idle"
      : activeDance
        ? danceClass
        : "dance-idle";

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
          ...(staggerY ? { transform: `translateY(${staggerY}px)` } : null),
        }}
      >
        {!isDj && bubble && <div className="ghost__bubble">{bubble}</div>}
        <div className={`ghost__body ${bodyAnimClass}`}>
          <GhostSvg
            idKey={`${isDj ? "dj" : "fl"}-${user.id.replace(/[^a-zA-Z0-9]/g, "")}`}
            color={color}
            mood={mood}
            isDj={isDj}
            isCheer={isCheer}
            poseVariant={hash % 4}
            style={ghostStyle}
          />
        </div>
        {!isDj && <span className="ghost__shadow" />}
        <span className="ghost__name">
          {isDj ? (/^dj\b/i.test(user.name) ? user.name : `DJ ${user.name}`) : user.name}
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
      {djBubble && <div className="stage-canvas__dj-bubble">{djBubble}</div>}

      {/* Pista de fantasminhas dançando sobre o piso 3D */}
      <div className={`stage-canvas__crowd${isPlaying ? " is-playing" : ""}`}>
        <div className={`dancefloor__crowd dancefloor__crowd--rows-${rows.length}`}>
          {rows.map((row, rowIdx) => (
            <div
              key={rowIdx}
              className={`dancefloor__row dancefloor__row--depth-${rows.length - 1 - rowIdx}`}
            >
              {row.map((user, slotIdx) => renderGhost(user, { slotIdx, rowIdx }))}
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
