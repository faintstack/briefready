"use client";

import type { Analysis } from "../lib/analyse";
import React, { useRef, useState } from "react";
import { sample, sampleParts, groups as sampleGroups } from "../lib/sample";

export default function Workspace() {
  const [message, setMessage] = useState(sample);
  const [show, setShow] = useState(true);
  const [brief, setBrief] = useState(false);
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
    setBrief(true);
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

  function edit() {
    input.current?.focus();
    input.current?.select();
  }
  return (
    <>
      <nav aria-label="Workspace">
        {["Client message", "Project brief"].map((label, i) => (
          <button
            key={label}
            aria-pressed={brief === Boolean(i)}
            onClick={() => setBrief(Boolean(i))}
          >
            {label}
          </button>
        ))}
      </nav>
      <div className="columns">
        <section className={brief ? "away" : ""} aria-label="Client message">
          <div className="heading">
            <h2>Client message</h2>
            {show ? (
              <button className="link" onClick={edit}>
                Edit message
              </button>
            ) : (
              <button
                disabled={busy}
                className="link"
                onClick={() => {
                  setMessage(sample);
                  setError("");
                  input.current?.focus();
                }}
              >
                Restore sample
              </button>
            )}
          </div>
          <div className="paper">
            <div className="editor">
              {show && (
                <div className="letter preview" aria-hidden="true">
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
              )}
              <textarea
                ref={input}
                readOnly={busy}
                className="letter"
                aria-label="Paste client message"
                placeholder="Paste your client’s message here…"
                value={message}
                maxLength={4000}
                onChange={(e) => {
                  setMessage(e.target.value);
                  setShow(false);
                  setError("");
                  setAnalysis(null);
                }}
              />
            </div>
            <div className="paperFoot">
              {show ? (
                <div className="key">
                  {groups.slice(0, 2).map(({ status }) => (
                    <span key={status} className={status}>
                      {status}
                    </span>
                  ))}
                </div>
              ) : (
                <span>Client message</span>
              )}
              <span>{message.length} / 4000</span>
            </div>
          </div>
          <div className="actions">
            <button
              className="primary"
              disabled={busy || !message.trim()}
              onClick={check}
            >
              {busy ? "Checking request..." : "Check this request"}{" "}
              <span aria-hidden="true">→</span>
            </button>
          </div>
        </section>
        <section
          ref={result}
          tabIndex={-1}
          className={!brief ? "away" : ""}
          aria-label="Project brief"
        >
          <div className="heading">
            <h2>Project brief</h2>
            {show && !analysis && <span>Sample result</span>}
          </div>
          {show && analysis?.unavailable && (
            <p role="status">
              AI is unavailable. Check the original message before using this
              brief.
            </p>
          )}
          {show ? (
            groups.map(({ status, points }) => (
              <div className="group" key={status}>
                <h3>
                  <span className={status}>{status}</span> {points.length}
                </h3>
                <dl>
                  {points.map(({ category, reading }, index) => (
                    <div key={index}>
                      <dt>
                        {category.charAt(0).toUpperCase() + category.slice(1)}
                      </dt>
                      <dd>{reading}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            ))
          ) : (
            <p className="empty" role="status">
              {busy
                ? "Preparing your brief. This can take a minute or longer."
                : error || "Check the message to see its brief."}
            </p>
          )}
          {show && analysis && (
            <>
              {analysis.vagueWords.length > 0 && (
                <p>Vague wording: {analysis.vagueWords.join(", ")}</p>
              )}
              {analysis.questions.length > 0 && (
                <div className="group">
                  <h3>Questions for the client</h3>
                  <ol className="list-decimal pl-5">
                    {analysis.questions.map((q) => (
                      <li key={q}>{q}</li>
                    ))}
                  </ol>
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </>
  );
}
