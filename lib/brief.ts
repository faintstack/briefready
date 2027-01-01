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
    const item = checklist.find((entry) => entry.category === point.category);
    result.add(
      item?.question ?? "Could you clarify the " + point.category + "?",
    );
    if (result.size === 5) break;
  }
  return [...result];
}
