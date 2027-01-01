"use client";
import React, { useEffect, useRef, useState } from "react";
import Brief from "./Brief";
import ReplyCheck from "./ReplyCheck";
import {
  checkedDraft,
  savedSample,
  draftKey,
  restoreDraft,
  sections,
  type Draft,
} from "../lib/draft";
import { sample, sampleParts } from "../lib/sample";
import type { Analysis } from "../lib/analyse";
import { useCheck } from "./useCheck";

export default function Workspace() {
  const [draft, setDraft] = useState<Draft>({
    message: "",
    show: false,
    result: null,
  });
  const [tab, setTab] = useState("Brief");
  const [revision, setRevision] = useState(0);
  const [editing, setEditing] = useState<string | null>(null);
  const [storageError, setStorageError] = useState(false);
  const input = useRef<HTMLTextAreaElement>(null);
  const result = useRef<HTMLElement>(null);
  const { busy, notice, setNotice, check, cancel } = useCheck();
  const { message, result: analysis } = draft;
  const text = editing ?? message;
  const marked = !!analysis && editing === null;
  useEffect(() => {
    try {
      const saved = restoreDraft();
      if (saved) {
        queueMicrotask(() => setDraft(saved));
      }
    } catch {
      queueMicrotask(() => setStorageError(true));
    }
  }, []);
  function save(next: Draft) {
    setDraft(next);
    try {
      if (next.message) sessionStorage.setItem(draftKey, JSON.stringify(next));
      else sessionStorage.removeItem(draftKey);
      setStorageError(false);
    } catch {
      setStorageError(true);
    }
  }
  function reveal() {
    requestAnimationFrame(() => {
      result.current?.focus({ preventScroll: true });
      result.current?.scrollIntoView({ block: "start" });
    });
  }
  function accept(next: Draft) {
    save(next);
    setTab("Brief");
    setRevision((r) => r + 1);
    setEditing(null);
    setNotice("");
    reveal();
  }
  function submit() {
    if (
      analysis &&
      !window.confirm(
        "Replace the current brief, edits and reply history if this check succeeds?",
      )
    )
      return;
    function fallback(reason: string) {
      if (analysis) {
        setNotice(reason + " Your current brief is safe.");
        return;
      }
      if (text === sample) accept(savedSample(true));
      else setNotice(reason);
    }
    void check<Analysis>(
      "/api/analyse",
      { message: text },
      (data) => {
        if (data.unavailable && analysis)
          fallback(data.issue ?? "AI unavailable.");
        else accept(checkedDraft(text, data));
      },
      () => fallback("Could not reach BriefReady. Try again."),
    );
  }
  const points = analysis?.points ?? [];
  const parts = marked
    ? sampleParts(message, sections(points.filter((p) => !p.replySource)))
    : [];
  return (
    <>
      <div className="editor">
        <div className="row">
          {marked ? (
            <strong>Client message</strong>
          ) : (
            <label htmlFor="request">Client message</label>
          )}
          <button
            disabled={busy}
            onClick={() => {
              setNotice("");
              if (marked) {
                setEditing(message);
                requestAnimationFrame(() => input.current?.focus());
              } else if (analysis) setEditing(null);
              else if (message) {
                save({ message: "", show: false, result: null });
                input.current?.focus();
              } else accept(savedSample());
            }}
          >
            {marked
              ? "Edit message"
              : analysis
                ? "Cancel edit"
                : message
                  ? "Clear message"
                  : "Try a sample"}
          </button>
        </div>
        {marked ? (
          <div className="letter" id="request">
            {parts.map(({ text, status }, i) => {
              if (!status) return text;
              const index = points.findIndex(
                (p) => !p.replySource && p.quote === text,
              );
              return (
                <mark className={status} key={i}>
                  {index < 0 ? (
                    text
                  ) : (
                    <a
                      href={"#point-" + index}
                      id={"quote-" + index}
                      onClick={(event) => {
                        event.preventDefault();
                        setTab("Brief");
                        requestAnimationFrame(() => {
                          const point = document.getElementById(
                            "point-" + index,
                          );
                          point?.focus({ preventScroll: true });
                          point?.scrollIntoView({ block: "center" });
                        });
                      }}
                    >
                      {text}
                    </a>
                  )}
                </mark>
              );
            })}
          </div>
        ) : (
          <textarea
            id="request"
            ref={input}
            className="letter"
            readOnly={busy}
            maxLength={4000}
            placeholder="Paste your client’s message here…"
            value={text}
            onChange={(e) => {
              setNotice("");
              if (analysis) setEditing(e.target.value);
              else save({ message: e.target.value, show: false, result: null });
            }}
          />
        )}
        <div className="row">
          {marked ? (
            <small>
              {parts.some((p) => p.status)
                ? "Tap a highlight to find its brief entry."
                : "Original request"}
            </small>
          ) : (
            <small>{text.length} / 4000</small>
          )}
          {analysis && !busy && (
            <button
              onClick={() => {
                if (
                  window.confirm("Clear this request, brief and reply history?")
                ) {
                  save({ message: "", show: false, result: null });
                  setEditing(null);
                  setNotice("");
                  requestAnimationFrame(() => input.current?.focus());
                }
              }}
            >
              Start over
            </button>
          )}
          {busy ? (
            <button onClick={cancel}>Cancel check</button>
          ) : (
            <button className="action" disabled={!text.trim()} onClick={submit}>
              {analysis ? "Check again" : "Check this request"}
            </button>
          )}
        </div>
      </div>
      {storageError && (
        <p role="alert">
          Draft storage unavailable. Copy your work before leaving this tab.
        </p>
      )}
      <section
        ref={result}
        tabIndex={-1}
        aria-label="Project brief"
        className="review"
      >
        <p role="status">
          {busy
            ? "Preparing your brief. This may take a minute or longer."
            : notice ||
              (analysis?.unavailable
                ? analysis.sample
                  ? "AI is unavailable. Showing the saved bakery sample."
                  : (analysis.issue ??
                    "AI is unavailable. Check the original message.")
                : "")}
        </p>
        {analysis && (
          <div hidden={!marked || busy}>
            <div className="caption">
              <h2>
                {analysis.sample ? "Saved sample brief" : "Project brief"}
              </h2>
              {analysis.sample && <span>Bakery website</span>}
            </div>
            {analysis.vagueWords.length > 0 && (
              <p className="vague">
                Vague wording: {analysis.vagueWords.join(", ")}
              </p>
            )}
            <Brief
              key={revision}
              tab={tab}
              setTab={setTab}
              items={points}
              message={message}
              saved={analysis.sample}
              preferences={analysis}
              signoff={!storageError}
              update={(points) =>
                save({ ...draft, result: { ...analysis, points } })
              }
              onCompose={(tone, excluded, edits) =>
                save({
                  ...draft,
                  result: { ...analysis, tone, excluded, edits },
                })
              }
              reply={
                <ReplyCheck
                  items={points}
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
              }
            />
          </div>
        )}
      </section>
    </>
  );
}
