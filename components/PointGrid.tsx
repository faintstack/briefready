import React, { useState } from "react";
import { unresolved } from "../lib/brief";
import {
  editPoint,
  sections,
  title,
  toggleApproval,
  wording,
  type Item,
} from "../lib/draft";

export default function PointGrid({
  items,
  setSource,
  replace,
}: {
  items: Item[];
  setSource: (item: Item) => void;
  replace: (item: Item, next?: Item) => void;
}) {
  const [editing, setEditing] = useState<Item | null>(null);
  const [value, setValue] = useState("");
  const active = editing && items.includes(editing) ? editing : null;
  return (
    <div className="pointGrid">
      {sections(items).map(({ status, points }) => (
        <section key={status} className={status}>
          <h3>
            <span>{status}</span>
            <small>{points.length}</small>
          </h3>
          {points.map((p, i) => (
            <div
              className="point"
              tabIndex={-1}
              id={"point-" + items.indexOf(p)}
              key={i}
            >
              <strong>{title(p.category)}</strong>
              {active === p ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (value.trim()) {
                      replace(p, editPoint(p, value));
                      setEditing(null);
                    }
                  }}
                >
                  <textarea
                    autoFocus
                    maxLength={4000}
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
                  {p.quote && (
                    <button
                      type="button"
                      className="clientQuote"
                      title="Show original wording"
                      onClick={() => {
                        const highlight = document.getElementById(
                          "quote-" + items.indexOf(p),
                        );
                        if (highlight) highlight.focus();
                        else setSource(p);
                      }}
                    >
                      {p.quote}
                    </button>
                  )}

                  {p.edited && <div>Your edit: {p.reading}</div>}
                  {p.quote && (p.edited ? p.originalReading : p.reading) && (
                    <small>
                      Interpretation: {p.edited ? p.originalReading : p.reading}
                    </small>
                  )}
                  {!p.quote && !p.edited && <div>{p.reading}</div>}
                  {p.approved && p.status !== "confirmed" && (
                    <small>
                      For your estimate only. Client confirmation is still
                      needed.
                    </small>
                  )}
                  {p.replySource && <small>From client reply</small>}
                  {unresolved(p) && (
                    <details className="blocker">
                      <summary>
                        {p.blocker === "price"
                          ? "Blocks price"
                          : p.blocker === "deadline"
                            ? "Blocks deadline"
                            : "Can wait"}{" "}
                        - Change
                      </summary>
                      <select
                        aria-label={"Blocker for " + p.category}
                        disabled={!!active}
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
                    </details>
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

                  <div className="pointActions">
                    <button
                      disabled={!!active}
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
                    {(p.quote || p.edited || p.flag === "check_original") && (
                      <button disabled={!!active} onClick={() => replace(p)}>
                        Remove
                      </button>
                    )}
                    {(p.status !== "confirmed" || p.edited) &&
                      (p.edited || p.quote) &&
                      p.reading !== "To be confirmed" &&
                      !p.reading.endsWith("?") && (
                        <label>
                          <input
                            type="checkbox"
                            disabled={!!active}
                            checked={p.approved}
                            onChange={() => replace(p, toggleApproval(p))}
                          />{" "}
                          Approved for estimate
                        </label>
                      )}
                  </div>
                </>
              )}
            </div>
          ))}
        </section>
      ))}
    </div>
  );
}
