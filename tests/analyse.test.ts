import { expect, test, vi, beforeEach } from "vitest";
import { POST } from "../app/api/analyse/route";
import { analyse } from "../lib/analyse";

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

const point = {
  category: "pages",
  quote: "three pages",
  reading: "Three pages",
  vague: false,
  contradicts: false,
};
test("quota errors explain the fallback without exposing provider details", async () => {
  create.mockRejectedValueOnce({
    status: 429,
    message: "private provider error",
  });
  const result = await analyse("modern website");
  expect(result.issue).toContain("request limit");
  expect(JSON.stringify(result)).not.toContain("private provider");
  expect(result.points.every((p) => p.status === "not checked")).toBe(true);
});
function respond(...points: unknown[]) {
  create.mockResolvedValueOnce({ output_text: JSON.stringify({ points }) });
}
test("one repair call for multiple failures, then mark unsupported quotes", async () => {
  respond(
    { ...point, quote: "3 pages" },
    { ...point, category: "budget", quote: "$100" },
  );
  respond(point, { ...point, category: "budget", quote: null });
  const result = await analyse("Three pages");
  expect(create).toHaveBeenCalledTimes(2);
  expect(result.points[0]).toMatchObject({
    status: "confirmed",
    quote: "Three pages",
  });
  expect(result.points[1]).toMatchObject({
    status: "unclear",
    flag: "check_original",
    reading: "TBC: check original",
  });
});
test("invalid output and outages preserve local questions and vague words", async () => {
  respond({ ...point, vague: "no" });
  create.mockRejectedValueOnce(new Error("offline"));
  for (let i = 0; i < 2; i++) {
    const result = await analyse("modern");
    expect(result.unavailable).toBe(true);
    expect(result.vagueWords).toEqual(["modern"]);
    expect(result.questions).toHaveLength(5);
    expect(result.points).toHaveLength(7);
    expect(
      result.points.every(
        (p) => p.status === "not checked" && p.reading === "Not checked",
      ),
    ).toBe(true);
  }
});
function post(message: string, ip = "a") {
  return POST(
    new Request("http://localhost/api/analyse", {
      method: "POST",
      headers: { "x-forwarded-for": ip },
      body: JSON.stringify({ message }),
    }),
  );
}
test("rejects invalid input before calling Gemini", async () => {
  for (const message of ["   ", "x".repeat(4001)])
    expect((await post(message)).status).toBe(400);
  expect(create).not.toHaveBeenCalled();
});
test("limits each IP to five requests in a rolling minute", async () => {
  vi.useFakeTimers();
  try {
    create.mockResolvedValue({ output_text: '{"points":[]}' });
    for (let i = 0; i < 5; i++) expect((await post("hello")).status).toBe(200);
    expect((await post("hello")).status).toBe(429);
    expect((await post("hello", "b")).status).toBe(200);
    vi.advanceTimersByTime(60000);
    expect((await post("hello")).status).toBe(200);
  } finally {
    vi.useRealTimers();
  }
});
