import { z } from "zod";
import { analyse } from "../../../lib/analyse";

const input = z.object({
  message: z
    .string()
    .max(4000)
    .refine((value) => !!value.trim()),
});
const requests = new Map<string, number[]>();

function allow(ip: string) {
  const now = Date.now();
  for (const [key, times] of requests) {
    if (times[times.length - 1] <= now - 60000) requests.delete(key);
  }
  const recent = (requests.get(ip) ?? []).filter((time) => time > now - 60000);
  if (recent.length >= 5) return false;
  requests.set(ip, [...recent, now]);
  return true;
}

export async function POST(request: Request) {
  const parsed = input.safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return Response.json(
      { error: "Enter a message of 1 to 4000 characters." },
      { status: 400 },
    );
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
  if (!allow(ip))
    return Response.json(
      { error: "Five requests per minute. Try again in a minute." },
      { status: 429 },
    );
  return Response.json(await analyse(parsed.data.message));
}
