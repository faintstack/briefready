import Copy from "./Copy";
import Composer from "./Composer";
import type { Tone } from "../lib/compose";
import SourceDrawer from "./SourceDrawer";
import { readiness, unresolved } from "../lib/brief";
import React, { useState } from "react";
import {
  editPoint,
  outputs,
  sections,
  title,
  toggleApproval,
  wording,
  type Item,
} from "../lib/draft";

export default function Brief({
  preferences,
  onCompose,
  message,
  saved,
  items,
  update,
}: {
  preferences?: { tone?: Tone; excluded?: string[] };
  onCompose: (tone: Tone, excluded: string[]) => void;
  message: string;
  saved: boolean;
  items: Item[];
  update?: (items: Item[]) => void;
}) {
  const [source, setSource] = useState<Item | null>(null);
  const [editing, setEditing] = useState<Item | null>(null);
  const [value, setValue] = useState("");
  const { brief, deliverables, questions } = outputs(items);
  const { ready, price, deadline } = readiness(items);
  function replace(item: Item, next?: Item) {
    update?.(items.flatMap((p) => (p !== item ? [p] : next ? [next] : [])));
    setEditing(null);
  }
  return (
    <div className="brief">
      {items.length > 0 && (
        <div className="readiness" aria-live="polite" aria-atomic="true">
          <strong className={ready ? "Confirmed" : "Unclear"}>
            {ready ? "Ready to quote" : "Not ready to quote"}
          </strong>
          <span>
            {ready
              ? "No unresolved price or deadline blockers."
              : `Price blockers: ${price} · Deadline blockers: ${deadline}`}
          </span>
        </div>
      )}
      {source && (
        <SourceDrawer
          message={message}
          item={source}
          saved={saved}
          close={() => setSource(null)}
        />
      )}
      <div className="grid">
        {sections(items).map(({ status, points }) => (
          <section key={status} className={status}>
            <h3>
              <span>{status}</span>
              <small>{points.length}</small>
            </h3>
            {points.map((p, i) => (
              <div className="point" key={i}>
                <strong>{title(p.category)}</strong>
                {editing === p ? (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (value.trim()) replace(p, editPoint(p, value));
                    }}
                  >
                    <textarea
                      autoFocus
                      aria-label={"Edit " + p.category}
                      value={value}
                      onChange={(e) => setValue(e.target.value)}
                    />
                    <button disabled={!value.trim()}>Save</button>
                    <button type="button" onClick={() => setEditing(null)}>
                      Cancel
                    </button>
                  </form>
                ) : (
                  <>
                    {p.quote && <div className="clientQuote">{p.quote}</div>}
                    {p.edited && <div>Your edit: {p.reading}</div>}
                    {p.quote && (p.edited ? p.originalReading : p.reading) && (
                      <small>
                        Interpretation:{" "}
                        {p.edited ? p.originalReading : p.reading}
                      </small>
                    )}
                    {!p.quote && !p.edited && <div>{p.reading}</div>}
                    {p.replySource && <small>From client reply</small>}
                    {unresolved(p) && (
                      <div className="blocker">
                        <select
                          aria-label={"Blocker for " + p.category}
                          disabled={!update || !!editing}
                          value={p.blocker ?? "can_wait"}
                          onChange={(e) => {
                            const blocker = e.target.value;
                            if (
                              blocker === "price" ||
                              blocker === "deadline" ||
                              blocker === "can_wait"
                            )
                              replace(p, { ...p, blocker });
                          }}
                        >
                          <option value="price">Blocks price</option>
                          <option value="deadline">Blocks deadline</option>
                          <option value="can_wait">Can wait</option>
                        </select>
                        <small>
                          {p.why ||
                            "Visual direction affects design time and revisions."}
                        </small>
                      </div>
                    )}
                    <button
                      aria-label={"Source check for " + p.category}
                      onClick={() => setSource(p)}
                    >
                      Source check
                    </button>
                    {p.flag === "check_original" && p.edited && (
                      <small>Check original</small>
                    )}
                    {update && (
                      <div className="pointActions">
                        <button
                          disabled={!!editing}
                          onClick={() => {
                            setEditing(p);
                            setValue(
                              p.edited
                                ? p.reading
                                : p.status === "not checked" ||
                                    p.reading === "To be confirmed"
                                  ? ""
                                  : wording(p),
                            );
                          }}
                        >
                          Edit
                        </button>
                        <button disabled={!!editing} onClick={() => replace(p)}>
                          Remove
                        </button>
                        {(p.status !== "confirmed" || p.edited) &&
                          (p.edited || p.quote) &&
                          p.reading !== "To be confirmed" &&
                          !p.reading.endsWith("?") && (
                            <label>
                              <input
                                type="checkbox"
                                disabled={!!editing}
                                checked={p.approved}
                                onChange={() => replace(p, toggleApproval(p))}
                              />{" "}
                              Approved by you
                            </label>
                          )}
                      </div>
                    )}
                  </>
                )}
              </div>
            ))}
          </section>
        ))}
      </div>
      {update && (
        <>
          {items.length ? (
            <Copy label="Copy brief" text={brief} />
          ) : (
            <p>No points left in this brief.</p>
          )}
          {deliverables.length > 0 && (
            <section className="followup">
              <h3>Deliverables</h3>
              {deliverables.map((d, i) => (
                <p key={i}>
                  <span aria-hidden="true">{d.resolved ? "✓" : "□"}</span>{" "}
                  <strong>{d.category}</strong> — {d.text}
                </p>
              ))}
              <Copy
                label="Copy deliverables"
                text={deliverables
                  .map((d) => d.category + ": " + d.text)
                  .join("\n")}
              />
            </section>
          )}
          {questions.length > 0 && (
            <Composer
              questions={questions}
              tone={preferences?.tone}
              excluded={preferences?.excluded}
              change={onCompose}
            />
          )}
        </>
      )}
    </div>
  );
}
