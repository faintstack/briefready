import React from "react";
import { groups, sampleParts } from "../lib/sample";

export function BakeryPreview() {
  const parts = sampleParts();
  const quotes = parts.filter((part) => part.status).map((part) => part.text);
  function reference(quote: string) {
    return (
      <sup aria-label={`Source ${quotes.indexOf(quote) + 1}`}>
        {quotes.indexOf(quote) + 1}
      </sup>
    );
  }
  return (
    <section className="bakery" aria-label="Bakery website sample">
      <div className="note">
        <h2>
          <svg
            width="23"
            height="23"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth="1.6"
            fill="none"
            aria-hidden="true"
          >
            <rect x="2" y="4" width="20" height="16" rx="3" />
            <path d="m3 6 9 7 9-7" />
          </svg>
          Client message <small>Sample excerpt</small>
        </h2>
        <blockquote>
          {parts.map(({ text, status }, i) =>
            status ? (
              <mark key={i} className={status}>
                {text}
                {reference(text)}
              </mark>
            ) : (
              text
            ),
          )}
        </blockquote>
      </div>
      <div className="summary">
        <h2>
          <svg
            width="23"
            height="23"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth="1.6"
            fill="none"
            aria-hidden="true"
          >
            <path d="M4 2h11l5 5v15H4Z M14 2v6h6M8 12h8M8 16h6" />
          </svg>
          Project brief
        </h2>
        {groups.map(({ status, points }) => (
          <div key={status} className={status}>
            <h3>{status}</h3>
            {points.map((p) => (
              <p key={p.category}>
                <strong>{p.category}</strong>
                <span>
                  {p.quote ? (
                    <>
                      {reference(p.quote)} {p.quote}
                    </>
                  ) : (
                    "To be confirmed"
                  )}
                </span>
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
          <small>Quote found</small>
          <blockquote>
            <mark>{scope.points[1].quote}</mark>
          </blockquote>
        </div>
        <h2>Check the source</h2>
        <p>Compare the client’s exact words with the AI’s interpretation.</p>
      </article>
      <article className="Unclear">
        <div className="snippet">
          <small>Blocks deadline</small>
          <blockquote>“{unclear.points[1].quote}”</blockquote>
        </div>
        <h2>Spot a vague deadline</h2>
        <p>Flag details that could change the price or push back delivery.</p>
      </article>
      <article className="Missing">
        <div className="snippet">
          <small>Missing · {missing.points[0].category}</small>
          <blockquote>{missing.points[0].reading}</blockquote>
        </div>
        <h2>Ask the client</h2>
        <p>Pick your questions and copy them for email or WhatsApp.</p>
      </article>
    </section>
  );
}
