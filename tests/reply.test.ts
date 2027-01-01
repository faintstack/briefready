import { beforeEach, expect, test, vi } from "vitest";
import { POST } from "../app/api/reply/route";
import { example, draftSchema, savedSample } from "../lib/draft";
import { sample } from "../lib/sample";
import { applyReply, type Review } from "../lib/reply";
import { signoff } from "../lib/signoff";

const create = vi.hoisted(() => vi.fn());
vi.mock("@google/genai", () => ({
  GoogleGenAI: class {
    interactions = { create };
  },
}));
beforeEach(() => {
  vi.stubEnv("GEMINI_API_KEY", "test");
  vi.stubEnv("GEMINI_MODEL", "test");
  create.mockReset();
});
function respond(...points: unknown[]) {
  create.mockResolvedValueOnce({ output_text: JSON.stringify({ points }) });
}
const change = {
  category: "pages",
  quote: "four pages",
  reading: "Four pages",
  target: 0,
  relation: "changed",
  vague: false,
  contradicts: false,
};
test("two new features fill a single gap and can be approved together or separately", async () => {
  const text = "Add search and a wishlist.";
  respond(
    ...["search", "wishlist"].map((quote) => ({
      ...change,
      quote,
      reading: quote,
      category: "features",
      target: null,
      relation: "new",
    })),
  );
  const review: Review = await (await post(text, "both")).json();
  for (const selected of [review.proposals, review.proposals.slice(1)]) {
    const next = applyReply(example, text, selected);
    expect(
      next.filter((p) => p.category === "features").map((p) => p.quote),
    ).toEqual(selected.map((p) => p.point.quote));
  }
});
test("rejects an oversized previous brief before calling AI", async () => {
  const res = await POST(
    new Request("http://localhost/api/reply", {
      method: "POST",
      body: JSON.stringify({
        reply: "Add search",
        points: Array(101).fill(example[0]),
      }),
    }),
  );
  expect(res.status).toBe(400);
  expect(create).not.toHaveBeenCalled();
});
function post(reply: string, ip: string) {
  return POST(
    new Request("http://localhost/api/reply", {
      method: "POST",
      headers: { "x-forwarded-for": ip },
      body: JSON.stringify({ points: example, reply }),
    }),
  );
}
test("compares all four groups and applies only selected changes without mutating the original", async () => {
  const reply = "Four pages. Add search. No photos. Budget is $300.";
  respond(
    change,
    {
      ...change,
      category: "features",
      quote: "Add search",
      target: null,
      relation: "new",
      reading: "Search",
    },
    {
      ...change,
      category: "content",
      quote: "No photos",
      reading: "No photos",
      target: 1,
      relation: "conflicting",
    },
    {
      ...change,
      category: "budget",
      target: 4,
      quote: "$300",
      reading: "$300",
    },
  );
  const result: Review = await (await post(reply, "groups")).json();
  expect(result.proposals.map((p) => p.kind)).toEqual([
    "changed",
    "new",
    "conflicting",
    "new",
  ]);
  expect(result.unanswered).toEqual([
    "design",
    "deadline",
    "responsibilities",
    "definition of done",
  ]);
  expect(result.proposals[2].point.status).toBe("unclear");
  expect(applyReply(example, reply, [])).toEqual(example);
  const selected = applyReply(example, reply, result.proposals.slice(0, 2));
  expect(selected[0].quote).toBe("Four pages");
  expect(selected[1]).toEqual(example[1]);
  expect(selected.find((p) => p.quote === "Add search")?.category).toBe(
    "features",
  );
  expect(example[0].quote).toContain("three pages");
  const draft = savedSample();
  const saved = draftSchema.parse({
    ...draft,
    result: { ...draft.result, points: selected, originalPoints: example },
  });
  expect(saved.result?.originalPoints).toEqual(example);
  expect(signoff(sample, saved.result!.points).scope).toContain("Four pages");
});
test("a quote only present in the original fails the shared retry and cannot be applied", async () => {
  const fake = { ...change, quote: example[0].quote };
  respond(fake, fake);
  respond(fake, fake);
  const result: Review = await (await post("Actually five.", "bad")).json();
  expect(create).toHaveBeenCalledTimes(2);
  expect(result.proposals[0].point.flag).toBe("check_original");
  expect(applyReply(example, "Actually five.", result.proposals)).toEqual(
    example,
  );
});
test("repetitions are ignored and vague replies leave questions open", async () => {
  respond(
    { ...change, relation: "unchanged", quote: example[0].quote },
    { ...change, category: "deadline", quote: "ASAP", target: 3 },
  );
  const result: Review = await (
    await post(example[0].quote + " ASAP", "same")
  ).json();
  expect(result.proposals).toHaveLength(1);
  expect(result.proposals[0].point.status).toBe("unclear");
  expect(result.unanswered).toContain("deadline");
});
test("invalid replies never call Gemini and outages leave the brief untouched", async () => {
  for (const text of ["  ", "x".repeat(4001)])
    expect((await post(text, "invalid")).status).toBe(400);
  expect(create).not.toHaveBeenCalled();
  create.mockRejectedValueOnce(new Error("offline"));
  expect(await (await post("hello", "offline")).json()).toMatchObject({
    proposals: [],
    unavailable: true,
    unanswered: [
      "design",
      "deadline",
      "budget",
      "features",
      "responsibilities",
      "definition of done",
    ],
  });
});
test("reply checks are rate limited", async () => {
  create.mockResolvedValue({ output_text: '{"points":[]}' });
  for (let i = 0; i < 5; i++)
    expect((await post("hello", "limit")).status).toBe(200);
  expect((await post("hello", "limit")).status).toBe(429);
});
test("additional requirements never replace another point just because the category matches", async () => {
  respond({ ...change, quote: "another page", relation: "new" });
  const review: Review = await (
    await post("Please add another page", "addition")
  ).json();
  expect(review.proposals[0].target).toBeNull();
  const next = applyReply(example, "Please add another page", review.proposals);
  expect(next[0]).toEqual(example[0]);
  expect(next).toHaveLength(example.length + 1);
});
test("a corrected quote is drawn from the reply and retains the original ambiguity", async () => {
  respond({ ...change, quote: "4 pages", vague: true });
  respond(change);
  const review: Review = await (await post("Four pages", "repair")).json();
  expect(create).toHaveBeenCalledTimes(2);
  expect(review.proposals[0].point).toMatchObject({
    quote: "Four pages",
    status: "unclear",
    flag: "none",
  });
});
