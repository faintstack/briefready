import { test, expect, vi } from "vitest";
import { findQuote, vagueWords } from "../lib/source";
import { checkSource } from "../lib/brief";

test("curly quotes, case and extra spaces preserve the exact original range", () => {
  const original = "“Maya’s   MENU”";
  const message = "See " + original + " here";
  const match = findQuote(message, '"maya\'s menu"');
  expect(match).toEqual({
    start: 4,
    end: 4 + original.length,
    quote: original,
  });
});
test("the first repeated phrase wins even with a line break", () => {
  expect(findQuote("A HOME\n  page, home page", "home page")).toEqual({
    start: 2,
    end: 13,
    quote: "HOME\n  page",
  });
});
test("punctuation is literal and blank quotes do not match", () => {
  expect(findQuote("Pay $50.", "Pay $50.")).not.toBeNull();
  expect(findQuote("Pay $50!", "Pay $50.")).toBeNull();
  expect(findQuote("a message", "  ")).toBeNull();
});
test("vague words match whole words and phrases", () => {
  expect(vagueWords("Simpler modernist designs")).toEqual([]);
  expect(
    vagueWords("Modern, SIMPLE, asap, quickly, as soon  as possible"),
  ).toEqual(["modern", "simple", "ASAP", "quickly", "as soon as possible"]);
});

const point = {
  category: "pages",
  quote: "five pages",
  reading: "Five pages",
  vague: false,
  contradicts: false,
};
test("a fake quote fails after one retry and cannot become a fact", async () => {
  const retry = vi.fn(async () => point);
  expect(await checkSource("Two pages", point, retry)).toMatchObject({
    status: "unclear",
    flag: "check_original",
    reading: "TBC: check original",
    quote: null,
    approved: false,
  });
  expect(retry).toHaveBeenCalledTimes(1);
});
test("a corrected retry keeps the client's words", async () => {
  expect(
    await checkSource("Two pages", point, async () => ({
      ...point,
      quote: "two pages",
      reading: "Two pages",
    })),
  ).toMatchObject({ status: "confirmed", quote: "Two pages", flag: "none" });
});
test.each([{ vague: true }, { contradicts: true }, { quote: "simple" }])(
  "ambiguity stays unclear %o",
  async (override) => {
    const retry = vi.fn(async () => null);
    expect(
      (
        await checkSource(
          "five pages, simple",
          { ...point, ...override },
          retry,
        )
      ).status,
    ).toBe("unclear");
    expect(retry).not.toHaveBeenCalled();
  },
);
