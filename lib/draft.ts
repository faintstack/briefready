import { z } from "zod";
import { questions, type Point } from "./brief";
import { groups, sample } from "./sample";
import { vagueWords } from "./source";
import checklist from "../data/checklist.json";

export const draftKey = "briefready.draft.v1";
export const pointSchema = z.object({
  category: z.string(),
  quote: z.string().nullable(),
  reading: z.string(),
  status: z.enum(["confirmed", "unclear", "missing"]),
  flag: z.enum(["none", "check_original"]),
  blocker: z.enum(["price", "deadline", "can_wait"]).nullable(),
  why: z.string(),
  approved: z.boolean(),
  replySource: z.string().max(4000).optional(),
  edited: z.boolean().optional(),
  originalReading: z.string().optional(),
});
export type Item = Point & {
  replySource?: string;
  edited?: boolean;
  originalReading?: string;
};
export const draftSchema = z.object({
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
    })
    .nullable(),
});
export type Draft = z.infer<typeof draftSchema>;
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
export const example: Item[] = groups.flatMap((group) =>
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
export function editPoint(item: Item, reading: string): Item {
  return {
    ...item,
    originalReading: item.edited ? item.originalReading : item.reading,
    reading: reading.trim(),
    edited: true,
    approved: false,
  };
}
export function title(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}
export function sections(items: Item[]) {
  return groups.map(({ status }) => ({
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
      resolved: p.approved || p.status === "confirmed",
      text:
        p.approved || p.status === "confirmed" ? p.reading : "To be confirmed",
    }));
  const brief = sections(items)
    .filter((g) => g.points.length)
    .map((g) =>
      [
        g.status,
        ...g.points.map(
          (p) =>
            title(p.category) +
            (p.approved ? " (approved by you)" : p.edited ? " (edited)" : "") +
            ": " +
            p.reading,
        ),
      ].join("\n"),
    )
    .join("\n\n");
  return { brief, deliverables, questions: questions(items) };
}
