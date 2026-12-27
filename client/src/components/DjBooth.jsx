import { useState } from "react";
import { socket } from "../socket";
import SongPicker from "./SongPicker";
import MyQueueList from "./MyQueueList";
import Equalizer from "./Equalizer";
import { nameToColor } from "../nameColor";
import {
  getStoredQueue,
  clearStoredQueue,
  getSavedPlaylists,
  saveNamedPlaylist,
  deleteNamedPlaylist,
} from "../storedQueue";

export default function DjBooth({ booth, currentDjId, currentTrack, hostId, myId, myQueue }) {
  const isInBooth = booth.some((user) => user.id === myId);
  const isCurrentDj = currentDjId === myId;
  const isHost = hostId === myId;
  const needsFirstSong = isCurrentDj && !currentTrack && myQueue.length === 0;
  const [savedQueue, setSavedQueue] = useState(getStoredQueue);
  const [playlists, setPlaylists] = useState(getSavedPlaylists);
  const [playlistName, setPlaylistName] = useState("");
  const [showPlaylists, setShowPlaylists] = useState(false);
  const [restoreMsg, setRestoreMsg] = useState("");
  const [restoring, setRestoring] = useState(false);

  function toggleBooth() {
    if (!isInBooth) {
      setSavedQueue(getStoredQueue());
      setPlaylists(getSavedPlaylists());
      setRestoreMsg("");
    }
    socket.emit(isInBooth ? "booth:leave" : "booth:join");
  }

  function loadTracksBatch(tracks) {
    if (!tracks || tracks.length === 0) return;
    setRestoring(true);
    setRestoreMsg("");
    socket.emit("queue:addBatch", tracks, (response) => {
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

  function handleSavePlaylist(event) {
    event.preventDefault();
    if (!playlistName.trim() || myQueue.length === 0) return;
    setPlaylists(saveNamedPlaylist(playlistName, myQueue));
    setPlaylistName("");
  }

  function handleDeletePlaylist(id) {
    setPlaylists(deleteNamedPlaylist(id));
  }

  const canSkipCurrent = currentTrack && (currentTrack.djId === myId || isHost);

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
              ? "É a sua vez! Adicione uma música pra começar a tocar:"
              : "Adicione quantas músicas quiser à sua fila (ou cole uma playlist do YouTube):"}
          </p>
          <SongPicker />

          {myQueue.length === 0 && savedQueue.length > 0 && (
            <div className="dj-booth__restore">
              <span>
                Última fila: <strong>{savedQueue.length}</strong>{" "}
                {savedQueue.length === 1 ? "música" : "músicas"} salvas.
              </span>
              <div className="dj-booth__restore-actions">
                <button
                  type="button"
                  className="btn btn--small btn--primary"
                  disabled={restoring}
                  onClick={() => loadTracksBatch(savedQueue)}
                >
                  {restoring ? "Restaurando…" : "Restaurar"}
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
            </div>
          )}

          <div className="dj-booth__playlists-wrap">
            <button
              type="button"
              className="dj-booth__playlists-toggle"
              onClick={() => setShowPlaylists((prev) => !prev)}
            >
              <span>Minhas playlists ({playlists.length})</span>
              <span>{showPlaylists ? "▴" : "▾"}</span>
            </button>

            {showPlaylists && (
              <div className="dj-booth__playlists">
                {myQueue.length > 0 && (
                  <form className="dj-booth__playlist-save" onSubmit={handleSavePlaylist}>
                    <input
                      maxLength={32}
                      placeholder="Salvar fila atual como… (ex.: Churrasco)"
                      value={playlistName}
                      onChange={(event) => setPlaylistName(event.target.value)}
                    />
                    <button
                      type="submit"
                      className="btn btn--small btn--primary"
                      disabled={!playlistName.trim()}
                    >
                      Salvar
                    </button>
                  </form>
                )}

                {playlists.length === 0 ? (
                  <p className="dj-booth__playlists-empty">
                    Nenhuma playlist salva ainda. Monte sua fila e salve com um nome acima.
                  </p>
                ) : (
                  <ul className="dj-booth__playlists-list">
                    {playlists.map((pl) => (
                      <li key={pl.id} className="dj-booth__playlist-item">
                        <span className="dj-booth__playlist-name">
                          <strong>{pl.name}</strong> ({pl.tracks.length})
                        </span>
                        <div className="dj-booth__restore-actions">
                          <button
                            type="button"
                            className="btn btn--small"
                            disabled={restoring}
                            onClick={() => loadTracksBatch(pl.tracks)}
                          >
                            Carregar
                          </button>
                          <button
                            type="button"
                            className="btn btn--small btn--danger"
                            onClick={() => handleDeletePlaylist(pl.id)}
                            title="Apagar playlist"
                          >
                            ✕
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>

          {restoreMsg && <p className="dj-booth__error">{restoreMsg}</p>}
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
          {canSkipCurrent && (
            <button className="btn btn--ghost btn--small" onClick={() => socket.emit("track:skip")}>
              {currentTrack.djId === myId ? "Pular minha música" : "Pular música"}
            </button>
          )}
        </div>
      )}

      <ol className="dj-booth__list">
        {booth.length === 0 && <li className="dj-booth__empty">Ninguém na fila ainda.</li>}
        {booth.map((user, index) => (
          <li key={user.id} className={user.id === currentDjId ? "is-playing" : ""}>
            <span className="dj-booth__list-info">
              {user.id === currentDjId ? <Equalizer /> : `${index + 1}. `}
              <span style={{ color: nameToColor(user.name) }}>{user.name}</span>
              {user.id === hostId ? " · Anfitrião" : ""}
              {user.id === myId ? " (você)" : ""}
              {user.queueLength > 0 ? ` — ${user.queueLength} na fila` : ""}
            </span>
            {isHost && user.id !== myId && (
              <button
                type="button"
                className="btn btn--small btn--danger dj-booth__kick-btn"
                onClick={() => socket.emit("booth:kick", user.id)}
                title="Remover da fila de DJs"
              >
                Tirar
              </button>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}
