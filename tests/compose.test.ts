import { test, expect } from "vitest";
import { compose } from "../lib/compose";
const questions = ["Which pages?", "When?", "What budget?"];
test("email keeps priority order and renumbers selected questions", () => {
  const message = compose(questions, "Email", ["When?"]);
  expect(message).toContain("1. Which pages?\n2. What budget?");
  expect(message).not.toContain("When?");
});
test("WhatsApp uses only selected questions and handles an empty selection", () => {
  expect(compose(questions, "WhatsApp", questions.slice(1))).toBe(
    "Hi! One quick question before I quote.\n\nWhich pages?",
  );
  for (const tone of ["Email", "WhatsApp"] as const)
    expect(compose(questions, tone, questions)).toBe("");
});
