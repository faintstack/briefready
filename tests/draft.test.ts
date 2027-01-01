import { expect, test } from "vitest";
import {
  checkedDraft,
  draftSchema,
  example,
  editPoint,
  outputs,
  sections,
} from "../lib/draft";
import { sample, sampleParts } from "../lib/sample";

test("editing keeps source evidence and requires approval for ambiguous deliverables", () => {
  const design = example.find((p) => p.category === "design")!;
  const changed = editPoint(design, "  Use a white background  ");
  expect(changed.quote).toBe(design.quote);
  expect(outputs([changed]).deliverables[0].text).toBe("To be confirmed");
  const approved = { ...changed, approved: true };
  expect(outputs([approved]).deliverables[0].text).toBe(
    "Use a white background",
  );
  expect(outputs([approved]).questions).toEqual([]);
  expect(editPoint(approved, "New style").approved).toBe(false);
});
test("removal clears the highlight, copied text, question and deliverable", () => {
  const items = example.filter((p) => p.category !== "design");
  expect(
    sampleParts(sample, sections(items)).filter((p) => p.status),
  ).toHaveLength(3);
  const result = outputs(items);
  expect(result.brief).not.toContain("Design");
  expect(result.deliverables.some((d) => d.category === "Design")).toBe(false);
  expect(result.questions).toHaveLength(5);
});
test("draft round trip preserves approvals and rejects incomplete data", () => {
  const draft = {
    message: sample,
    show: true,
    result: {
      sample: true,
      unavailable: false,
      vagueWords: [],
      points: [{ ...editPoint(example[2], "Blue"), approved: true }],
    },
  };
  expect(
    draftSchema.parse(JSON.parse(JSON.stringify(draft))).result?.points[0],
  ).toEqual(draft.result.points[0]);
  expect(draftSchema.safeParse({ message: sample, result: {} }).success).toBe(
    false,
  );
});
test("missing details never get a highlight or a confirmed deliverable", () => {
  const missing = { ...example[4], category: "features" };
  expect(outputs([missing]).deliverables[0].text).toBe("To be confirmed");
  expect(sampleParts(sample, sections([missing]))).toEqual([{ text: sample }]);
});

test("only the exact bakery sample uses saved points during an outage", () => {
  const fallback = { points: [], vagueWords: [], unavailable: true };
  const saved = checkedDraft(sample, fallback).result;
  expect(saved?.sample).toBe(true);
  expect(saved?.points).toEqual(example);
  expect(saved?.vagueWords).toContain("modern");
  const custom = checkedDraft(sample + " Extra page", fallback).result!;
  expect(custom.sample).toBe(false);
  expect(custom.points).toHaveLength(7);
  expect(custom.points.every((p) => p.status === "not checked")).toBe(true);
  expect(
    checkedDraft(sample, { ...fallback, unavailable: false }).result?.sample,
  ).toBe(false);
});
test("repeated edits retain the first reading and quote after draft restoration", () => {
  const point = example[0];
  const edited = editPoint(editPoint(point, "First edit"), "Second edit");
  const restored = draftSchema.parse({
    message: sample,
    show: true,
    result: {
      sample: true,
      points: [edited],
      vagueWords: [],
      unavailable: false,
    },
  });
  expect(restored.result?.points[0]).toMatchObject({
    originalReading: point.reading,
    quote: point.quote,
    reading: "Second edit",
  });
});
