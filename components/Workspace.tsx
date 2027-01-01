"use client";

import React, { useRef, useState } from "react";
import { sample, sampleParts, groups } from "../lib/sample";

export default function Workspace() {
  const [message, setMessage] = useState(sample);
  const [show, setShow] = useState(true);
  const [brief, setBrief] = useState(false);
  const input = useRef<HTMLTextAreaElement>(null);
  const result = useRef<HTMLElement>(null);
  const canCheck = message === sample;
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
                className="link"
                onClick={() => {
                  setMessage(sample);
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
              )}
              <textarea
                ref={input}
                className="letter"
                aria-label="Paste client message"
                placeholder="Paste your client’s message here…"
                value={message}
                maxLength={4000}
                onChange={(e) => {
                  setMessage(e.target.value);
                  setShow(false);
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
            <span role="status">
              {canCheck
                ? "Only the sample can be checked."
                : "Restore the sample to see its brief."}
            </span>
            <button
              className="primary"
              disabled={!canCheck}
              onClick={() => {
                setShow(true);
                setBrief(true);
                requestAnimationFrame(() => result.current?.focus());
              }}
            >
              Check this request <span aria-hidden="true">→</span>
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
            {show && <span>Sample result</span>}
          </div>
          {show ? (
            groups.map(({ status, points }) => (
              <div className="group" key={status}>
                <h3>
                  <span className={status}>{status}</span> {points.length}
                </h3>
                <dl>
                  {points.map(({ category, reading }) => (
                    <div key={category}>
                      <dt>{category}</dt>
                      <dd>{reading}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            ))
          ) : (
            <p className="empty">Check the sample message to see its brief.</p>
          )}
        </section>
      </div>
    </>
  );
}
