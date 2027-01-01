# BriefReady

Vague client messages make freelance work hard to quote. BriefReady is at the setup stage. The home page describes the goal. Analysis is still pending.

```text
Browser → Next.js App Router → BriefReady home page
```

## Run locally

With Node.js 26 and npm installed, run `npm ci` and `npm run dev`. Open [localhost:3000](http://localhost:3000).

No environment variables are required yet. For future server-side analysis, `.env.example` lists `GEMINI_API_KEY` and `GEMINI_MODEL`. Keep actual values in `.env.local`.

## Checks

Run `npm run typecheck`, `npm run lint` and `npm test`. The home page smoke test passed (1/1). There are no analysis results yet.

AI tools helped build this project.
