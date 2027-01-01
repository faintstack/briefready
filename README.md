# BriefReady

Vague client messages make freelance work hard to quote. BriefReady shows a marked-up sample beside a project brief. On phones, switch between the two tabs.

```text
Sample message → first matching quotes → highlights and sample brief
```

Edit or paste up to 4,000 characters. Changing the message clears the sample findings. Choose **Restore sample** and **Check this request** to bring them back. Custom analysis and draft saving are pending.

[Desktop screenshot](docs/1360.png) · [Phone screenshot](docs/390.png)

## Run locally

With Node.js 26 and npm installed, run `npm ci` and `npm run dev`. Open [localhost:3000](http://localhost:3000).

No environment variables are required yet. For future server-side analysis, `.env.example` lists `GEMINI_API_KEY` and `GEMINI_MODEL`. Keep actual values in `.env.local`.

## Checks

Run `npm run typecheck`, `npm run lint` and `npm test`. All 16 tests passed across the sample page, quote matching, vague words, checklist gaps and question ordering. Live analysis has not been evaluated.

AI tools helped build this project.
