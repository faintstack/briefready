"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { restoreDraft, type Draft } from "../../lib/draft";
import { signoff } from "../../lib/signoff";
import s from "./page.module.css";

function List({
  lines,
  empty = "To be confirmed",
}: {
  lines: string[];
  empty?: string;
}) {
  return lines.length ? (
    <ul>
      {lines.map((line) => (
        <li key={line}>{line}</li>
      ))}
    </ul>
  ) : (
    <p>{empty}</p>
  );
}

export default function Signoff() {
  const [draft, setDraft] = useState<Draft | null>();
  useEffect(() => {
    function restore() {
      try {
        setDraft(restoreDraft());
      } catch {
        setDraft(null);
      }
    }
    queueMicrotask(restore);
    window.addEventListener("pageshow", restore);
    return () => window.removeEventListener("pageshow", restore);
  }, []);
  const report = draft?.result?.points.length
    ? signoff(draft.message, draft.result.points)
    : null;
  return (
    <main className={s.page}>
      <div className={s.toolbar}>
        <Link href="/">Back to brief</Link>
        {report && <button onClick={() => window.print()}>Save as PDF</button>}
      </div>
      <article>
        <strong>
          BriefReady{draft?.result?.sample ? " / Saved bakery sample" : ""}
        </strong>
        <h1>Project sign-off</h1>
        {report ? (
          <>
            {draft?.result?.unavailable && !draft.result.sample && (
              <p>
                Analysis was unavailable. Check the original request before
                signing off.
              </p>
            )}
            <h2>Agreed scope</h2>
            <List lines={report.scope} />
            <h2>To be confirmed</h2>
            {draft?.result?.points.some(
              (p) => p.approved && p.status !== "confirmed",
            ) && (
              <p>
                Items approved for the estimate still need client confirmation.
              </p>
            )}
            <List
              lines={report.pending}
              empty="No outstanding items in this brief."
            />
            <h2>Acceptance criteria</h2>
            <List lines={report.criteria} />
          </>
        ) : (
          <p>
            {draft === undefined
              ? "Loading brief..."
              : "No brief in this tab. Go back and check a request or try the sample."}
          </p>
        )}
      </article>
    </main>
  );
}
