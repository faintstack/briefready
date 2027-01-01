import { expect, test } from "vitest";
import { questions, readiness, findGaps } from "../lib/brief";
import { removePoint } from "../lib/draft";
test("the sample covers every checklist item and removing a deadline keeps it open", () => {
  expect(findGaps(example)).toEqual([]);
  const after = removePoint(example, example[3]);
  expect(after.find((p) => p.category === "deadline")).toMatchObject({
    status: "missing",
    quote: null,
    blocker: "deadline",
  });
  expect(readiness(after)).toEqual(readiness(example));
});
test("questions use evidence, suggestions never become scope", () => {
  const item = {
    ...example[2],
    category: "features",
    quote: "online ordering",
  };
  expect(questions([item])[0]).toContain("online ordering");
  expect(questions([item])[0]).toContain("pay on the site");
  expect(questions([{ ...item, flag: "check_original" }])[0]).not.toContain(
    "online ordering",
  );
  expect(item.status).toBe("unclear");
});
import { example, editPoint, draftSchema, savedSample } from "../lib/draft";

test("counts missing and unclear blockers but skips confirmed and approved points", () => {
  expect(readiness(example)).toEqual({ ready: false, price: 2, deadline: 2 });
  const approved = example.map((p) => ({
    ...p,
    approved: p.status !== "confirmed",
  }));
  expect(readiness(approved).ready).toBe(true);
  const deadline = approved.find((p) => p.category === "deadline")!;
  expect(readiness([editPoint(deadline, "Friday")])).toEqual({
    ready: false,
    price: 0,
    deadline: 1,
  });
});
test("deferring blockers preserves questions without preventing a quote", () => {
  const deferred = example.map((p) => ({ ...p, blocker: "can_wait" as const }));
  expect(readiness(deferred).ready).toBe(true);
  expect(questions(deferred)).toHaveLength(5);
  expect(readiness([{ ...deferred[2], blocker: null }]).ready).toBe(true);
});
test("retagging changes priority and survives draft restoration", () => {
  const draft = savedSample();
  const result = draft.result!;
  const points = result.points.map((p) => ({
    ...p,
    blocker: p.category === "deadline" ? "price" : "can_wait",
  }));
  const restored = draftSchema.parse({
    ...draft,
    result: { ...result, points },
  }).result!.points;
  expect(questions(restored)[0]).toContain("sometime next month");
  expect(readiness(restored)).toEqual({ ready: false, price: 1, deadline: 0 });
  expect(
    readiness(restored.filter((p) => p.category !== "deadline")).ready,
  ).toBe(true);
});
