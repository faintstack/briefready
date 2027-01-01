import React from "react";
import { groups, sampleParts } from "../lib/sample";

export function BakeryPreview() {
  return (
    <section className="bakery" aria-label="Bakery website sample">
      <div className="note">
        <h2>
          <svg
            width="32"
            height="32"
            viewBox="0 0 32 32"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M3 21C0 10 18 3 27 12Q32 18 27 23Q16 28 5 23Z M9 11q4 2 4 6M15 9q4 2 4 6M21 9q4 2 4 5" />
          </svg>
          Bakery website <small>Sample message</small>
        </h2>
        <blockquote>
          {sampleParts().map(({ text, status }, i) =>
            status ? (
              <mark key={i} className={status}>
                {text}
              </mark>
            ) : (
              text
            ),
          )}
        </blockquote>
      </div>
      <div className="summary">
        <h2>Project brief</h2>
        {groups.map(({ status, points }) => (
          <div key={status} className={status}>
            <h3>{status}</h3>
            {points.map((p) => (
              <p key={p.category}>
                <strong>{p.category}</strong>
                {p.quote ?? "To be confirmed"}
              </p>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}

export function Examples() {
  const [scope, unclear, missing] = groups;
  return (
    <section className="examples" id="features" aria-label="Features">
      <article className="Confirmed">
        <div className="snippet">
          <blockquote>
            <mark>{scope.points[1].quote}</mark>
          </blockquote>
          <small>Quote found</small>
        </div>
        <h2>Check the source</h2>
        <p>
          See the exact words behind a requirement and compare them with the
          interpretation.
        </p>
      </article>
      <article className="Unclear">
        <div className="snippet">
          <small>Blocks deadline</small>
          <blockquote>“{unclear.points[1].quote}”</blockquote>
        </div>
        <h2>Spot quote blockers</h2>
        <p>Flag details that could change the price or push back delivery.</p>
      </article>
      <article className="Missing">
        <div className="snippet">
          <small>Missing · {missing.points[0].category}</small>
          <blockquote>{missing.points[0].reading}</blockquote>
        </div>
        <h2>Ask the client</h2>
        <p>
          Choose the questions that matter and copy a message for email or
          WhatsApp.
        </p>
      </article>
    </section>
  );
}
