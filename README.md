# BriefReady

BriefReady helps freelancers check a website request before quoting. Paste a client message or choose **Try a sample** to explore the saved bakery brief without an API key.

![BriefReady showing client quotes, interpretations and quote blockers](docs/workspace.png)

## How it works

```text
Client message -> Gemini extraction -> Zod validation -> quote and checklist checks
                                                         |
Client reply -> compare with brief -> review changes -> editable brief
```

- **Confirmed** points and deliverables use the client's exact words. Interpretations and your edits have separate labels. Editing a confirmed point moves it to **Unclear** until you approve it.
- **Source check** highlights the first whole-word match, allowing differences in case, spacing and curly quotes. Unsupported quotes get one retry. Vague, contradictory or negated statements stay unclear.
- The checklist flags missing details. If analysis fails, unchecked items say **Not checked**. Local vague-word detection and checklist questions still work. Only the exact bakery sample can use the saved example during an outage.
- Change blocker tags to see whether any unresolved price or deadline issues remain. Copy the brief, deliverables or up to five selected questions in Email or WhatsApp tone.
- **Reply check** compares the reply with the current brief. Review new, changed, conflicting and unanswered points. Only selected changes apply after approval. The original brief stays in the tab.
- **View client sign-off** opens `/signoff` in the same tab. Scope and acceptance criteria use verified client quotes. **Save as PDF** opens the browser print dialog.

## Run locally

Use Node.js 26 and npm. Run `npm ci`, then `npm run dev`. Open [BriefReady locally](http://localhost:3000).

For live analysis and replies, copy `.env.example` to `.env.local` and set `GEMINI_API_KEY` and `GEMINI_MODEL` to your Google API key and an available Gemini model ID. Restart the dev server. Keep the key server-side and out of Git.

## Limits and checks

Demo: use made-up requests only. Live analysis sends the request to Gemini. Reply checks send the reply and prior brief details. Drafts use sessionStorage in the current tab. There is no database.

Each message or reply is limited to 4,000 characters. Both routes share a best-effort in-memory limit of five requests per minute per IP within a server instance. Quote matching verifies wording. The model can still misread intent, and the sentence-level negation rule can flag an entire sentence for review.

Run `npm run typecheck`, `npm run lint`, `npm test` and `npm run build`. The local suite passed 53 tests across 10 files. The tests use mocked Gemini responses and do not measure live model accuracy.

AI tools helped build BriefReady.
