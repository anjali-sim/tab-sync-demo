import { useState, type FormEvent } from "react";
import type { Message } from "../types";
import { isSharedWorkerSupported } from "../sync/socket";

interface Props {
  messages: Message[];
  isUnread: (m: Message) => boolean;
  unread: number;
  onSend: (text: string) => void;
  onMarkRead: () => void;
}

export default function Chat({
  messages,
  isUnread,
  unread,
  onSend,
  onMarkRead,
}: Props) {
  const [text, setText] = useState("");

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (text.trim()) onSend(text.trim());
    setText("");
  };

  return (
    <section className="card">
      <div className="row">
        <h2>
          # team-updates {unread > 0 && <span className="badge">{unread}</span>}
        </h2>
        <button onClick={onMarkRead} disabled={!unread}>
          Mark all as read
        </button>
      </div>

      {!isSharedWorkerSupported && (
        <p className="warn">
          This browser has no SharedWorker, so live chat is off.
        </p>
      )}

      <ul className="messages">
        {messages.length === 0 && (
          <li className="hint">A message arrives every 8 seconds.</li>
        )}
        {[...messages].reverse().map((m) => (
          <li key={m.id} className={isUnread(m) ? "unread" : ""}>
            <strong>{m.author}</strong> {m.text}
          </li>
        ))}
      </ul>

      <form className="row" onSubmit={submit}>
        <input
          aria-label="Message"
          placeholder="Type a message"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <button className="primary" disabled={!isSharedWorkerSupported}>
          Send
        </button>
      </form>
    </section>
  );
}
