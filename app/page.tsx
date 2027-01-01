import React from "react";
import Workspace from "../components/Workspace";

export default function Home() {
  return (
    <main>
      <header>
        <div className="brand">
          <svg
            aria-hidden="true"
            width="32"
            height="32"
            viewBox="0 0 32 32"
            fill="none"
          >
            <path
              d="M4 2h17l7 7v21H4Z"
              stroke="currentColor"
              strokeWidth="2.3"
              strokeLinejoin="round"
            />
            <path d="M20 2v8h8" stroke="currentColor" strokeWidth="2" />
            <path d="M9 15h14M9 21h10" stroke="#1f4fd8" strokeWidth="3.5" />
          </svg>
          <h1>BriefReady</h1>
        </div>
        <span className="sample">Demo: use made-up requests only.</span>
      </header>
      <p className="intro">
        Turn a client message into a brief that shows what’s confirmed, unclear
        and missing.
      </p>
      <Workspace />
    </main>
  );
}
