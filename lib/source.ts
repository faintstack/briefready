import words from "../data/vague-words.json";

function literal(text: string) {
  return text.replace(/[$.*+?^{}()|[\]\\]/g, "\\$&").replace(/\s+/g, "\\s+");
}

export function findQuote(message: string, quote: string | null) {
  if (!quote?.trim()) return null;
  // Match against the original so offsets still include tabs and extra spaces.
  const pattern = literal(quote.trim())
    .replace(/['‘’]/g, "['‘’]")
    .replace(/["“”]/g, '["“”]');
  const word = String.raw`[\p{L}\p{M}\p{N}_]`;
  const match = new RegExp(
    "(?<!" + word + ")" + pattern + "(?!" + word + ")",
    "iu",
  ).exec(message);
  if (!match) return null;
  return {
    start: match.index,
    end: match.index + match[0].length,
    quote: match[0],
  };
}

export function negated(
  message: string,
  match: { start: number; end: number },
) {
  // Check both sides because a short quote can omit the negation.
  const boundary = /[!?。！？]|\.(?!\d)|\n\s*\n/u;
  const before = message.slice(0, match.start).split(boundary).at(-1) ?? "";
  const after = message.slice(match.end).split(boundary)[0];
  return /\b(?:no|not|without|never|cannot|[a-z]+n['’]t)\b/iu.test(
    before + message.slice(match.start, match.end) + after,
  );
}

// Consume longer phrases together so "soon" isn't counted twice.
const phrases = [...words].sort((a, b) => b.length - a.length).map(literal);
const vaguePattern = new RegExp("\\b(?:" + phrases.join("|") + ")\\b", "giu");

export function vagueWords(message: string) {
  const matches = new Set(
    message
      .match(vaguePattern)
      ?.map((text) => text.toLowerCase().replace(/\s+/g, " ")),
  );
  return words.filter((word) => matches.has(word.toLowerCase()));
}
