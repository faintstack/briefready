import { readFileSync, writeFileSync, statSync } from "node:fs";
import { setTimeout as wait } from "node:timers/promises";
import cases from "../data/tests.json";
import { POST as analyse } from "../app/api/analyse/route";
import { POST as reply } from "../app/api/reply/route";
import type { Analysis } from "../lib/analyse";
import type { Review } from "../lib/reply";
import type { Run } from "../lib/evaluation";
import { report } from "./report";

const model = process.env.GEMINI_MODEL;
if (!model || !process.env.GEMINI_API_KEY)
  throw new Error("Missing Gemini settings");
const resume = process.argv.includes("--resume");
const previous: Run | undefined = resume
  ? JSON.parse(readFileSync("out/run.json", "utf8"))
  : undefined;
if (
  previous &&
  (previous.model !== model || !previous.stop.startsWith("Gemini HTTP 429"))
)
  throw new Error("Resume requires a quota stop with the same model");
const savedAt = previous ? statSync("out/run.json").mtimeMs : 0;
const pacificDay = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/Los_Angeles",
});
if (
  previous?.stop.includes("daily quota") &&
  pacificDay.format(savedAt) === pacificDay.format(Date.now())
) {
  throw new Error("Daily quota exhausted. Resume after midnight Pacific time.");
}
const started = previous?.started ?? new Date().toISOString();
const results: Run["results"] = previous?.results ?? [];
const quotaStops = previous?.quotaStops ?? [];
let calls = previous?.calls ?? 0;
let next = savedAt + 90000;
let stop = "";
let error = "";
// Pace the SDK transport so a source repair consumes the same allowance.
const send = globalThis.fetch;
globalThis.fetch = async (...args) => {
  if (stop) throw new Error(stop);
  await wait(Math.max(0, next - Date.now()));
  next = Date.now() + 12500;
  calls++;
  try {
    const res = await send(...args);
    if (!res.ok) {
      error = "Gemini HTTP " + res.status;
      if (res.status === 429) {
        const details = await res
          .clone()
          .text()
          .catch(() => "");
        if (/per.?day|daily/i.test(details)) error += " (daily quota)";
        else if (/per.?minute/i.test(details)) error += " (minute quota)";
        quotaStops.push({ call: calls, reason: error });
      }
      if (res.status < 500) stop = error;
    }
    return res;
  } catch {
    stop = error = "Gemini connection failed";
    throw new Error(error);
  }
};

function request(body: unknown) {
  return new Request("http://localhost/", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

async function run() {
  for (const { id, message, reply: text } of cases) {
    if (stop) break;
    const old = results.find((r) => r.id === id);
    if (old && !old.error?.startsWith("Gemini HTTP 429")) continue;
    error = "";
    let analysis = old?.analysis;
    if (!analysis || analysis.unavailable) {
      const response = await analyse(request({ message }));
      if (!response.ok) {
        stop = "Analysis HTTP " + response.status;
        break;
      }
      analysis = (await response.json()) as Analysis;
    }
    let review: Review | undefined;
    if (text && !analysis.unavailable) {
      const response = await reply(
        request({ reply: text, points: analysis.points }),
      );
      if (response.ok) review = await response.json();
      else stop = error = "Reply HTTP " + response.status;
    }
    if (analysis.unavailable || review?.unavailable)
      error ||= "Invalid or unavailable Gemini response";
    const entry = { id, analysis, review, error: error || undefined };
    if (old) Object.assign(old, entry);
    else results.push(entry);
    if (!calls) stop = "Could not verify transport pacing";
    save();
    process.stdout.write(
      `Case ${id}: ${calls} API calls so far. ${error || "Received"}\n`,
    );
  }
}
function save() {
  writeFileSync(
    "out/run.json",
    JSON.stringify({ started, model, calls, stop, results, quotaStops }),
  );
}
void run().then(save).then(report);
