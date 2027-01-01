import { findQuote } from "./source";

export const sample = `Hi there,

We're opening a small bakery and need a website with three pages: Home, Menu and Contact.

We'd love something clean and modern. I'll send the photos and menu. Could we get it live sometime next month?

Thanks!
Maya`;

export const groups = [
  {
    status: "Confirmed",
    points: [
      {
        category: "Pages",
        quote: "three pages: Home, Menu and Contact",
        reading: "Home, Menu and Contact",
      },
      {
        category: "Content",
        quote: "I'll send the photos and menu",
        reading: "Maya will supply the photos and menu.",
      },
    ],
  },
  {
    status: "Unclear",
    points: [
      {
        category: "Design",
        quote: "clean and modern",
        reading: "Which sites match the style you want?",
      },
      {
        category: "Deadline",
        quote: "sometime next month",
        reading: "What date should the site go live?",
      },
    ],
  },
  {
    status: "Missing",
    points: [
      {
        category: "Budget",
        quote: null,
        reading: "What budget range do you have in mind?",
      },
    ],
  },
] as const;

export function sampleParts() {
  const parts: { text: string; status?: string }[] = [];
  let cursor = 0;
  const marks = groups.flatMap(({ status, points }) =>
    points.flatMap(({ quote }) => {
      const match = findQuote(sample, quote);
      return match ? [{ ...match, status }] : [];
    }),
  );
  for (const { quote, status, start } of marks.sort(
    (a, b) => a.start - b.start,
  )) {
    if (start < cursor) continue;
    parts.push({ text: sample.slice(cursor, start) }, { text: quote, status });
    cursor = start + quote.length;
  }
  return [...parts, { text: sample.slice(cursor) }];
}
