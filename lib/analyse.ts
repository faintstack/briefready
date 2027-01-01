import { checkSource, findGaps, questions, type Point } from "./brief";
import { findQuote, vagueWords } from "./source";
import { extract, issueFor } from "./gemini";

export async function analyse(message: string) {
  let issue: string | undefined;
  const candidates = await extract(message).catch((error) => {
    issue = issueFor(error);
    return null;
  });
  const { checked, unavailable, repairIssue } = await verify(
    message,
    candidates,
  );
  const points = [...checked, ...findGaps(checked, unavailable)];
  return {
    points,
    questions: questions(points),
    vagueWords: vagueWords(message),
    unavailable,
    ...(issue || repairIssue ? { issue: issue ?? repairIssue } : {}),
  };
}
export type Analysis = Awaited<ReturnType<typeof analyse>>;

export async function verify(
  message: string,
  candidates: import("./brief").Candidate[] | null,
) {
  const failed = candidates?.filter((p) => !findQuote(message, p.quote)) ?? [];
  // Share a single repair call across all unmatched points.
  let repairIssue: string | undefined;
  const repairs = failed.length
    ? await extract(
        message,
        failed.map(({ category, reading }) => ({ category, reading })),
      ).catch((error) => {
        repairIssue = issueFor(error);
        return null;
      })
    : [];
  const checked: Point[] = [];
  for (const point of candidates ?? []) {
    checked.push(
      await checkSource(message, point, async () => {
        const repair = repairs?.[failed.indexOf(point)];
        // A corrected quote cannot resolve an ambiguity by itself.
        return repair
          ? {
              ...point,
              quote: repair.category === point.category ? repair.quote : null,
              vague: point.vague || repair.vague,
              contradicts: point.contradicts || repair.contradicts,
            }
          : null;
      }),
    );
  }
  return { checked, unavailable: !candidates || !repairs, repairIssue };
}
