import { useState } from "react";
import { nameToColor } from "../nameColor";
import { socket } from "../socket";

export default function History({ history, isInBooth }) {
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

  return (
    <div className="history">
      <h2>Já tocou aqui</h2>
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
    </div>
  );
}
