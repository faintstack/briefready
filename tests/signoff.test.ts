import { expect, test } from "vitest";
import { example, editPoint } from "../lib/draft";
import { sample } from "../lib/sample";
import { signoff } from "../lib/signoff";

test("sign-off uses source wording and keeps freelancer approvals out of scope", () => {
  const result = signoff(sample, [
    editPoint(example[0], "Fifty pages"),
    { ...example[2], approved: true },
    example[4],
  ]);
  expect(result.scope).toEqual(["three pages: Home, Menu and Contact"]);
  expect(result.pending).toEqual(["Design", "Budget"]);
  expect(result.criteria).toEqual([]);
});
test("acceptance criteria require a confirmed source match", () => {
  const point = {
    ...example[0],
    category: "definition of done",
    quote: "passes review",
  };
  expect(signoff("Passes review", [point]).criteria).toEqual(["Passes review"]);
  expect(signoff("No criteria", [point]).criteria).toEqual([]);
  expect(
    signoff("passes review", [{ ...point, status: "unclear", approved: true }])
      .criteria,
  ).toEqual([]);
});
