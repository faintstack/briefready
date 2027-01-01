import type { Analysis } from "./analyse";
import type { Review } from "./reply";
import { findQuote } from "./source";

type ExpectedPoint = {
  category: string;
  status: string;
  quote: string;
  kind?: string;
};
type ExpectedCase = {
  id: number;
  title: string;
  message: string;
  reply?: string;
  expected: {
    points: ExpectedPoint[];
    missing: string[];
    highlightOccurrence?: number;
    review?: { proposals: ExpectedPoint[]; unanswered: string[] };
  };
};
export type Run = {
  quotaStops?: { call: number; reason: string }[];
  started: string;
  model: string;
  calls: number;
  stop: string;
  results: {
    id: number;
    analysis?: Analysis;
    review?: Review;
    error?: string;
  }[];
};

export function score(cases: ExpectedCase[], run: Run) {
  let correctGaps = 0,
    expectedGaps = 0,
    predictedGaps = 0;
  let confirmed = 0,
    falseConfirmed = 0,
    sourced = 0,
    extracted = 0;
  const rows = cases.map(({ id, title, message, reply, expected }) => {
    const result = run.results.find((r) => r.id === id);
    const problems: string[] = [];
    const analysis = result?.analysis;
    const review = result?.review;
    if (
      !analysis ||
      analysis.unavailable ||
      result?.error ||
      (expected.review && (!review || review.unavailable))
    ) {
      return {
        id,
        title,
        status: result ? "Unavailable" : "Not run",
        problems: [result?.error || run.stop || "No complete response"],
      };
    }
    const gaps = analysis.points
      .filter((p) => p.status === "missing")
      .map((p) => p.category);
    expectedGaps += expected.missing.length;
    predictedGaps += gaps.length;
    correctGaps += expected.missing.filter((c) => gaps.includes(c)).length;
    function compareSet(label: string, wanted: string[], actual: string[]) {
      for (const c of wanted)
        if (!actual.includes(c)) problems.push(`${label}: missed ${c}`);
      for (const c of actual)
        if (!wanted.includes(c)) problems.push(`${label}: unexpected ${c}`);
    }
    compareSet("Gap", expected.missing, gaps);

    function check(
      source: string,
      wanted: ExpectedPoint[],
      points: (Omit<ExpectedPoint, "quote"> & { quote: string | null })[],
    ) {
      const remaining = [...wanted];
      for (const p of points) {
        extracted++;
        const match = findQuote(source, p.quote);
        if (match) sourced++;
        else problems.push(`Unverified source for ${p.category}`);
        // A longer verbatim excerpt can include a full reviewed phrase.
        const supports = (w: ExpectedPoint) =>
          w.category === p.category &&
          !!match &&
          !!findQuote(match.quote, w.quote);
        const safe =
          remaining.some((w) => supports(w) && w.status === "confirmed") &&
          !wanted.some((w) => supports(w) && w.status === "unclear");
        if (p.status === "confirmed") {
          confirmed++;
          if (!safe) {
            falseConfirmed++;
            problems.push(
              `Unsupported confirmation: ${p.category} “${p.quote}”`,
            );
          }
        }
        const index = remaining.findIndex(
          (w) => supports(w) && w.status === p.status && w.kind === p.kind,
        );
        if (index < 0)
          problems.push(
            `Received ${p.kind ?? ""} ${p.status} ${p.category}: “${p.quote ?? "no quote"}”`,
          );
        else remaining.splice(index, 1);
      }
      for (const p of remaining)
        problems.push(
          `Expected ${p.kind ?? ""} ${p.status} ${p.category}: “${p.quote}”`,
        );
    }
    check(
      message,
      expected.points,
      analysis.points.filter((p) => p.status !== "missing"),
    );
    if (expected.highlightOccurrence === 1) {
      const quote = expected.points[0].quote;
      const actual = analysis.points.find(
        (p) => p.category === expected.points[0].category,
      );
      const hit = findQuote(message, actual?.quote ?? null);
      const first = findQuote(message, quote);
      if (!hit || !first || hit.start > first.start || hit.end < first.end)
        problems.push("First occurrence not matched");
    }
    if (expected.review && review && reply) {
      check(
        reply,
        expected.review.proposals,
        review.proposals.map(({ kind, point }) => ({ ...point, kind })),
      );
      compareSet("Unanswered", expected.review.unanswered, review.unanswered);
    }
    return { id, title, status: problems.length ? "Fail" : "Pass", problems };
  });
  return {
    started: run.started,
    quotaStops: run.quotaStops ?? [],
    model: run.model,
    calls: run.calls,
    metrics: [
      {
        name: "Gap recall",
        count: correctGaps,
        total: expectedGaps,
        target: 80,
      },
      {
        name: "Gap precision",
        count: correctGaps,
        total: predictedGaps,
        target: 80,
      },
      {
        name: "False confirmation rate",
        count: falseConfirmed,
        total: confirmed,
        target: 0,
      },
      { name: "Source matching", count: sourced, total: extracted, target: 95 },
    ],
    rows,
  };
}
