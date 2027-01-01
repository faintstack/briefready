import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { test, expect } from "vitest";
import Brief from "../components/Brief";
import { checkSource, findGaps } from "../lib/brief";
import {
  example,
  editPoint,
  toggleApproval,
  outputs,
  type Item,
  draftSchema,
  savedSample,
} from "../lib/draft";
import { findQuote } from "../lib/source";

function render(items: Item[]) {
  return renderToStaticMarkup(
    createElement(Brief, {
      items,
      tab: "Brief",
      setTab: () => {},
      saved: false,
      message: "",
      update: () => {},
      onCompose: () => {},
    }),
  );
}
test("confirmed brief and deliverable use exact client text and label the interpretation", () => {
  const item = {
    ...example[0],
    quote: "THREE   pages",
    reading: "A three-page site",
  };
  const html = render([item]);
  expect(html.match(/THREE   pages/g)).toHaveLength(2);
  expect(html).toContain("Interpretation: A three-page site");
  expect(outputs([item]).deliverables[0].text).toBe(item.quote);
});
test.each([
  "No search.",
  "I do not need search.",
  "Don't add search.",
  "We can launch without search.",
  "Search is NOT required.",
  "We don\u2019t want search.",
])(
  "negation anywhere in the sentence prevents confirmation: %s",
  async (message) => {
    const result = await checkSource(
      message,
      {
        category: "features",
        quote: "search",
        reading: "Search",
        vague: false,
        contradicts: false,
      },
      async () => null,
    );
    expect(result.status).toBe("unclear");
    expect(toggleApproval(editPoint(result, "Search")).status).toBe("unclear");
  },
);
test("negation in another sentence does not change a verified quote", async () => {
  expect(
    (
      await checkSource(
        "No blog. Include search.",
        {
          category: "features",
          quote: "search",
          reading: "Search",
          vague: false,
          contradicts: false,
        },
        async () => null,
      )
    ).status,
  ).toBe("confirmed");
});
test("editing a confirmation requires fresh approval and never replaces its source", () => {
  const edited = editPoint(example[0], "A new page");
  expect(edited.status).toBe("unclear");
  expect(render([edited])).toContain("Your edit: A new page");
  expect(outputs([edited]).deliverables[0].resolved).toBe(false);
  const approved = toggleApproval(edited);
  expect(approved.status).toBe("confirmed");
  expect(outputs([approved]).deliverables[0].text).toBe(example[0].quote);
  expect(toggleApproval(approved).status).toBe("unclear");
  expect(editPoint(approved, "Newer edit").status).toBe("unclear");
});
test("unavailable analysis shows unchecked checklist items in the UI and clipboard", () => {
  const items = findGaps([], true);
  expect(render(items)).toContain(">Not checked</span>");
  expect(render(items)).not.toContain(">Missing</span>");
  expect(outputs(items).brief).not.toContain("Missing");
  expect(outputs(items).questions).toHaveLength(5);
});
test("only whole words match including Unicode and numeric boundaries", () => {
  expect(findQuote("homepage", "page")).toBeNull();
  expect(findQuote("pages", "page")).toBeNull();
  expect(findQuote("caf\u00e9", "caf")).toBeNull();
  expect(findQuote("$500", "$50")).toBeNull();
  expect(findQuote("homepage, PAGE.", "page")?.quote).toBe("PAGE");
});
test("copied confirmed and unclear points preserve exact quotes alongside edits", () => {
  const copied = outputs([example[0], editPoint(example[2], "Blue")]).brief;
  expect(copied).toContain("Client quote: " + example[0].quote);
  expect(copied).toContain("Client quote: " + example[2].quote);
  expect(copied).toContain("Your edit: Blue");
});
test("older drafts cannot restore stale confirmations", () => {
  const draft = savedSample();
  const result = draft.result!;
  const restored = draftSchema.parse({
    ...draft,
    result: {
      ...result,
      points: [
        { ...example[0], edited: true },
        { ...example[0], quote: "page" },
      ],
    },
  });
  expect(restored.result?.points.slice(0, 2).map((p) => p.status)).toEqual([
    "unclear",
    "unclear",
  ]);
});
