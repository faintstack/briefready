import { z } from "zod";
import { findGaps, questions } from "./brief";
import { groups, sample } from "./sample";
import { findQuote, negated, vagueWords } from "./source";
import checklist from "../data/checklist.json";

export const draftKey = "briefready.draft.v1";
export const pointSchema = z.object({
  category: z.string().max(80),
  quote: z.string().max(4000).nullable(),
  reading: z.string().max(4000),
  status: z.enum(["confirmed", "unclear", "missing", "not checked"]),
  wasConfirmed: z.boolean().optional(),
  flag: z.enum(["none", "check_original"]),
  blocker: z.enum(["price", "deadline", "can_wait"]).nullable(),
  why: z.string().max(4000),
  approved: z.boolean(),
  replySource: z.string().max(4000).optional(),
  edited: z.boolean().optional(),
  originalReading: z.string().max(4000).optional(),
});
export type Item = z.infer<typeof pointSchema>;
export const draftSchema = z
  .object({
    message: z.string().max(4000),
    show: z.boolean(),
    result: z
      .object({
        points: z.array(pointSchema),
        originalPoints: z.array(pointSchema).optional(),
        vagueWords: z.array(z.string()),
        unavailable: z.boolean(),
        sample: z.boolean(),
        tone: z.enum(["Email", "WhatsApp"]).optional(),
        excluded: z.array(z.string()).optional(),
        edits: z.record(z.string(), z.string()).optional(),
        issue: z.string().optional(),
      })
      .nullable(),
  })
  .transform((draft) => {
    // Older tab drafts may predate the source checks or edit approval.
    const result = draft.result;
    if (result) {
      result.points.push(
        ...findGaps(result.points, result.unavailable && !result.sample),
      );
      for (const item of [...result.points, ...(result.originalPoints ?? [])]) {
        if (result.unavailable && !result.sample && item.status === "missing") {
          item.status = "not checked";
          if (!item.edited) item.reading = "Not checked";
        }
        if (item.status === "confirmed" || item.wasConfirmed) {
          const source = item.replySource ?? draft.message;
          const match = findQuote(source, item.quote);
          if (!match || negated(source, match)) {
            item.status = "unclear";
            item.wasConfirmed = false;
            if (!match) {
              item.quote = null;
              item.flag = "check_original";
            }
          } else if (item.edited && !item.approved) {
            item.wasConfirmed = true;
            item.status = "unclear";
          }
        }
      }
    }
    return draft;
  });
export type Draft = z.infer<typeof draftSchema>;
export function restoreDraft() {
  const raw = sessionStorage.getItem(draftKey);
  return raw ? draftSchema.parse(JSON.parse(raw)) : null;
}
export function savedSample(unavailable = false): Draft {
  return {
    message: sample,
    show: true,
    result: {
      sample: true,
      points: example,
      vagueWords: vagueWords(sample),
      unavailable,
    },
  };
}

export function checkedDraft(
  message: string,
  data: { points: Item[]; vagueWords: string[]; unavailable: boolean },
): Draft {
  const checked = draftSchema.parse({
    message,
    show: true,
    result: { ...data, sample: false },
  });
  return message === sample && checked.result?.unavailable
    ? savedSample(true)
    : checked;
}
const samplePoints: Item[] = groups.flatMap((group) =>
  group.points.map((p) => {
    const category = p.category.toLowerCase();
    const entry = checklist.find((c) => c.category === category);
    return pointSchema.parse({
      ...p,
      category,
      status: group.status.toLowerCase(),
      approved: false,
      flag: "none",
      why: entry?.why ?? "",
      blocker: entry?.blocker ?? null,
    });
  }),
);
export const example: Item[] = [...samplePoints, ...findGaps(samplePoints)];

export function removePoint(items: Item[], item: Item, unavailable = false) {
  const rest = items.filter((p) => p !== item);
  const missing = findGaps(rest, unavailable).find(
    (p) => p.category === item.category,
  );
  return missing ? [...rest, missing] : rest;
}

export function editPoint(item: Item, reading: string): Item {
  return {
    ...item,
    wasConfirmed: item.wasConfirmed ?? item.status === "confirmed",
    status: item.status === "confirmed" ? "unclear" : item.status,
    originalReading: item.edited ? item.originalReading : item.reading,
    reading: reading.trim(),
    edited: true,
    approved: false,
  };
}
export function toggleApproval(item: Item): Item {
  const approved = !item.approved;
  return {
    ...item,
    approved,
    status: item.wasConfirmed
      ? approved
        ? "confirmed"
        : "unclear"
      : item.status,
  };
}
export function wording(item: Item) {
  return item.status === "confirmed" && item.quote ? item.quote : item.reading;
}
function copyPoint(item: Item) {
  const lines = [title(item.category)];
  if (item.quote) lines.push("Client quote: " + item.quote);
  if (item.edited) lines.push("Your edit: " + item.reading);
  else if (!item.quote) lines.push(item.reading);
  else lines.push("Interpretation: " + item.reading);
  if (item.approved) lines.push("Approved for estimate by you");
  return lines.join("\n");
}
export function title(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}
export function sections(items: Item[]) {
  const labels = ["Confirmed", "Unclear", "Missing"];
  if (items.some((p) => p.status === "not checked")) {
    if (!items.some((p) => p.status === "missing")) labels.pop();
    labels.push("Not checked");
  }
  return labels.map((status) => ({
    status,
    points: items.filter((p) => p.status === status.toLowerCase()),
  }));
}
export function outputs(items: Item[]) {
  const deliverables = items
    .filter((p) =>
      ["pages", "features", "content", "design"].includes(p.category),
    )
    .map((p) => ({
      category: title(p.category),
      estimateOnly: p.approved && p.status !== "confirmed",
      resolved: p.approved || p.status === "confirmed",
      text:
        p.approved || p.status === "confirmed" ? wording(p) : "To be confirmed",
    }));
  const brief = sections(items)
    .filter((g) => g.points.length)
    .map((g) => [g.status, ...g.points.map(copyPoint)].join("\n"))
    .join("\n\n");
  return { brief, deliverables, questions: questions(items) };
}
