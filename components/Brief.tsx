import React, { useState } from "react";
import Link from "next/link";
import PointGrid from "./PointGrid";
import Copy from "./Copy";
import Composer from "./Composer";
import SourceDrawer from "./SourceDrawer";
import { readiness, questionChoices } from "../lib/brief";
import { outputs, removePoint, type Item, type Draft } from "../lib/draft";
import type { Tone } from "../lib/compose";

export default function Brief({
  items,
  message,
  saved,
  update,
  onCompose,
  preferences,
  reply,
  signoff,
  tab,
  setTab,
}: {
  items: Item[];
  message: string;
  saved: boolean;
  update: (items: Item[]) => void;
  onCompose: (
    tone: Tone,
    excluded: string[],
    edits: Record<string, string>,
  ) => void;
  preferences?: NonNullable<Draft["result"]>;
  reply?: React.ReactNode;
  signoff?: boolean;
  tab: string;
  setTab: (tab: string) => void;
}) {
  const [source, setSource] = useState<Item | null>(null);

  const { brief, deliverables, questions } = outputs(items);
  const { ready, price, deadline } = readiness(items);
  function replace(item: Item, next?: Item) {
    if (
      !next &&
      !window.confirm(
        "Remove this point? Required checklist details will stay open until answered or marked Can wait.",
      )
    )
      return;
    update(
      next
        ? items.map((p) => (p === item ? next : p))
        : removePoint(items, item, !!preferences?.unavailable && !saved),
    );
  }
  return (
    <div className="brief">
      <div className="readiness" aria-live="polite">
        <strong className={ready ? "Confirmed" : "Unclear"}>
          {ready ? "Ready to quote" : "Not ready to quote"}
        </strong>
        <span>
          {ready
            ? "No unresolved price or deadline blockers."
            : `Price blockers: ${price} | Deadline blockers: ${deadline}`}
        </span>
      </div>
      {source && (
        <SourceDrawer
          message={message}
          item={source}
          saved={saved}
          close={() => setSource(null)}
        />
      )}
      <div className="sectionStart" />
      <div className="reviewNav" role="group" aria-label="Brief sections">
        {["Brief", "Deliverables", "Questions", "Reply check"].map((label) => (
          <button
            key={label}
            aria-pressed={tab === label}
            onClick={(e) => {
              setTab(label);
              const start =
                e.currentTarget.parentElement?.previousElementSibling;
              if (start && start.getBoundingClientRect().top < 0)
                start.scrollIntoView();
            }}
          >
            {label}
          </button>
        ))}
      </div>
      <div hidden={tab !== "Brief"}>
        <PointGrid items={items} replace={replace} setSource={setSource} />
        <Copy label="Copy brief" text={brief} />
      </div>
      <div hidden={tab !== "Deliverables"}>
        {deliverables.length ? (
          <section className="followup">
            <h3>Deliverables</h3>
            {deliverables.map((d, i) => (
              <p key={i}>
                <span aria-hidden="true">{d.resolved ? "✓" : "□"}</span>{" "}
                <strong>{d.category}</strong> — {d.text}
                {d.estimateOnly && (
                  <small> (Estimate only, pending client confirmation)</small>
                )}
              </p>
            ))}
            <Copy
              label="Copy deliverables"
              text={deliverables
                .map(
                  (d) =>
                    d.category +
                    ": " +
                    d.text +
                    (d.estimateOnly
                      ? " (estimate only, pending client confirmation)"
                      : ""),
                )
                .join("\n")}
            />
          </section>
        ) : (
          <p>No deliverables yet.</p>
        )}
      </div>
      <div hidden={tab !== "Questions"}>
        {questions.length ? (
          <Composer
            questions={questions}
            choices={questionChoices(items)}
            tone={preferences?.tone}
            excluded={preferences?.excluded}
            edits={preferences?.edits}
            change={onCompose}
          />
        ) : (
          <p>No open questions.</p>
        )}
      </div>
      <div hidden={tab !== "Reply check"}>{reply}</div>
      {signoff && items.length > 0 && (
        <Link className="signoffLink" href="/signoff">
          View client sign-off
        </Link>
      )}
    </div>
  );
}
