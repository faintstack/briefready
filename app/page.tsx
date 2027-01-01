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
          d={`M-20 ${55 + i * 5} C 180 ${-50 + i * 10} 260 ${440 - i * 6} 480 465 M960 465 C 1190 ${260 + i * 6} 1260 ${-60 + i * 10} 1460 ${135 - i * 3}`}
        />
      ))}
    </svg>
  );
}

export default function Page() {
  return (
    <div className="page">
      <header className="top">
        <div className="brand">
          <svg width="30" height="28" viewBox="0 0 30 28" aria-hidden="true">
            <path
              fill="currentColor"
              d="M2 2h27l-6 6H2zm0 9h20l-6 6H2zm0 9h13l-6 6H2z"
            />
          </svg>
          <h1>BriefReady</h1>
        </div>

        <nav aria-label="Main">
          <a href="#features">Features</a>
          <a href="#demo">Demo</a>
          <a href="#how-it-works">How it works</a>
        </nav>
      </header>
      <main>
        <div className="hero">
          <Lines />
          <p className="tagline">
            Build what they asked for, <em>not what you guessed</em>
          </p>
          <p className="intro">
            Turn a client message into a brief and see what to ask before you
            quote.
          </p>
          <a className="tryDemo" href="#demo">
            Try the demo <span aria-hidden="true">↓</span>
          </a>
        </div>
        <section id="features" aria-label="Features" className="features">
          {[
            [
              "M4 4h16v12H9l-5 4z M8 8h8M8 12h5",
              "Check the source",
              "Trace each brief point back to the client’s exact words.",
            ],
            [
              "M3 6h10m4 0h4M3 18h4m4 0h10M13 3v6h4V3zM7 15v6h4v-6z",
              "Spot quote blockers",
              "See which details affect your price or deadline.",
            ],
            [
              "M3 12l5 5L20 5M3 6l3 3M12 18l9-9",
              "Review replies",
              "Compare changes and approve only the ones you want.",
            ],
          ].map(([path, name, detail]) => (
            <div key={name}>
              <svg
                aria-hidden="true"
                width="24"
                height="24"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              >
                <path d={path} />
              </svg>
              <h2>{name}</h2>
              <p>{detail}</p>
            </div>
          ))}
        </section>
        <section id="demo" className="content" aria-labelledby="demo-heading">
          <div className="demoTitle">
            <h2 id="demo-heading">Demo</h2>
            <span>Demo: use made-up requests only.</span>
          </div>
          <Workspace />
        </section>
        <section id="how-it-works" className="steps">
          <h2>How it works</h2>
          <ol>
            <li>
              <h3>Paste</h3>Paste a request or try the saved bakery sample.
            </li>
            <li>
              <h3>Check</h3>Review the highlighted quotes and flag any blockers.
            </li>
            <li>
              <h3>Ask</h3>Choose questions and copy them for email or WhatsApp.
            </li>
            <li>
              <h3>Sign off</h3>Review the scope and save a PDF to share with
              your client.
            </li>
          </ol>
        </section>
      </main>
    </div>
  );
}
