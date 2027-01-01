"use client";
import Link from "next/link";

import ReplyCheck from "./ReplyCheck";
import Brief from "./Brief";
import {
  checkedDraft,
  savedSample,
  draftSchema,
  draftKey as key,
  example,
  sections,
  type Draft,
} from "../lib/draft";
import React, { useEffect, useRef, useState } from "react";
import { sample, sampleParts } from "../lib/sample";

export default function Workspace() {
  const [draft, setDraft] = useState<Draft>({
    message: "",
    show: false,
    result: null,
  });
  const [storageError, setStorageError] = useState(false);
  const { message, show, result: analysis } = draft;
  const input = useRef<HTMLTextAreaElement>(null);
  const result = useRef<HTMLElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const groups = sections(
    analysis?.points.filter((p) => !p.replySource) ?? example,
  );
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(key);
      if (raw) {
        const saved = draftSchema.parse(JSON.parse(raw));
        queueMicrotask(() => setDraft(saved));
      }
    } catch {
      queueMicrotask(() => setStorageError(true));
    }
  }, []);
  function save(next: Draft) {
    setDraft(next);
    try {
      if (next.message) sessionStorage.setItem(key, JSON.stringify(next));
      else sessionStorage.removeItem(key);
      setStorageError(false);
    } catch {
      setStorageError(true);
    }
  }
  async function check() {
    setBusy(true);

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
        if (response.status >= 500 && message === sample) {
          save(savedSample(true));
          return;
        }
        setError(data.error);
        return;
      }
      save(checkedDraft(message, data));
    } catch {
      if (message === sample) save(savedSample(true));
      else setError("Could not reach BriefReady. Try again.");
    } finally {
      setBusy(false);
    }
  }

  function change(value: string) {
    save({ message: value, show: false, result: null });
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
                save({ ...draft, show: false });
                requestAnimationFrame(() => input.current?.focus());
              } else if (message) {
                change("");
                input.current?.focus();
              } else {
                save(savedSample());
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
      {storageError && (
        <p role="alert">
          Draft storage unavailable. Keep this tab open and copy your work
          before leaving.
        </p>
      )}
      <section ref={result} tabIndex={-1} aria-label="Project brief">
        <p role="status">
          {busy
            ? "Preparing your brief. This can take a minute or longer."
            : error ||
              (analysis?.unavailable
                ? analysis.sample
                  ? "AI is unavailable. Showing the saved bakery sample."
                  : "AI is unavailable. Check the original message before using this brief."
                : "")}
        </p>

        {!busy && (analysis || !message) && (
          <>
            <div className="caption">
              <h2>
                {analysis && !analysis.sample
                  ? "Project brief"
                  : "Saved sample brief"}
              </h2>
              {(!analysis || analysis.sample) && <span>Bakery website</span>}
            </div>
            {analysis && analysis.vagueWords.length > 0 && (
              <p className="vague">
                Vague wording: {analysis.vagueWords.join(", ")}
              </p>
            )}
            {analysis && analysis.points.length > 0 && !storageError && (
              <Link className="signoffLink" href="/signoff">
                View client sign-off
              </Link>
            )}
            <Brief
              preferences={analysis ?? undefined}
              onCompose={(tone, excluded) => {
                if (analysis)
                  save({ ...draft, result: { ...analysis, tone, excluded } });
              }}
              message={message || sample}
              saved={!analysis || analysis.sample}
              key={analysis ? "draft" : "preview"}
              items={analysis?.points ?? example}
              update={
                analysis
                  ? (points) =>
                      save({ ...draft, result: { ...analysis, points } })
                  : undefined
              }
            />
            {analysis && (
              <ReplyCheck
                items={analysis.points}
                original={analysis.originalPoints}
                apply={(points) =>
                  save({
                    ...draft,
                    result: {
                      ...analysis,
                      originalPoints:
                        analysis.originalPoints ?? analysis.points,
                      points,
                    },
                  })
                }
              />
            )}
          </>
        )}
      </section>
    </>
  );
}
