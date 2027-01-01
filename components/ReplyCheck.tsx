import React, { useState } from "react";
import { title, wording, type Item } from "../lib/draft";
import { applyReply, type Review, type Proposal } from "../lib/reply";
import SourceDrawer from "./SourceDrawer";

export default function ReplyCheck({
  items,
  original,
  apply,
}: {
  items: Item[];
  original?: Item[];
  apply: (items: Item[]) => void;
}) {
  const [reply, setReply] = useState("");
  const [review, setReview] = useState<Review | null>(null);
  const [base, setBase] = useState<Item[]>();
  const [selected, setSelected] = useState<Proposal[]>([]);
  const [source, setSource] = useState<Item | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  async function check() {
    setBusy(true);
    setBase(items);
    setReview(null);
    setSelected([]);
    setNotice("");
    try {
      const response = await fetch("/api/reply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ points: items, reply }),
      });
      const data = await response.json();
      if (!response.ok) setNotice(data.error);
      else setReview(data);
    } catch {
      setNotice("Could not check the reply. Your brief is unchanged.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="followup reply">
      <h3>Reply check</h3>
      {original && (
        <details>
          <summary>Original brief before replies</summary>
          {original.map((p, i) => (
            <p key={i}>
              <strong>
                {title(p.category)} · {title(p.status)}
              </strong>{" "}
              {wording(p)}
            </p>
          ))}
        </details>
      )}
      <label htmlFor="reply">Client reply</label>
      <textarea
        id="reply"
        value={reply}
        maxLength={4000}
        readOnly={busy}
        placeholder="Paste the client's reply here..."
        onChange={(e) => {
          setReply(e.target.value);
          setReview(null);
          setNotice("");
        }}
      />
      <button disabled={busy || !reply.trim()} onClick={check}>
        {busy ? "Checking reply..." : "Check reply"}
      </button>
      <p role="status">{notice}</p>
      {review &&
        (base !== items ? (
          <p>The brief changed. Check the reply again before approving.</p>
        ) : (
          <>
            {review.unavailable && (
              <p role="alert">AI is unavailable. Check the reply manually.</p>
            )}
            {source && (
              <SourceDrawer
                item={source}
                message={reply}
                saved={false}
                close={() => setSource(null)}
              />
            )}
            {(["new", "changed", "conflicting"] as const).map((kind) => (
              <div key={kind}>
                <h4>{title(kind)}</h4>
                {!review.proposals.some((p) => p.kind === kind) && (
                  <p>None identified.</p>
                )}
                {review.proposals
                  .filter((p) => p.kind === kind)
                  .map((change, i) => {
                    const { point, target } = change;
                    return (
                      <div className="proposal" key={i}>
                        <strong>{title(point.category)}</strong>
                        <div className="comparison">
                          {target !== null && (
                            <p>
                              <small>Current brief</small>
                              {wording(items[target])}
                            </p>
                          )}
                          <p>
                            <small>Reply · {title(point.status)}</small>
                            {point.quote ? "Interpretation: " : ""}
                            {point.reading}
                          </p>
                        </div>
                        {point.quote && (
                          <blockquote>“{point.quote}”</blockquote>
                        )}
                        <button
                          onClick={() =>
                            setSource({ ...point, replySource: reply })
                          }
                        >
                          Source check
                        </button>
                        {point.quote && point.flag === "none" ? (
                          <label>
                            <input
                              type="checkbox"
                              checked={selected.includes(change)}
                              onChange={(e) =>
                                setSelected(
                                  e.target.checked
                                    ? [
                                        ...selected.filter(
                                          (p) =>
                                            target === null ||
                                            p.target !== target,
                                        ),
                                        change,
                                      ]
                                    : selected.filter((p) => p !== change),
                                )
                              }
                            />{" "}
                            {target === null
                              ? "Add to brief"
                              : "Replace current point"}
                          </label>
                        ) : (
                          <p>Not found. Check the original reply.</p>
                        )}
                      </div>
                    );
                  })}
              </div>
            ))}
            <h4>Still unanswered</h4>
            <p>
              {review.unanswered.map(title).join(", ") || "None identified."}
            </p>
            <button
              disabled={!selected.length}
              onClick={() => {
                apply(applyReply(items, reply, selected));
                setReview(null);
                setSelected([]);
                setReply("");
                setNotice(
                  "Selected changes applied. The original brief is saved above.",
                );
              }}
            >
              Approve selected changes ({selected.length})
            </button>
          </>
        ))}
    </section>
  );
}
