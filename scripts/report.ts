import { readFileSync, writeFileSync } from "node:fs";
import { format } from "prettier";
import cases from "../data/tests.json";
import { score, type Run } from "../lib/evaluation";

export async function report() {
  const run: Run = JSON.parse(readFileSync("out/run.json", "utf8"));
  const results = score(cases, run);
  writeFileSync(
    "data/results.json",
    await format(JSON.stringify(results), { parser: "json" }),
  );
  for (const row of results.rows) {
    process.stdout.write(
      `${row.id} ${row.title}: ${row.status} ${row.problems.join(" / ")}\n`,
    );
  }
  for (const m of results.metrics) {
    process.stdout.write(
      `${m.name}: ${m.count}/${m.total} (${m.total ? ((100 * m.count) / m.total).toFixed(1) + "%" : "N/A"})\n`,
    );
  }
  if (
    results.rows.some(
      (row) => row.status === "Unavailable" || row.status === "Not run",
    )
  )
    process.exitCode = 1;
}
