import Link from "next/link";
import React from "react";
import Workspace from "../components/Workspace";
import DeskArt from "../components/DeskArt";
import { BakeryPreview, Examples } from "../components/Landing";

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
          <DeskArt />
          <p className="tagline">
            Build what they asked for,{" "}
            <em>
              not what you <span>guessed</span>
            </em>
          </p>
          <div className="heroAction">
            <p className="intro">
              Turn a client message into a clear brief and questions to ask
              before you quote.
            </p>
            <a className="tryDemo" href="#demo">
              Try the demo <span aria-hidden="true">↓</span>
            </a>
          </div>
        </div>
        <section id="demo" className="content" aria-labelledby="demo-heading">
          <div className="demoTitle">
            <h2 id="demo-heading">Check a request</h2>
            <span>
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                aria-hidden="true"
              >
                <path d="M12 2 3 6v6q0 6 9 10 9-4 9-10V6Z M8 12l3 3 5-6" />
              </svg>
              Demo: use made-up requests only.
            </span>
          </div>
          <Workspace />
        </section>
        <BakeryPreview />
        <Examples />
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
              <h3>Ask</h3>Edit your questions and copy them for email or
              WhatsApp.
            </li>
            <li>
              <h3>Sign off</h3>Review the scope and save a PDF to share with
              your client.
            </li>
          </ol>
        </section>
        <section className="closing">
          <h2>What would you ask next?</h2>
          <a className="tryDemo" href="#demo">
            Try the demo <span aria-hidden="true">↑</span>
          </a>
        </section>
      </main>
      <footer className="siteFooter">
        <span>BriefReady</span>
        <Link href="/eval">Evaluation scorecard</Link>
      </footer>
    </div>
  );
}
