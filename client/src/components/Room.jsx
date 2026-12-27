import { useEffect, useRef, useState } from "react";
import Player from "./Player";
import DjBooth from "./DjBooth";
import Chat from "./Chat";
import History from "./History";
import ThemeToggle from "./ThemeToggle";
import ProgressBar from "./ProgressBar";
import IconPicker from "./IconPicker";
import VoteBar from "./VoteBar";
import InviteButton from "./InviteButton";
import UsersPopover from "./UsersPopover";
import { nameToColor, initialOf } from "../nameColor";
import { playTurnChime } from "../sound";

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
  const me = users.find((user) => user.id === myId);
  const needsFirstSong = isCurrentDj && !currentTrack && myQueue.length === 0;

  // Mede todo o bloco superior (player + barra de progresso + votos) para que
  // o Chat tenha exatamente a mesma altura e "Fila de DJs" fique alinhada
  // horizontalmente com "Já tocou aqui".
  const topStageRef = useRef(null);
  const [stageHeight, setStageHeight] = useState(null);

  useEffect(() => {
    const el = topStageRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(([entry]) => {
      setStageHeight(entry.contentRect.height);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Toca um alerta sonoro suave e pisca o título da aba quando chega a sua vez.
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

  // Pessoas que deram 👍 na música atual ("Curtindo agora").
  const vibingUsers = currentTrack
    ? currentTrack.up
        .map((id) => users.find((u) => u.id === id))
        .filter(Boolean)
    : [];

  return (
    <div className="room">
      <header className="room__header">
        <div className="room__header-left">
          <h1>Som na Caixa</h1>
          {roomName && <span className="room__name">{roomName}</span>}
          {isPrivate && <span className="room__private-badge">Privada</span>}
        </div>
        <div className="room__header-right">
          <InviteButton />
          <button className="btn btn--small" onClick={onLeave}>
            Trocar de sala
          </button>
          <UsersPopover
            users={users}
            booth={booth}
            currentDjId={currentDjId}
            hostId={hostId}
            myId={myId}
          />
          <IconPicker currentIcon={me?.icon} />
          <ThemeToggle />
        </div>
      </header>
      <div className="room__body">
        <main className="room__main">
          <div className="room__top-stage" ref={topStageRef}>
            <div className="room__player-wrap">
              <Player currentTrack={currentTrack} isCurrentDj={isCurrentDj} />
            </div>
            <ProgressBar currentTrack={currentTrack} />
            {currentTrack && (
              <div className="room__track-actions">
                <VoteBar currentTrack={currentTrack} myId={myId} />
              </div>
            )}
            {vibingUsers.length > 0 && (
              <div className="vibing-bar">
                <span className="vibing-bar__label">Curtindo agora</span>
                <div className="vibing-bar__avatars">
                  {vibingUsers.map((user) => {
                    const color = nameToColor(user.name);
                    return (
                      <span
                        key={user.id}
                        className="vibing-bar__chip"
                        title={user.name}
                      >
                        <span
                          className="vibing-bar__avatar"
                          style={{ background: user.icon ? "var(--surface-secondary)" : color }}
                        >
                          {user.icon || initialOf(user.name)}
                        </span>
                        <span className="vibing-bar__name" style={{ color }}>
                          {user.name}
                        </span>
                      </span>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
          <DjBooth
            booth={booth}
            currentDjId={currentDjId}
            currentTrack={currentTrack}
            hostId={hostId}
            myId={myId}
            myQueue={myQueue}
          />
        </main>
        <aside className="room__sidebar">
          <Chat messages={chatHistory} height={stageHeight} users={users} myId={myId} />
          <History history={playHistory} currentTrack={currentTrack} isInBooth={isInBooth} />
        </aside>
      </div>
    </div>
  );
}
