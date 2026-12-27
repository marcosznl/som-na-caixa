import { useEffect, useRef, useState } from "react";
import { socket } from "../socket";
import { nameToColor, initialOf } from "../nameColor";
import { playMentionChime } from "../sound";

const SYSTEM_META = {
  join: { icon: "🚪", color: "#37b24d" },
  leave: { icon: "👋", color: "#868e96" },
  dj: { icon: "🎧", color: "#7048e8" },
  track: { icon: "🎵", color: "#f08c00" },
  skip: { icon: "⏭", color: "#e8590c" },
};
const DEFAULT_SYSTEM_META = { icon: "ℹ️", color: "#868e96" };
const QUICK_REACTIONS = ["❤️", "😂", "🔥", "👍"];

function formatTime(at) {
  return new Date(at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function mentionsMe(text, myName) {
  if (!text || !myName) return false;
  const re = new RegExp(`@${escapeRegExp(myName)}(?:\\b|$)`, "i");
  return re.test(text);
}

function renderMessageText(text, users) {
  if (!users || users.length === 0) return text;
  const names = users
    .map((u) => u.name)
    .filter(Boolean)
    .sort((a, b) => b.length - a.length);
  if (names.length === 0) return text;
  const re = new RegExp(`(@(?:${names.map(escapeRegExp).join("|")}))`, "gi");
  const parts = text.split(re);
  return parts.map((part, idx) =>
    part.startsWith("@") ? (
      <span key={idx} className="chat__mention">
        {part}
      </span>
    ) : (
      part
    )
  );
}

export default function Chat({ messages, users, myId }) {
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [replyTo, setReplyTo] = useState(null);
  const listRef = useRef(null);
  const inputRef = useRef(null);
  const lastChimedIdRef = useRef(null);

  const me = users?.find((u) => u.id === myId);
  const myName = me?.name || "";

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
    const latest = messages[messages.length - 1];
    if (
      latest &&
      !latest.system &&
      latest.authorId !== myId &&
      latest.id !== lastChimedIdRef.current &&
      mentionsMe(latest.text, myName)
    ) {
      lastChimedIdRef.current = latest.id;
      playMentionChime();
    }
  }, [messages, myId, myName]);

  // Autocomplete de menções (@nome) no final do texto digitado.
  const mentionMatch = text.match(/(?:^|\s)@([^\s@]{0,24})$/);
  const mentionQuery = mentionMatch ? mentionMatch[1].toLowerCase() : null;
  const mentionCandidates =
    mentionQuery !== null
      ? (users || [])
          .filter((u) => u.id !== myId && u.name.toLowerCase().includes(mentionQuery))
          .slice(0, 5)
      : [];

  function insertMention(userName) {
    setText((current) => current.replace(/(^|\s)@[^\s@]{0,24}$/, `$1@${userName} `));
    inputRef.current?.focus();
  }

  function handleSubmit(event) {
    event.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;
    setError("");
    const payload = replyTo ? { text: trimmed, replyTo: replyTo.id } : trimmed;
    socket.emit("chat:message", payload, (response) => {
      if (response?.error) {
        setError(response.error);
        setText((current) => current || trimmed);
      }
    });
    setText("");
    setReplyTo(null);
  }

  function handleReact(messageId, emoji) {
    socket.emit("chat:react", { messageId, emoji });
  }

  function handlePollVote(messageId, optionIndex) {
    socket.emit("chat:pollVote", { messageId, optionIndex });
  }

  return (
    <div className="chat sidebar-panel">
      <div className="chat__messages" ref={listRef}>
        {messages.map((message) => {
          if (message.system) {
            const meta = SYSTEM_META[message.kind] || DEFAULT_SYSTEM_META;
            return (
              <div
                key={message.id}
                className="chat__message chat__message--system"
                style={{ "--msg-color": meta.color }}
              >
                <span className="chat__system-icon">{meta.icon}</span>
                <span className="chat__system-text">{message.text}</span>
                <span className="chat__time">{formatTime(message.at)}</span>
              </div>
            );
          }

          const color = nameToColor(message.author);
          const isMentioned = message.authorId !== myId && mentionsMe(message.text, myName);
          const reactionEntries = Object.entries(message.reactions || {}).filter(
            ([, list]) => list.length > 0
          );

          return (
            <div
              key={message.id}
              className={`chat__message${isMentioned ? " chat__message--mentioned" : ""}`}
            >
              <span className="chat__avatar" style={{ background: color }}>
                {initialOf(message.author)}
              </span>
              <div className="chat__body">
                <div className="chat__meta">
                  <strong className="chat__author">{message.author}</strong>
                  <span className="chat__time">{formatTime(message.at)}</span>
                </div>
                <span className="chat__bubble" style={{ "--msg-color": color }}>
                  {message.replyTo && (
                    <div className="chat__reply-quote">
                      <strong>{message.replyTo.author}:</strong> {message.replyTo.text}
                    </div>
                  )}

                  {message.poll ? (
                    <div className="chat__poll">
                      <div className="chat__poll-question">{message.poll.question}</div>
                      {(() => {
                        const totalVotes = message.poll.options.reduce(
                          (sum, opt) => sum + opt.votes.length,
                          0
                        );
                        return message.poll.options.map((opt, idx) => {
                          const pct = totalVotes > 0 ? Math.round((opt.votes.length / totalVotes) * 100) : 0;
                          const voted = opt.votes.includes(myId);
                          return (
                            <button
                              key={idx}
                              type="button"
                              className={`chat__poll-option${voted ? " is-voted" : ""}`}
                              onClick={() => handlePollVote(message.id, idx)}
                            >
                              <span
                                className="chat__poll-bar"
                                style={{ width: `${pct}%` }}
                              />
                              <span className="chat__poll-label">{opt.label}</span>
                              <span className="chat__poll-count">
                                {opt.votes.length} ({pct}%)
                              </span>
                            </button>
                          );
                        });
                      })()}
                    </div>
                  ) : (
                    <span className="chat__text">{renderMessageText(message.text, users)}</span>
                  )}

                  {reactionEntries.length > 0 && (
                    <div className="chat__reactions">
                      {reactionEntries.map(([emoji, voters]) => (
                        <button
                          key={emoji}
                          type="button"
                          className={`chat__reaction-pill${voters.includes(myId) ? " is-mine" : ""}`}
                          onClick={() => handleReact(message.id, emoji)}
                        >
                          {emoji} <span>{voters.length}</span>
                        </button>
                      ))}
                    </div>
                  )}

                  <div className="chat__hover-actions">
                    {QUICK_REACTIONS.map((emoji) => (
                      <button
                        key={emoji}
                        type="button"
                        className="chat__hover-btn"
                        onClick={() => handleReact(message.id, emoji)}
                        title={`Reagir com ${emoji}`}
                      >
                        {emoji}
                      </button>
                    ))}
                    {!message.poll && (
                      <button
                        type="button"
                        className="chat__hover-btn"
                        onClick={() => {
                          setReplyTo({ id: message.id, author: message.author, text: message.text });
                          inputRef.current?.focus();
                        }}
                        title="Responder"
                      >
                        ↩
                      </button>
                    )}
                  </div>
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {mentionCandidates.length > 0 && (
        <div className="chat__mention-list">
          {mentionCandidates.map((user) => (
            <button
              key={user.id}
              type="button"
              className="chat__mention-item"
              onClick={() => insertMention(user.name)}
            >
              <span className="chat__mention-avatar" style={{ background: nameToColor(user.name) }}>
                {initialOf(user.name)}
              </span>
              <span style={{ color: nameToColor(user.name) }}>{user.name}</span>
            </button>
          ))}
        </div>
      )}

      {replyTo && (
        <div className="chat__reply-bar">
          <span>
            Respondendo a <strong>{replyTo.author}</strong>: {replyTo.text}
          </span>
          <button
            type="button"
            className="chat__reply-cancel"
            onClick={() => setReplyTo(null)}
            aria-label="Cancelar resposta"
          >
            ✕
          </button>
        </div>
      )}

      {error && <p className="chat__error">{error}</p>}
      <form className="chat__form" onSubmit={handleSubmit}>
        <input
          ref={inputRef}
          maxLength={300}
          placeholder="Escreva uma mensagem..."
          value={text}
          onChange={(event) => setText(event.target.value)}
        />
        <button
          type="submit"
          className="chat__send-btn"
          disabled={!text.trim()}
          aria-label="Enviar mensagem"
          title="Enviar"
        >
          <svg viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M15.5 2.5L8.2 9.8M15.5 2.5l-4.6 13-2.7-5.7-5.7-2.7 13-4.6z" />
          </svg>
        </button>
      </form>
    </div>
  );
}
