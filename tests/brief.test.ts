import { test, expect } from "vitest";
import { findGaps, questions } from "../lib/brief";
import checklist from "../data/checklist.json";

const gaps = findGaps([]);
test("all seven gaps have defaults and no invented quote", () => {
  expect(gaps.map((p) => p.category)).toEqual([
    "pages",
    "features",
    "content",
    "deadline",
    "responsibilities",
    "definition of done",
    "budget",
  ]);
  for (const gap of gaps) {
    expect(gap).toMatchObject({
      status: "missing",
      quote: null,
      reading: "To be confirmed",
      approved: false,
    });
    expect(gap.why).toBeTruthy();
    expect(gap.blocker).toBeTruthy();
  }
});
test("neither confirmed nor unclear categories are duplicated as missing", () => {
  const missing = findGaps([
    { ...gaps[0], status: "confirmed" },
    { ...gaps[1], status: "unclear" },
  ]);
  expect(missing).toEqual(gaps.slice(2));
});
test("price comes before deadline then can wait, with at most five questions", () => {
  expect(questions(gaps)).toEqual(
    [0, 1, 6, 2, 3].map((i) => checklist[i].question),
  );
  expect(questions([gaps[5], gaps[3], gaps[6]])).toEqual(
    [6, 3, 5].map((i) => checklist[i].question),
  );
});
test("no padding, duplicates or questions for resolved points", () => {
  const resolved = [
    { ...gaps[0], approved: true },
    { ...gaps[1], status: "confirmed" as const },
  ];
  expect(questions(resolved)).toEqual([]);
  expect(questions([...resolved, gaps[3], gaps[3]])).toEqual([
    checklist[3].question,
  ]);
});
