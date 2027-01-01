import React from "react";
import Workspace from "../components/Workspace";
function Lines() {
  return (
    <svg
      className="lines"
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
  return (
    <div className="page">
      <div className="top">
        <div className="brand">
          <svg width="30" height="28" viewBox="0 0 30 28" aria-hidden="true">
            <path
              fill="currentColor"
              d="M2 2h27l-6 6H2zm0 9h20l-6 6H2zm0 9h13l-6 6H2z"
            />
          </svg>
          <h1>BriefReady</h1>
        </div>

        <span>Demo: use made-up requests only.</span>
      </div>
      <Lines />
      <main className="content">
        <p className="tagline">
          Build what they asked for, <em>not what you guessed</em>
        </p>
        <p className="intro">
          Turn a client message into a brief and see what to ask before you
          quote.
        </p>
        <Workspace />
      </main>
    </div>
  );
}
