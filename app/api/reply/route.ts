import { z } from "zod";
import { limited } from "../../../lib/limit";
import { pointSchema } from "../../../lib/draft";
import { extractReply, issueFor } from "../../../lib/gemini";
import { verify } from "../../../lib/analyse";
import { compare, unanswered } from "../../../lib/reply";

const input = z.object({
  reply: z
    .string()
    .max(4000)
    .refine((t) => !!t.trim()),
  points: z.array(pointSchema).max(100),
});
export async function POST(request: Request) {
  const parsed = input.safeParse(await request.json().catch(() => null));
  if (!parsed.success || JSON.stringify(parsed.data.points).length > 200000)
    return Response.json(
      {
        error:
          "Check the brief size (up to 100 points and 200,000 characters) and enter a reply of 1 to 4000 characters.",
      },
      { status: 400 },
    );
  const limit = limited(request);
  if (limit) return limit;
  const { points, reply } = parsed.data;
  let issue: string | undefined;
  const candidates = await extractReply(reply, points).catch((error) => {
    issue = issueFor(error);
    return null;
  });
  const { checked, unavailable, repairIssue } = await verify(reply, candidates);
  const proposals = compare(points, checked, candidates ?? []);
  return Response.json({
    proposals,
    unavailable,
    issue: issue ?? repairIssue,
    unanswered: unanswered(points, proposals),
  });
}
