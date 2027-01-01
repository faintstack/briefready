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

export function limited(request: Request) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
  if (!allow(ip))
    return Response.json(
      { error: "Five requests per minute. Try again in a minute." },
      { status: 429 },
    );
}
