import { useMemo, useState } from "react";
import { nameToColor } from "../nameColor";
import { socket } from "../socket";

export default function History({ history, currentTrack, isInBooth }) {
  const [tab, setTab] = useState("history");
  const [addedIds, setAddedIds] = useState(() => new Set());
  const [feedback, setFeedback] = useState("");

  function handleAdd(entry) {
    setFeedback("");
    socket.emit("queue:add", { videoId: entry.videoId, title: entry.title }, (response) => {
      if (response?.error) {
        setFeedback(response.error);
        return;
      }
      setAddedIds((prev) => new Set(prev).add(entry.id));
    });
  }

  // Placar da sessão (DJ da Noite + músicas mais curtidas), combinando o
  // histórico com os votos ao vivo da música que está tocando agora.
  const leaderboard = useMemo(() => {
    const djMap = new Map();
    const tracks = history.map((entry) => {
      const isCurrent = currentTrack && entry.id === currentTrack.historyId;
      const up = isCurrent ? currentTrack.up.length : entry.up || 0;
      const down = isCurrent ? currentTrack.down.length : entry.down || 0;
      const prev = djMap.get(entry.djName) || { djName: entry.djName, likes: 0, plays: 0 };
      prev.likes += up;
      prev.plays += 1;
      djMap.set(entry.djName, prev);
      return { ...entry, up, down };
    });

    const topDjs = Array.from(djMap.values())
      .sort((a, b) => b.likes - a.likes || b.plays - a.plays)
      .slice(0, 5);

    const topTracks = tracks
      .filter((t) => t.up > 0)
      .sort((a, b) => b.up - a.up || a.down - b.down)
      .slice(0, 5);

    return { topDjs, topTracks };
  }, [history, currentTrack]);

  return (
    <div className="history">
      <div className="history__header">
        <h2>{tab === "history" ? "Já tocou aqui" : "Placar da sessão"}</h2>
        <div className="history__tabs" role="tablist">
          <button
            type="button"
            className={`history__tab${tab === "history" ? " is-active" : ""}`}
            onClick={() => setTab("history")}
          >
            Histórico
          </button>
          <button
            type="button"
            className={`history__tab${tab === "scores" ? " is-active" : ""}`}
            onClick={() => setTab("scores")}
          >
            🏆 Placar
          </button>
        </div>
      </div>

      {tab === "history" ? (
        <>
          {feedback && <p className="history__error">{feedback}</p>}
          {history.length === 0 && <p className="history__empty">Ainda não tocou nada.</p>}
          <ol className="history__list">
            {history.map((entry) => {
              const added = addedIds.has(entry.id);
              return (
                <li key={entry.id} className="history__item">
                  <img
                    className="history__thumb"
                    src={`https://i.ytimg.com/vi/${entry.videoId}/default.jpg`}
                    alt=""
                    width={48}
                    height={36}
                    loading="lazy"
                  />
                  <span className="history__info">
                    <span className="history__title">{entry.title}</span>
                    <span className="history__dj">
                      DJ <span style={{ color: nameToColor(entry.djName) }}>{entry.djName}</span>
                      {(entry.up > 0 || entry.down > 0) && (
                        <span className="history__votes">
                          {" "}
                          · 👍 {entry.up} 👎 {entry.down}
                        </span>
                      )}
                    </span>
                  </span>
                  {isInBooth && (
                    <button
                      type="button"
                      className="btn btn--small history__add-btn"
                      disabled={added}
                      onClick={() => handleAdd(entry)}
                      title={added ? "Adicionada à sua fila" : "Adicionar à minha fila"}
                    >
                      {added ? "✓" : "+"}
                    </button>
                  )}
                </li>
              );
            })}
          </ol>
        </>
      ) : (
        <div className="leaderboard">
          {leaderboard.topDjs.length === 0 ? (
            <p className="history__empty">Toquem algumas músicas para montar o placar.</p>
          ) : (
            <>
              <div className="leaderboard__section">
                <span className="leaderboard__label">DJ da Noite</span>
                <ol className="leaderboard__list">
                  {leaderboard.topDjs.map((dj, idx) => (
                    <li key={dj.djName} className="leaderboard__row">
                      <span className="leaderboard__rank">
                        {idx === 0 ? "🥇" : idx === 1 ? "🥈" : idx === 2 ? "🥉" : `${idx + 1}.`}
                      </span>
                      <span className="leaderboard__name" style={{ color: nameToColor(dj.djName) }}>
                        {dj.djName}
                      </span>
                      <span className="leaderboard__stat">
                        👍 {dj.likes} · {dj.plays} {dj.plays === 1 ? "som" : "sons"}
                      </span>
                    </li>
                  ))}
                </ol>
              </div>

              {leaderboard.topTracks.length > 0 && (
                <div className="leaderboard__section">
                  <span className="leaderboard__label">Mais curtidas</span>
                  <ol className="leaderboard__list">
                    {leaderboard.topTracks.map((track) => (
                      <li key={track.id} className="leaderboard__row">
                        <span className="leaderboard__track-title">{track.title}</span>
                        <span className="leaderboard__stat">👍 {track.up}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
