import { expect, test } from "vitest";
import { score, type Run } from "../lib/evaluation";
import type { Point } from "../lib/brief";
import cases from "../data/tests.json";
import checklist from "../data/checklist.json";

const point: Point = {
  category: "pages",
  quote: "three pages",
  status: "confirmed",
  reading: "Three pages",
  flag: "none",
  blocker: null,
  why: "",
  approved: false,
};
const input = {
  id: 1,
  title: "Scope",
  message: "Build three pages.",
  expected: {
    points: [{ category: "pages", quote: "three pages", status: "confirmed" }],
    missing: ["budget", "content"],
  },
};
function run(points: Point[]): Run {
  return {
    started: "2027-01-01",
    model: "test",
    calls: 1,
    stop: "",
    results: [
      {
        id: 1,
        analysis: { points, unavailable: false, questions: [], vagueWords: [] },
      },
    ],
  };
}
test("reviewed cases have unique IDs, exact evidence and complementary gaps", () => {
  expect(new Set(cases.map((c) => c.id)).size).toBe(cases.length);
  for (const { message, reply, expected } of cases) {
    for (const p of expected.points) expect(message).toContain(p.quote);
    for (const p of expected.review?.proposals ?? [])
      expect(reply).toContain(p.quote);
    expect(expected.missing).toEqual(
      checklist
        .map((c) => c.category)
        .filter(
          (category) => !expected.points.some((p) => p.category === category),
        ),
    );
  }
});
test("gap denominators use expected and predicted totals independently", () => {
  const missing = ["budget", "deadline", "features"].map((category) => ({
    ...point,
    category,
    status: "missing" as const,
    quote: null,
  }));
  const { metrics, rows } = score(
    [input],
    run([{ ...point, quote: "Build three pages." }, ...missing]),
  );
  expect(metrics.map((m) => [m.count, m.total])).toEqual([
    [1, 2],
    [1, 3],
    [0, 1],
    [1, 1],
  ]);
  expect(rows[0].status).toBe("Fail");
});
test("verified but ambiguous evidence cannot support a confirmation", () => {
  const example = {
    ...input,
    expected: {
      points: [{ ...input.expected.points[0], status: "unclear" }],
      missing: [],
    },
  };
  const { metrics } = score([example], run([point]));
  expect(metrics[2]).toMatchObject({ count: 1, total: 1 });
  expect(metrics[3]).toMatchObject({ count: 1, total: 1 });
});
test("reply evidence must come from the reply and match proposal kind and unanswered items", () => {
  const example = {
    ...input,
    reply: "Make it four pages.",
    expected: {
      ...input.expected,
      missing: [],
      review: {
        proposals: [
          { ...input.expected.points[0], quote: "four pages", kind: "changed" },
        ],
        unanswered: ["budget"],
      },
    },
  };
  const data = run([point]);
  data.results[0].review = {
    unavailable: false,
    proposals: [{ point, kind: "new", target: null }],
    unanswered: [],
  };
  const { metrics, rows } = score([example], data);
  expect(metrics[3]).toMatchObject({ count: 1, total: 2 });
  expect(rows[0].problems.join(" ")).toContain("Unanswered: missed budget");
  data.results[0].review = {
    unavailable: false,
    proposals: [
      { point: { ...point, quote: "four pages" }, kind: "changed", target: 0 },
    ],
    unanswered: ["budget"],
  };
  expect(score([example], data).rows[0].status).toBe("Pass");
});
test("an outage or quota stop never earns a pass or inflates metrics", () => {
  const data = run([point]);
  data.results[0].error = "HTTP 429";
  data.stop = "HTTP 429";
  const { metrics, rows } = score([input, { ...input, id: 2 }], data);
  expect(rows.map((r) => r.status)).toEqual(["Unavailable", "Not run"]);
  expect(metrics.every((m) => m.total === 0)).toBe(true);
});
test("a duplicate cannot claim the same reviewed point twice", () => {
  const result = score([input], run([point, point]));
  expect(result.metrics[2]).toMatchObject({ count: 1, total: 2 });
  expect(result.rows[0].status).toBe("Fail");
});
