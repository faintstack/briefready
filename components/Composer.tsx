import React from "react";
import Copy from "./Copy";
import { compose, type Tone } from "../lib/compose";

export default function Composer({
  questions,
  tone = "Email",
  excluded = [],
  edits = {},
  choices,
  change,
}: {
  questions: string[];
  tone?: Tone;
  excluded?: string[];
  edits?: Record<string, string>;
  choices: Record<string, string>;
  change: (
    tone: Tone,
    excluded: string[],
    edits: Record<string, string>,
  ) => void;
}) {
  const message = compose(questions, tone, excluded, edits);
  return (
    <section className="followup composer">
      <div>
        <h3>Questions for the client</h3>
        <div role="group" aria-label="Message tone">
          {(["Email", "WhatsApp"] as const).map((option) => (
            <button
              key={option}
              aria-pressed={tone === option}
              onClick={() => change(option, excluded, edits)}
            >
              {option}
            </button>
          ))}
        </div>
        <p>
          Edit any question before copying. Clear the text to restore the
          suggestion.
        </p>
        {questions.map((q, i) => (
          <div className="questionRow" key={q}>
            <input
              type="checkbox"
              aria-label={"Include question " + (i + 1)}
              checked={!excluded.includes(q)}
              onChange={(e) =>
                change(
                  tone,
                  e.target.checked
                    ? excluded.filter((item) => item !== q)
                    : [...excluded, q],
                  edits,
                )
              }
            />
            <div>
              <textarea
                aria-label={"Question " + (i + 1)}
                rows={3}
                maxLength={500}
                placeholder={q}
                value={edits[q] ?? q}
                onChange={(e) =>
                  change(tone, excluded, { ...edits, [q]: e.target.value })
                }
                onBlur={() => {
                  if (edits[q] !== undefined && !edits[q].trim())
                    change(tone, excluded, { ...edits, [q]: q });
                }}
              />
              {(choices[q] || (edits[q] && edits[q] !== q)) && (
                <button
                  type="button"
                  onClick={() =>
                    change(tone, excluded, {
                      ...edits,
                      [q]: edits[q] && edits[q] !== q ? q : choices[q] || q,
                    })
                  }
                >
                  {edits[q] && edits[q] !== q
                    ? "Restore question"
                    : "Offer choices"}
                </button>
              )}
            </div>
          </div>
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
