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

// Lista da fila de DJs para a aba "Fila" na barra lateral direita.
export function BoothSidebar({ booth, currentDjId, currentTrack, hostId, myId, onOpenDrawer }) {
  const isInBooth = booth.some((user) => user.id === myId);
  const isHost = hostId === myId;
  const canSkipCurrent = currentTrack && (currentTrack.djId === myId || isHost);

  return (
    <div className="sidebar-panel booth-sidebar">
      <div className="booth-sidebar__actions">
        <button
          className={isInBooth ? "btn btn--danger btn--small" : "btn btn--primary btn--small"}
          onClick={() => socket.emit(isInBooth ? "booth:leave" : "booth:join")}
        >
          {isInBooth ? "Sair da fila" : "Entrar na fila"}
        </button>
        {isInBooth && (
          <button type="button" className="btn btn--small" onClick={onOpenDrawer}>
            Gerenciar músicas
          </button>
        )}
        {canSkipCurrent && (
          <button
            type="button"
            className="btn btn--small"
            onClick={() => socket.emit("track:skip")}
          >
            {currentTrack.djId === myId ? "Pular minha" : "Pular"}
          </button>
        )}
      </div>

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

// Gaveta deslizante na base do palco para buscar músicas, gerenciar a própria
// fila e carregar/salvar playlists locais (estilo plug.dj).
export default function DjBooth({ booth, currentDjId, currentTrack, myId, myQueue, onClose }) {
  const isInBooth = booth.some((user) => user.id === myId);
  const isCurrentDj = currentDjId === myId;
  const needsFirstSong = isCurrentDj && !currentTrack && myQueue.length === 0;
  const [savedQueue, setSavedQueue] = useState(getStoredQueue);
  const [playlists, setPlaylists] = useState(getSavedPlaylists);
  const [playlistName, setPlaylistName] = useState("");
  const [showPlaylists, setShowPlaylists] = useState(false);
  const [restoreMsg, setRestoreMsg] = useState("");
  const [restoring, setRestoring] = useState(false);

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

  return (
    <div className={`stage-drawer${needsFirstSong ? " stage-drawer--alert" : ""}`}>
      <div className="stage-drawer__header">
        <div>
          <strong>Minha fila e playlists</strong>
          {needsFirstSong && (
            <span className="stage-drawer__urgent"> · É a sua vez! Escolha uma música</span>
          )}
        </div>
        <button type="button" className="btn btn--small" onClick={onClose}>
          Fechar
        </button>
      </div>

      {!isInBooth ? (
        <div className="stage-drawer__join-prompt">
          <p>Entre na fila de DJs para adicionar músicas ou carregar uma playlist.</p>
          <button
            type="button"
            className="btn btn--primary"
            onClick={() => socket.emit("booth:join")}
          >
            Entrar na fila de DJs
          </button>
        </div>
      ) : (
        <div className="stage-drawer__body">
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
    </div>
  );
}
