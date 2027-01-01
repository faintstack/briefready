import { checkSource, findGaps, questions, type Point } from "./brief";
import { findQuote, vagueWords } from "./source";
import { extract } from "./gemini";

export async function analyse(message: string) {
  const candidates = await extract(message).catch(() => null);
  const failed = candidates?.filter((p) => !findQuote(message, p.quote)) ?? [];
  // Share a single repair call across all unmatched points.
  const repairs = failed.length
    ? await extract(
        message,
        failed.map(({ category, reading }) => ({ category, reading })),
      ).catch(() => null)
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
  const points = [...checked, ...findGaps(checked)];
  return {
    points,
    questions: questions(points),
    vagueWords: vagueWords(message),
    unavailable: !candidates || !repairs,
  };
}
export type Analysis = Awaited<ReturnType<typeof analyse>>;
