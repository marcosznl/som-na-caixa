import { useEffect, useState } from "react";
import { socket } from "../socket";
import { nameToColor } from "../nameColor";
import Player from "./Player";
import DjBooth, { BoothSidebar } from "./DjBooth";
import Chat from "./Chat";
import History from "./History";
import UsersPanel from "./UsersPanel";
import ThemeToggle from "./ThemeToggle";
import ProgressBar from "./ProgressBar";
import VoteBar from "./VoteBar";
import InviteButton from "./InviteButton";
import Dancefloor from "./Dancefloor";
import { playTurnChime } from "../sound";

const VOLUME_STORAGE_KEY = "som-na-caixa:volume";

function readStoredVolume() {
  try {
    const val = Number(window.localStorage.getItem(VOLUME_STORAGE_KEY));
    if (Number.isFinite(val) && val >= 0 && val <= 100) return val;
  } catch {
    // ignora
  }
  return 80;
}

export default function Room({ roomState, myId, onLeave }) {
  const {
    users,
    booth,
    currentDjId,
    currentTrack,
    chatHistory,
    playHistory,
    roomName,
    isPrivate,
    hostId,
    myQueue,
  } = roomState;
  const isCurrentDj = currentDjId === myId;
  const isInBooth = booth.some((user) => user.id === myId);
  const isHost = hostId === myId;
  const needsFirstSong = isCurrentDj && !currentTrack && myQueue.length === 0;

  const [sidebarTab, setSidebarTab] = useState("chat");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [volume, setVolume] = useState(readStoredVolume);
  const [muted, setMuted] = useState(false);
  const [compactMode, setCompactMode] = useState(false);
  const [resyncToken, setResyncToken] = useState(0);

  // Persiste o volume escolhido no navegador.
  useEffect(() => {
    try {
      window.localStorage.setItem(VOLUME_STORAGE_KEY, String(volume));
    } catch {
      // ignora
    }
  }, [volume]);

  // Toca alerta suave e pisca o título da aba quando chega a sua vez sem música na fila.
  useEffect(() => {
    if (needsFirstSong) {
      playTurnChime();
      let show = true;
      document.title = "Sua vez de tocar! — Som na Caixa";
      const interval = setInterval(() => {
        show = !show;
        document.title = show ? "Sua vez de tocar!" : "Som na Caixa";
      }, 800);
      return () => clearInterval(interval);
    }
    document.title = currentTrack ? `${currentTrack.title} — Som na Caixa` : "Som na Caixa";
  }, [needsFirstSong, currentTrack]);

  useEffect(() => {
    return () => {
      document.title = "Som na Caixa";
    };
  }, []);

  const currentDj = users.find((u) => u.id === currentDjId) || null;
  const stageAccent = currentDj ? nameToColor(currentDj.name) : "var(--accent)";
  const showDrawer = drawerOpen || needsFirstSong;
  const canSkipCurrent = currentTrack && (currentTrack.djId === myId || isHost);

  function handleToggleBooth() {
    if (!isInBooth) {
      socket.emit("booth:join");
      setDrawerOpen(true);
    } else {
      socket.emit("booth:leave");
      setDrawerOpen(false);
    }
  }

  return (
    <div className="room room--plugdj">
      {/* Barra superior fina com Tocando Agora centralizado + linha de progresso */}
      <header className="room__header room__header--plugdj">
        <div className="room__header-left">
          <h1>Som na Caixa</h1>
          {roomName && <span className="room__name">{roomName}</span>}
          {isPrivate && <span className="room__private-badge">Privada</span>}
        </div>

        <div className="room__header-center">
          <ProgressBar currentTrack={currentTrack} />
        </div>

        <div className="room__header-right">
          <InviteButton />
          <button className="btn btn--small" onClick={onLeave}>
            Trocar de sala
          </button>
          <ThemeToggle />
        </div>
      </header>

      {/* Corpo em tela cheia (100vh): Palco gigante à esquerda + Sidebar com abas à direita */}
      <div className="plugdj-layout">
        <section
          className={`club-stage${currentTrack ? " is-playing" : ""}`}
          style={{ "--stage-accent": stageAccent }}
        >
          <div className="club-stage__arena">
            <div className="club-stage__backdrop" aria-hidden="true">
              <div className="club-stage__truss">
                <span className="club-stage__lamp club-stage__lamp--cyan" />
                <span className="club-stage__lamp club-stage__lamp--violet" />
                <span className="club-stage__lamp club-stage__lamp--violet" />
                <span className="club-stage__lamp club-stage__lamp--cyan" />
              </div>
              <div className="club-stage__beam club-stage__beam--left" />
              <div className="club-stage__beam club-stage__beam--right" />
              <div className="club-stage__speaker club-stage__speaker--left" />
              <div className="club-stage__speaker club-stage__speaker--right" />
              <div className="club-stage__sub club-stage__sub--left" />
              <div className="club-stage__sub club-stage__sub--right" />
              <div className="club-stage__riser" />
              <div className="club-stage__riser club-stage__riser--lower" />
              <div className="dancefloor__spotlight" />
              <div className="dancefloor__grid" />
            </div>

            {/* Telão centralizado no topo do palco */}
            <div className={`club-stage__screen${compactMode && currentTrack ? " is-compact" : ""}`}>
              <Player
                currentTrack={currentTrack}
                isCurrentDj={isCurrentDj}
                volume={volume}
                muted={muted}
                compactMode={compactMode}
                resyncToken={resyncToken}
                onUnmute={() => setMuted(false)}
              />
            </div>

            {/* Cabine do DJ + Pista larga de fantasminhas */}
            <Dancefloor
              users={users}
              currentDjId={currentDjId}
              currentTrack={currentTrack}
              chatHistory={chatHistory}
              myId={myId}
            />

            {/* Gaveta sobreposta de fila e playlists */}
            {showDrawer && (
              <DjBooth
                booth={booth}
                currentDjId={currentDjId}
                currentTrack={currentTrack}
                myId={myId}
                myQueue={myQueue}
                onClose={() => setDrawerOpen(false)}
              />
            )}
          </div>

          {/* Barra inferior fixa (HUD clássico do plug.dj) */}
          <div className="club-hud">
            <div className="club-hud__left">
              <button
                type="button"
                className={isInBooth ? "btn btn--danger btn--small" : "btn btn--primary btn--small"}
                onClick={handleToggleBooth}
              >
                {isInBooth ? "Sair da fila" : "Entrar na fila"}
              </button>
              <button
                type="button"
                className={`btn btn--small${showDrawer ? " is-active-pill" : ""}`}
                onClick={() => setDrawerOpen((prev) => !prev)}
              >
                {isInBooth ? `Minha fila (${myQueue.length})` : "Playlists"}
              </button>
            </div>

            <div className="club-hud__center">
              <div className="player-controls__volume">
                <button
                  type="button"
                  className="player-controls__mute"
                  onClick={() => setMuted((prev) => !prev)}
                  aria-label={muted || volume === 0 ? "Ativar som" : "Silenciar"}
                  title={muted || volume === 0 ? "Ativar som" : "Silenciar"}
                >
                  {muted || volume === 0 ? "🔇" : volume < 45 ? "🔉" : "🔊"}
                </button>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={muted ? 0 : volume}
                  onChange={(event) => {
                    const next = Number(event.target.value);
                    setVolume(next);
                    if (next > 0 && muted) setMuted(false);
                  }}
                  aria-label="Volume"
                />
              </div>
              {currentTrack && (
                <>
                  <button
                    type="button"
                    className="btn btn--small"
                    onClick={() => setCompactMode((prev) => !prev)}
                  >
                    {compactMode ? "Vídeo" : "Só áudio"}
                  </button>
                  <button
                    type="button"
                    className="btn btn--small"
                    onClick={() => setResyncToken((n) => n + 1)}
                    title="Sincronizar com o tempo exato da sala"
                  >
                    Sincronizar
                  </button>
                </>
              )}
            </div>

            <div className="club-hud__right">
              {currentTrack && <VoteBar currentTrack={currentTrack} myId={myId} />}
              {canSkipCurrent && (
                <button
                  type="button"
                  className="btn btn--small"
                  onClick={() => socket.emit("track:skip")}
                >
                  Pular
                </button>
              )}
            </div>
          </div>
        </section>

        {/* Barra lateral direita fixa em altura total com 4 abas */}
        <aside className="plugdj-sidebar">
          <div className="plugdj-sidebar__tabs" role="tablist">
            <button
              type="button"
              className={`plugdj-sidebar__tab${sidebarTab === "chat" ? " is-active" : ""}`}
              onClick={() => setSidebarTab("chat")}
            >
              Chat
            </button>
            <button
              type="button"
              className={`plugdj-sidebar__tab${sidebarTab === "booth" ? " is-active" : ""}`}
              onClick={() => setSidebarTab("booth")}
            >
              Fila ({booth.length})
            </button>
            <button
              type="button"
              className={`plugdj-sidebar__tab${sidebarTab === "history" ? " is-active" : ""}`}
              onClick={() => setSidebarTab("history")}
            >
              Histórico
            </button>
            <button
              type="button"
              className={`plugdj-sidebar__tab${sidebarTab === "users" ? " is-active" : ""}`}
              onClick={() => setSidebarTab("users")}
            >
              Pessoas ({users.length})
            </button>
          </div>

          <div className="plugdj-sidebar__content">
            {sidebarTab === "chat" && (
              <Chat messages={chatHistory} users={users} myId={myId} />
            )}
            {sidebarTab === "booth" && (
              <BoothSidebar
                booth={booth}
                currentDjId={currentDjId}
                currentTrack={currentTrack}
                hostId={hostId}
                myId={myId}
                onOpenDrawer={() => setDrawerOpen(true)}
              />
            )}
            {sidebarTab === "history" && (
              <History history={playHistory} isInBooth={isInBooth} />
            )}
            {sidebarTab === "users" && (
              <UsersPanel
                users={users}
                booth={booth}
                currentDjId={currentDjId}
                hostId={hostId}
                myId={myId}
              />
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
