import { z } from "zod";
import { limited } from "../../../lib/limit";
import { pointSchema } from "../../../lib/draft";
import { extractReply } from "../../../lib/gemini";
import { verify } from "../../../lib/analyse";
import { compare, unanswered } from "../../../lib/reply";

const input = z.object({
  reply: z
    .string()
    .max(4000)
    .refine((t) => !!t.trim()),
  points: z.array(pointSchema),
});
export async function POST(request: Request) {
  const parsed = input.safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return Response.json(
      { error: "Provide a brief and a reply of 1 to 4000 characters." },
      { status: 400 },
    );
  const limit = limited(request);
  if (limit) return limit;
  const { points, reply } = parsed.data;
  const candidates = await extractReply(reply, points).catch(() => null);
  const { checked, unavailable } = await verify(reply, candidates);
  const proposals = compare(points, checked, candidates ?? []);
  return Response.json({
    proposals,
    unavailable,
    unanswered: unanswered(points, proposals),
  });
}
