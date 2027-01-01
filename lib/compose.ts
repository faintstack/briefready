export type Tone = "Email" | "WhatsApp";
export function compose(
  questions: string[],
  tone: Tone,
  excluded: string[],
  edits: Record<string, string> = {},
) {
  const selected = questions
    .filter((q) => !excluded.includes(q))
    .map((q) => edits[q]?.trim() || q);
  if (!selected.length) return "";
  if (tone === "WhatsApp") {
    const intro =
      selected.length === 1
        ? "Hi! One quick question before I quote."
        : "Hi! A few quick questions before I quote.";
    return [intro, ...selected].join("\n\n");
  }
  const list = selected.map((q, i) => i + 1 + ". " + q).join("\n");
  const details = selected.length === 1 ? "this detail" : "these details";
  return [
    "Hi,",
    "Thanks for sharing the project. Could you clarify " +
      details +
      " so I can prepare a quote?",
    list,
    "Thanks!",
  ].join("\n\n");
}
