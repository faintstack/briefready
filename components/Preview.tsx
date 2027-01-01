"use client";
import Link from "next/link";
import { useState } from "react";
import { groups, sampleParts } from "../lib/sample";
import s from "./Preview.module.css";

const lines = {
  a: "From client notes to a clear plan.",
  b: "Read between the lines.",
  c: "Spot the gaps before you quote.",
};

function Landscape() {
  return (
    <svg
      className={s.art}
      viewBox="0 0 1440 420"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
    >
      <circle cx="1120" cy="145" r="66" fill="#fff7cd" />
      <path
        fill="#fff"
        d="M45 134q4-28 50-30a53 53 0 0 1 99-5q55-7 65 35ZM1220 92q7-24 35-22a40 40 0 0 1 76 1q37-2 42 21Z"
      />
      <path fill="#89b7af" d="M0 132Q470 390 840 270T1440 143V420H0Z" />
      <path
        fill="#b8de77"
        d="M0 258Q250 125 680 310Q1040 390 1440 191V420H0Z"
      />
      <path fill="#388966" d="M0 232Q360 370 702 355T1440 256V420H0Z" />
      {[72, 116, 1330, 1375].map((x, i) => (
        <path
          key={x}
          transform={"translate(" + x + " " + (260 + (i % 2) * 28) + ")"}
          fill="#175649"
          d="M-5 30V0C-52-6-22-100 0-102C22-100 52-6 5 0V30Z"
        />
      ))}
    </svg>
  );
}

export default function Preview({ design }: { design: keyof typeof lines }) {
  const [brief, setBrief] = useState(false);
  return (
    <div className={s.page + " " + s[design]}>
      {design === "a" && <Landscape />}
      <div className={s.wrap}>
        <div className={s.bar}>
          <strong>
            <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true">
              <path
                fill="currentColor"
                d="M0 3h24l-5 6H0zm0 8h18l-5 6H0zm0 8h12l-5 6H0z"
              />
            </svg>
            BriefReady
          </strong>
          <div aria-label="Design previews" role="group">
            {(["a", "b", "c"] as const).map((id) => (
              <Link
                key={id}
                href={"/design-" + id}
                aria-label={"Design " + id}
                aria-current={design === id ? "page" : undefined}
              >
                {id.toUpperCase()}
              </Link>
            ))}
          </div>
        </div>
        <div className={s.title}>
          <h1>{lines[design]}</h1>
          {design === "b" && (
            <svg viewBox="0 0 350 110" aria-hidden="true">
              {Array.from({ length: 28 }, (_, i) => (
                <path
                  key={i}
                  stroke="currentColor"
                  fill="none"
                  d={`M0 ${50 + i} C120 ${150 - i * 6} 220 ${-100 + i * 7} 350 ${44 + i}`}
                />
              ))}
            </svg>
          )}
        </div>
        <div className={s.meta}>Sample project / Bakery website</div>
        <div className={s.tabs}>
          {["Client message", "Project brief"].map((label, i) => (
            <button
              key={label}
              aria-pressed={brief === !!i}
              onClick={() => setBrief(!!i)}
            >
              {label}
            </button>
          ))}
        </div>
        <div className={s.body}>
          <section className={brief ? s.hide : ""}>
            <h2>Client message</h2>
            <p className={s.message}>
              {sampleParts().map(({ text, status }, i) =>
                status ? (
                  <mark key={i} className={status}>
                    {text}
                  </mark>
                ) : (
                  text
                ),
              )}
            </p>
            <div className={s.legend}>
              {groups.map((g) => (
                <b key={g.status} className={g.status}>
                  {g.status}
                </b>
              ))}
            </div>
          </section>
          <section className={brief ? "" : s.hide}>
            <h2>Project brief</h2>
            <div className={s.list}>
              {groups.map(({ status, points }) => (
                <div key={status}>
                  <b className={status}>{status}</b>
                  {points.map((p) => (
                    <p key={p.category}>
                      <strong>{p.category}</strong>
                      {p.reading}
                    </p>
                  ))}
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
