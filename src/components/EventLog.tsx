import type { LogEntry } from "../types";

export default function EventLog({ entries }: { entries: LogEntry[] }) {
  return (
    <section className="card">
      <h2>Sync event log</h2>
      <p className="hint">
        What this tab received, and through which mechanism.
      </p>
      <ul className="log">
        {entries.map((e) => (
          <li key={e.id}>
            <span className={`tag ${e.via.split(" ")[0]}`}>{e.via}</span>{" "}
            {e.text}
            <time>{e.time}</time>
          </li>
        ))}
      </ul>
    </section>
  );
}
