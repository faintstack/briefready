import React, { useEffect, useRef, useState } from "react";
import { title, type Item } from "../lib/draft";
import { findQuote } from "../lib/source";

export default function SourceDrawer({
  item,
  message,
  saved,
  close,
}: {
  item: Item;
  message: string;
  saved: boolean;
  close: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [demo, setDemo] = useState(false);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  message = item.replySource ?? message;
  let fake = "Please include a rooftop observatory.";
  if (demo) {
    let n = 2;
    while (findQuote(message, fake))
      fake = "Please include " + n++ + " rooftop observatories.";
  }
  const quote = demo ? fake : item.quote;
  const match = findQuote(message, quote);
  const original = item.edited ? item.originalReading : item.reading;
  return (
    <dialog
      ref={ref}
      className={"sourceDrawer " + title(item.status)}
      aria-labelledby="source-title"
      onClose={close}
    >
      <div className="row">
        <h2 id="source-title">Source check</h2>
        <button onClick={() => ref.current?.close()}>Close</button>
      </div>
      <p>
        {title(item.category)} · {title(item.status)}
      </p>
      <div aria-live="polite">
        {demo && <p>Demo quote: “{quote}”</p>}
        <strong className={match ? "found" : "absent"}>
          {match
            ? "Quote found"
            : !demo && item.status === "not checked"
              ? "Not checked"
              : "Not found"}
        </strong>
        {!match && (
          <p>
            {demo
              ? "This made-up quote is absent from the message. Your brief is unchanged."
              : item.status === "not checked"
                ? "AI was unavailable for this checklist item."
                : item.status === "missing"
                  ? "The client did not provide a quote for this detail."
                  : "TBC: check original"}
          </p>
        )}
      </div>
      <h3>{item.replySource ? "Client reply" : "Client message"}</h3>
      <blockquote>
        {match ? (
          <>
            {message.slice(0, match.start)}
            <mark>{match.quote}</mark>
            {message.slice(match.end)}
          </>
        ) : (
          message
        )}
      </blockquote>
      <h3>
        {item.status === "not checked"
          ? "Checklist"
          : saved && !item.replySource
            ? "Saved sample interpretation"
            : item.status === "missing"
              ? "Checklist gap"
              : "AI interpretation"}
      </h3>
      <p>{original ?? "Original reading unavailable for this older draft."}</p>
      {item.edited && (
        <>
          <h3>Your edit</h3>
          <p>{item.reading}</p>
        </>
      )}
      <details>
        <summary>How verification works</summary>
        <p>A quote must appear in the source before it can be confirmed.</p>
        <button className="demoQuote" onClick={() => setDemo(!demo)}>
          {demo ? "Return to original check" : "Demo: test a made-up quote"}
        </button>
      </details>
    </dialog>
  );
}
