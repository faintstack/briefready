import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import Home from "../app/page";
import { sample, sampleParts } from "../lib/sample";

test("the home page renders the BriefReady heading", () => {
  const html = renderToStaticMarkup(createElement(Home));
  expect(html).toMatch(/<h1[^>]*>BriefReady<\/h1>/);
});

test("the preview preserves the message and never highlights missing details", () => {
  const parts = sampleParts();
  expect(parts.map((part) => part.text).join("")).toBe(sample);
  expect(
    parts.filter((part) => part.status).map((part) => part.status),
  ).toEqual(["Confirmed", "Unclear", "Confirmed", "Unclear"]);
});

test("the sample has a bounded paste box and all three brief labels", () => {
  const html = renderToStaticMarkup(createElement(Home));
  expect(html).toMatch(/<textarea[^>]*maxLength="4000"/i);
  for (const status of ["Confirmed", "Unclear", "Missing"])
    expect(html).toContain(">" + status + "</span>");
});
