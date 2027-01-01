import React from "react";
import Copy from "./Copy";
import { compose, type Tone } from "../lib/compose";

export default function Composer({
  questions,
  tone = "Email",
  excluded = [],
  change,
}: {
  questions: string[];
  tone?: Tone;
  excluded?: string[];
  change: (tone: Tone, excluded: string[]) => void;
}) {
  const message = compose(questions, tone, excluded);
  return (
    <section className="followup composer">
      <div>
        <h3>Questions for the client</h3>
        <div role="group" aria-label="Message tone">
          {(["Email", "WhatsApp"] as const).map((option) => (
            <button
              key={option}
              aria-pressed={tone === option}
              onClick={() => change(option, excluded)}
            >
              {option}
            </button>
          ))}
        </div>
        {questions.map((q) => (
          <label key={q}>
            <input
              type="checkbox"
              checked={!excluded.includes(q)}
              onChange={(e) =>
                change(
                  tone,
                  e.target.checked
                    ? excluded.filter((item) => item !== q)
                    : [...excluded, q],
                )
              }
            />
            {q}
          </label>
        ))}
      </div>
      <div>
        <h3>{tone} preview</h3>
        <p>{message || "Select at least one question to copy."}</p>
        <Copy key={message} label="Copy questions" text={message} />
      </div>
    </section>
  );
}
