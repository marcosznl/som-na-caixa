import { useState } from "react";
import { socket } from "../socket";
import SongPicker from "./SongPicker";
import MyQueueList from "./MyQueueList";
import Equalizer from "./Equalizer";
import { nameToColor } from "../nameColor";
import { getStoredQueue, clearStoredQueue } from "../storedQueue";

export default function DjBooth({ booth, currentDjId, currentTrack, myId, myQueue }) {
  const isInBooth = booth.some((user) => user.id === myId);
  const isCurrentDj = currentDjId === myId;
  const needsFirstSong = isCurrentDj && !currentTrack && myQueue.length === 0;
  const [savedQueue, setSavedQueue] = useState(getStoredQueue);
  const [restoreMsg, setRestoreMsg] = useState("");
  const [restoring, setRestoring] = useState(false);

  function toggleBooth() {
    if (!isInBooth) {
      setSavedQueue(getStoredQueue());
      setRestoreMsg("");
    }
    socket.emit(isInBooth ? "booth:leave" : "booth:join");
  }

  function handleRestoreQueue() {
    if (savedQueue.length === 0) return;
    setRestoring(true);
    setRestoreMsg("");
    socket.emit("queue:addBatch", savedQueue, (response) => {
      setRestoring(false);
      if (response?.error) {
        setRestoreMsg(response.error);
      } else {
        setRestoreMsg("");
      }
    });
  }

  function handleClearSaved() {
    clearStoredQueue();
    setSavedQueue([]);
    setRestoreMsg("");
  }

  return (
    <div className="dj-booth">
      <div className="dj-booth__header">
        <h2>Fila de DJs</h2>
        <button className={isInBooth ? "btn btn--danger" : "btn btn--primary"} onClick={toggleBooth}>
          {isInBooth ? "Sair da fila" : "Entrar na fila"}
        </button>
      </div>

      {isInBooth && (
        <div className={`dj-booth__submit${needsFirstSong ? " dj-booth__submit--alert" : ""}`}>
          <p>
            {needsFirstSong
              ? "🎤 É a sua vez! Adicione uma música pra começar a tocar:"
              : "Adicione quantas músicas quiser à sua fila (ou cole uma playlist do YouTube):"}
          </p>
          <SongPicker />

          {myQueue.length === 0 && savedQueue.length > 0 && (
            <div className="dj-booth__restore">
              <span>
                Você tem <strong>{savedQueue.length}</strong>{" "}
                {savedQueue.length === 1 ? "música salva" : "músicas salvas"} no navegador.
              </span>
              <div className="dj-booth__restore-actions">
                <button
                  type="button"
                  className="btn btn--small btn--primary"
                  disabled={restoring}
                  onClick={handleRestoreQueue}
                >
                  {restoring ? "Restaurando…" : "Restaurar fila"}
                </button>
                <button
                  type="button"
                  className="btn btn--small"
                  disabled={restoring}
                  onClick={handleClearSaved}
                >
                  Limpar
                </button>
              </div>
              {restoreMsg && <p className="dj-booth__error">{restoreMsg}</p>}
            </div>
          )}

          {myQueue.length > 0 && <MyQueueList queue={myQueue} />}
        </div>
      )}

      {currentTrack && (
        <div className="dj-booth__now-playing">
          <Equalizer />
          <span>Tocando agora:</span> <strong>{currentTrack.title}</strong>
          <span className="dj-booth__now-playing-dj">
            {" "}
            — DJ <span style={{ color: nameToColor(currentTrack.djName) }}>{currentTrack.djName}</span>
          </span>
          {currentTrack.djId === myId && (
            <button className="btn btn--ghost btn--small" onClick={() => socket.emit("track:skip")}>
              Pular minha música
            </button>
          )}
        </div>
      )}

      <ol className="dj-booth__list">
        {booth.length === 0 && <li className="dj-booth__empty">Ninguém na fila ainda.</li>}
        {booth.map((user, index) => (
          <li key={user.id} className={user.id === currentDjId ? "is-playing" : ""}>
            {user.id === currentDjId ? <Equalizer /> : `${index + 1}. `}
            <span style={{ color: nameToColor(user.name) }}>{user.name}</span>
            {user.id === myId ? " (você)" : ""}
            {user.queueLength > 0 ? ` — ${user.queueLength} na fila` : ""}
          </li>
        ))}
      </ol>
    </div>
  );
}
