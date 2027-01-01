"use client";

import type { Analysis } from "../lib/analyse";
import React, { useRef, useState } from "react";
import { sample, sampleParts, groups as sampleGroups } from "../lib/sample";

export default function Workspace() {
  const [message, setMessage] = useState("");
  const [show, setShow] = useState(false);
  const input = useRef<HTMLTextAreaElement>(null);
  const result = useRef<HTMLElement>(null);

  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const groups = analysis
    ? sampleGroups.map(({ status }) => ({
        status,
        points: analysis.points.filter(
          (p) => p.status === status.toLowerCase(),
        ),
      }))
    : sampleGroups;
  async function check() {
    setBusy(true);
    setShow(false);
    setAnalysis(null);
    requestAnimationFrame(() => result.current?.focus());
    setError("");
    try {
      const response = await fetch("/api/analyse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error);
        return;
      }
      setAnalysis(data);
      setShow(true);
    } catch {
      setError("Could not reach BriefReady. Try again.");
    } finally {
      setBusy(false);
    }
  }

  function change(value: string) {
    setMessage(value);
    setShow(false);
    setAnalysis(null);
    setError("");
  }
  return (
    <>
      <div className="editor">
        <div className="row">
          <label htmlFor="request">Client message</label>
          <button
            disabled={busy}
            onClick={() => {
              if (show) {
                setShow(false);
                requestAnimationFrame(() => input.current?.focus());
              } else if (message) {
                change("");
                input.current?.focus();
              } else {
                change(sample);
                setShow(true);
              }
            }}
          >
            {show ? "Edit message" : message ? "Clear message" : "Try a sample"}
          </button>
        </div>
        {show ? (
          <div id="request" className="letter">
            {sampleParts(message, groups).map(({ text, status }, i) =>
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
            ref={input}
            id="request"
            className="letter"
            readOnly={busy}
            maxLength={4000}
            placeholder="Paste your client’s message here…"
            value={message}
            onChange={(e) => change(e.target.value)}
          />
        )}
        <div className="row">
          <small>{message.length} / 4000</small>
          <button
            className="action"
            disabled={busy || !message.trim()}
            onClick={check}
          >
            {busy ? "Checking request…" : "Check this request"}
          </button>
        </div>
      </div>
      <section ref={result} tabIndex={-1} aria-label="Project brief">
        <p role="status">
          {busy
            ? "Preparing your brief. This can take a minute or longer."
            : error ||
              (analysis?.unavailable
                ? "AI is unavailable. Check the original message before using this brief."
                : "")}
        </p>
        {!busy && !error && (analysis || !message || show) && (
          <>
            <div className="caption">
              <h2>{analysis ? "Project brief" : "Sample brief"}</h2>
              {!analysis && <span>Bakery website</span>}
            </div>
            <div className="grid">
              {groups.map(({ status, points }) => (
                <section key={status} className={status}>
                  <h3>
                    <span>{status}</span>
                    <small>{points.length}</small>
                  </h3>
                  {points.map(({ category, reading }, i) => (
                    <p key={i}>
                      <strong>
                        {category.charAt(0).toUpperCase() + category.slice(1)}
                      </strong>
                      {reading}
                    </p>
                  ))}
                </section>
              ))}
            </div>
          </>
        )}
        {analysis && !busy && !error && (
          <div className="followup">
            {" "}
            {analysis.vagueWords.length > 0 && (
              <p>Vague wording: {analysis.vagueWords.join(", ")}</p>
            )}
            {analysis.questions.length > 0 && (
              <div>
                <h3>Questions for the client</h3>
                <ol className="list-decimal pl-5">
                  {analysis.questions.map((q) => (
                    <li key={q}>{q}</li>
                  ))}
                </ol>
              </div>
            )}
          </div>
        )}
      </section>
    </>
  );
}
