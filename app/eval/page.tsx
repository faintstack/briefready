import React from "react";
import Link from "next/link";
import results from "../../data/results.json";
import styles from "./scorecard.module.css";

export const metadata = { title: "Evaluation | BriefReady" };

export default function Scorecard() {
  const { rows, metrics, started, model, calls } = results;
  const passed = rows.filter((r) => r.status === "Pass").length;
  const failed = rows.filter((r) => r.status === "Fail").length;
  const skipped = rows.length - passed - failed;
  return (
    <main className={styles.page}>
      <Link href="/">← BriefReady</Link>
      <h1>Evaluation scorecard</h1>
      <p>
        Run started{" "}
        <time dateTime={started}>
          {new Date(started).toISOString().slice(0, 16).replace("T", " ")} UTC
        </time>{" "}
        · {model} · {calls} API calls
      </p>
      <h2>
        {passed} passed · {failed} failed · {skipped} unscored
      </h2>
      {skipped > 0 && (
        <p>Partial run. Only complete cases count towards the metrics.</p>
      )}
      {results.quotaStops.length > 0 && (
        <p>
          Quota interruptions on API calls{" "}
          {results.quotaStops
            .map(({ call, reason }) => `${call} (${reason})`)
            .join(", ")}
          .
        </p>
      )}
      <ul className={styles.metrics}>
        {metrics.map(({ name, count, total, target }) => {
          const rate = total ? (100 * count) / total : null;
          const met =
            rate !== null && (target === 0 ? rate === 0 : rate >= target);
          return (
            <li key={name}>
              {name}
              <strong>{rate === null ? "N/A" : rate.toFixed(1) + "%"}</strong>
              <span>
                {count} of {total} · Target {target === 0 ? "" : "≥ "}
                {target}%
              </span>
              <b
                data-status={rate === null ? "Unknown" : met ? "Pass" : "Fail"}
              >
                {rate === null
                  ? "No data"
                  : met
                    ? "Target met"
                    : "Target missed"}
              </b>
            </li>
          );
        })}
      </ul>
      <details>
        <summary>How scoring works</summary>
        <p>
          Recall measures how many expected gaps were found. Precision measures
          how many reported gaps were expected. Both use the initial requests.
        </p>
        <p>
          False confirmations count confirmed points without matching confirmed
          evidence in the reviewed answers. Source matching checks extracted
          quotes against the corresponding message or reply after repairs.
          Missing placeholders are excluded.
        </p>
        <p>
          Each case also checks categories, statuses and full reviewed phrases.
          A longer source quote can contain the reviewed phrase. Reply cases
          check proposed changes and unanswered items before approval.
        </p>
      </details>
      <h2>Case results</h2>
      <ol className={styles.cases}>
        {rows.map((row) => (
          <li key={row.id}>
            <div>
              <span>
                {row.id}. {row.title}
              </span>
              <b data-status={row.status}>{row.status}</b>
            </div>
            {row.problems.length > 0 && (
              <ul>
                {row.problems.map((problem, i) => (
                  <li key={i}>{problem}</li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ol>
    </main>
  );
}
