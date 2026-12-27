import { socket } from "../socket";

// Curti / Meh e voto pra pular a música atual. Clicar de novo desfaz o voto.
export default function VoteBar({ currentTrack, myId }) {
  const { up, down, skip, skipNeeded, djId } = currentTrack;
  const isDj = djId === myId;

  function vote(kind) {
    socket.emit("track:vote", kind);
  }

  return (
    <div className="vote-bar">
      <button
        type="button"
        className={`vote-bar__btn vote-bar__btn--up${up.includes(myId) ? " is-active" : ""}`}
        onClick={() => vote("up")}
        disabled={isDj}
        title={isDj ? "Você é o DJ dessa música" : "Curti"}
      >
        <svg className="hud-icon" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
          <path d="M5.5 7.2V14H3.2A1.2 1.2 0 0 1 2 12.8V8.4a1.2 1.2 0 0 1 1.2-1.2h2.3zm1.3 6.8h4.6a1.5 1.5 0 0 0 1.46-1.15l.9-3.7A1.4 1.4 0 0 0 12.4 7.4H9.6l.45-2.6a1.3 1.3 0 0 0-2.38-.9L6.8 6.4V14z" />
        </svg>
        Curti <span>{up.length}</span>
      </button>
      <button
        type="button"
        className={`vote-bar__btn vote-bar__btn--down${down.includes(myId) ? " is-active" : ""}`}
        onClick={() => vote("down")}
        disabled={isDj}
        title={isDj ? "Você é o DJ dessa música" : "Não curti"}
      >
        <svg className="hud-icon" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
          <path d="M10.5 8.8V2h2.3A1.2 1.2 0 0 1 14 3.2v4.4a1.2 1.2 0 0 1-1.2 1.2h-2.3zM9.2 2H4.6a1.5 1.5 0 0 0-1.46 1.15l-.9 3.7A1.4 1.4 0 0 0 3.6 8.6h2.8l-.45 2.6a1.3 1.3 0 0 0 2.38.9L9.2 9.6V2z" />
        </svg>
        Meh <span>{down.length}</span>
      </button>
      {!isDj && (
        <button
          type="button"
          className={`vote-bar__btn vote-bar__btn--skip${skip.includes(myId) ? " is-active" : ""}`}
          onClick={() => vote("skip")}
          title="A música é pulada quando metade de quem está ouvindo votar"
        >
          <svg className="hud-icon" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
            <path d="M3 3.6v8.8a.6.6 0 0 0 .93.5l6.8-4.4a.6.6 0 0 0 0-1l-6.8-4.4A.6.6 0 0 0 3 3.6zm9-.1a.75.75 0 0 1 1.5 0v9a.75.75 0 0 1-1.5 0v-9z" />
          </svg>
          Pular <span>{skip.length}/{skipNeeded}</span>
        </button>
      )}
    </div>
  );
}
