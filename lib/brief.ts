import checklist from "../data/checklist.json";
import { findQuote, negated, vagueWords } from "./source";

export type Blocker = "price" | "deadline" | "can_wait";
export type Candidate = {
  category: string;
  quote: string | null;
  reading: string;
  vague: boolean;
  contradicts: boolean;
};
export type Point = Pick<Candidate, "category" | "quote" | "reading"> & {
  status: "confirmed" | "unclear" | "missing" | "not checked";
  flag: "none" | "check_original";
  blocker: Blocker | null;
  why: string;
  approved: boolean;
};

function defaults(category: string) {
  const item = checklist.find((entry) => entry.category === category);
  const tag = item?.blocker;
  const blocker: Blocker | null =
    tag === "price" || tag === "deadline" || tag === "can_wait" ? tag : null;
  return { category, blocker, why: item?.why ?? "", approved: false };
}

export async function checkSource(
  message: string,
  point: Candidate,
  retry: () => Promise<Candidate | null>,
): Promise<Point> {
  let match = findQuote(message, point.quote);
  if (!match) {
    const replacement = await retry().catch(() => null);
    if (replacement?.category === point.category) {
      point = replacement;
      match = findQuote(message, point.quote);
    }
  }
  const base = defaults(point.category);
  if (!match)
    return {
      ...base,
      quote: null,
      reading: "TBC: check original",
      status: "unclear",
      flag: "check_original",
    };
  const unclear =
    point.vague ||
    point.contradicts ||
    negated(message, match) ||
    vagueWords(match.quote).length > 0;
  return {
    ...base,
    quote: match.quote,
    reading: point.reading,
    status: unclear ? "unclear" : "confirmed",
    flag: "none",
  };
}

export function findGaps(
  points: readonly Point[],
  unavailable = false,
): Point[] {
  // An unclear point already asks for clarification. Don't duplicate it as missing.
  const present = new Set(points.map((point) => point.category));
  return checklist
    .filter((item) => !present.has(item.category))
    .map(({ category }) => ({
      ...defaults(category),
      quote: null,
      reading: unavailable ? "Not checked" : "To be confirmed",
      status: unavailable ? "not checked" : "missing",
      flag: "none",
    }));
}

const priority = { price: 0, deadline: 1, can_wait: 2 };

export function unresolved(point: Point) {
  return !point.approved && point.status !== "confirmed";
}

// Quote only verified wording. Suggested choices are questions, never scope.
export function clarification(point: Point) {
  const { category, quote } = point;
  const fallback =
    checklist.find((item) => item.category === category)?.question ??
    "Could you share a design reference?";
  if (!quote || point.flag !== "none" || quote.length > 140) return fallback;
  const subject = "You mentioned “" + quote + "”. ";
  switch (category) {
    case "design":
      return subject + "Could you share an example of the style you want?";
    case "deadline":
      return subject + "What exact date should the site go live?";
    case "budget":
      return subject + "What spending limit should I use for the quote?";
    case "features":
      if (/\b(ordering|orders|checkout)\b/i.test(quote))
        return (
          subject +
          "Should customers send an order by message, pay on the site, or use another method?"
        );
      return (
        subject + "What should a visitor be able to do from start to finish?"
      );
    default:
      return subject + fallback;
  }
}

export function questionChoices(items: Point[]) {
  const choices: Record<string, string> = {};
  for (const p of items.filter(unresolved)) {
    if (p.flag !== "none") continue;
    const question = clarification(p);
    if (p.category === "budget")
      choices[question] =
        "Is there a fixed spending limit, a flexible range, or a budget still to be decided?";
    if (p.category === "responsibilities")
      choices[question] =
        "Who will supply materials and approve the work — you, a teammate, or someone else?";
    if (p.category === "features" && !p.quote)
      choices[question] =
        "Should visitors browse information, send an enquiry, place an order, or do something else?";
  }
  return choices;
}

export function readiness(points: readonly Point[]) {
  const pending = points.filter(unresolved);
  const price = pending.filter((p) => p.blocker === "price").length;
  const deadline = pending.filter((p) => p.blocker === "deadline").length;
  return { price, deadline, ready: price === 0 && deadline === 0 };
}

export function questions(points: readonly Point[]) {
  const result = new Set<string>();
  const pending = points.filter(unresolved);
  pending.sort(
    (a, b) =>
      priority[a.blocker ?? "can_wait"] - priority[b.blocker ?? "can_wait"],
  );
  for (const point of pending) {
    result.add(clarification(point));
    if (result.size === 5) break;
  }
  return [...result];
}
