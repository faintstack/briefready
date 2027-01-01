import { test, expect } from "vitest";
import { compose } from "../lib/compose";
const questions = ["Which pages?", "When?", "What budget?"];
test("edits preserve the original question selection and never add a dropped question", () => {
  const text = compose(questions, "WhatsApp", ["When?"], {
    "Which pages?": "Home and About, or other pages?",
    "When?": "Please confirm Monday.",
  });
  expect(text).toContain("Home and About");
  expect(text).not.toContain("Monday");
});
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
