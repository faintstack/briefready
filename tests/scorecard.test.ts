import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import Scorecard from "../app/eval/page";
import results from "../data/results.json";

test("scorecard renders the saved date, case statuses and counts", () => {
  const html = renderToStaticMarkup(createElement(Scorecard));
  expect(html).toContain(results.started);
  for (const row of results.rows) {
    expect(html).toContain(`data-status="${row.status}"`);
    expect(html).toContain(`${row.id}. `);
  }
  for (const m of results.metrics)
    expect(html).toContain(`${m.count} of ${m.total}`);
  expect(html.includes("Partial run")).toBe(
    results.rows.some((row) => ["Unavailable", "Not run"].includes(row.status)),
  );
});
