import { limited } from "../../../lib/limit";
import { z } from "zod";
import { analyse } from "../../../lib/analyse";

const input = z.object({
  message: z
    .string()
    .max(4000)
    .refine((value) => !!value.trim()),
});
export async function POST(request: Request) {
  const parsed = input.safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return Response.json(
      { error: "Enter a message of 1 to 4000 characters." },
      { status: 400 },
    );
  return limited(request) ?? Response.json(await analyse(parsed.data.message));
}
