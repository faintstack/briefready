"use client";

import Link from "next/link";
import { useState } from "react";
import { groups, sample, sampleParts } from "../../lib/sample";
import s from "./page.module.css";

function Lines() {
  return (
    <svg
      className={s.lines}
      viewBox="0 0 1440 420"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      {Array.from({ length: 38 }, (_, i) => (
        <path
          key={i}
          fill="none"
          stroke="currentColor"
          opacity={0.16 + i / 100}
          d={`M-20 ${55 + i * 5} C 170 ${-50 + i * 10} 230 ${350 - i * 6} 470 320 S 910 420 1060 260 S 1300 ${-60 + i * 10} 1460 ${135 - i * 3}`}
        />
      ))}
    </svg>
  );
}

export default function Page() {
  const [text, setText] = useState("");
  const [marked, setMarked] = useState(false);
  const showingSample = text === sample;
  return (
    <div className={s.page}>
      <div className={s.top}>
        <strong>
          <svg width="30" height="28" viewBox="0 0 30 28" aria-hidden="true">
            <path
              fill="currentColor"
              d="M2 2h27l-6 6H2zm0 9h20l-6 6H2zm0 9h13l-6 6H2z"
            />
          </svg>
          BriefReady
        </strong>
        <div role="group" aria-label="Design previews">
          {["a", "b", "c"].map((id) => (
            <Link
              key={id}
              aria-label={"Design " + id}
              href={"/design-" + id}
              aria-current={id === "b" ? "page" : undefined}
            >
              {id.toUpperCase()}
            </Link>
          ))}
        </div>
      </div>
      <Lines />
      <div className={s.content}>
        <h1>
          Read between <em>the lines.</em>
        </h1>
        <p className={s.intro}>
          Turn a client message into a brief and see what to ask before you
          quote.
        </p>
        <div className={s.editor}>
          <div className={s.row}>
            <label htmlFor="request">Client message</label>
            <button
              onClick={() => {
                setText(text ? "" : sample);
                setMarked(!text);
              }}
            >
              {text ? "Clear message" : "Try a sample"}{" "}
              <span aria-hidden="true">{text ? "×" : "↗"}</span>
            </button>
          </div>
          {marked ? (
            <div className={s.letter}>
              {sampleParts().map(({ text, status }, i) =>
                status ? (
                  <mark key={i} className={status}>
                    {text}
                  </mark>
                ) : (
                  text
                ),
              )}
            </div>
          ) : (
            <textarea
              id="request"
              aria-label="Client message"
              className={s.letter}
              maxLength={4000}
              placeholder="Paste your client’s message here…"
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
          )}
          <div className={s.row}>
            <small>{text.length} / 4000</small>
            {showingSample ? (
              <button className={s.action} onClick={() => setMarked(!marked)}>
                {marked ? "Edit message" : "Show highlights"}
              </button>
            ) : (
              <span className={s.hint}>Preview only · No data sent</span>
            )}
          </div>
        </div>
        <div className={s.caption}>
          <h2>Sample brief</h2>
          <span>Bakery website</span>
        </div>
        <div className={s.grid}>
          {groups.map(({ status, points }) => (
            <section key={status} className={status}>
              <h3>
                {status} <small>{points.length}</small>
              </h3>
              {points.map((p) => (
                <p key={p.category}>
                  <strong>{p.category}</strong>
                  {p.reading}
                </p>
              ))}
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
