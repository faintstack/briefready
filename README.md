# BriefReady

[Try the demo](https://briefready-gamma-ten.vercel.app/#demo) · [View the evaluation](https://briefready-gamma-ten.vercel.app/eval) · [Run locally](#run-locally)

BriefReady turns a client message into an editable project brief. Freelancers can see what the client actually requested, what could change the price or deadline, and what to ask before quoting.

**Demo: use made-up requests only.** Choose **Try a sample** to explore a saved brief without an API key.

![BriefReady homepage with the client message editor and Try a sample option](docs/briefready.png)

## Try a request

> We need a three-page website. Make it modern and launch it quickly.

| Status    | Client wording          | What to do                        |
| --------- | ----------------------- | --------------------------------- |
| Confirmed | “a three-page website”  | Keep the page count in scope.     |
| Unclear   | “modern”                | Ask for design references.        |
| Unclear   | “quickly”               | Ask for a specific launch date.   |
| Missing   | No content owner stated | Ask who supplies copy and images. |

This example illustrates the review. The exact extraction can vary.

## From request to sign-off

1. **Brief** — Paste a message and select **Check this request**. Follow a highlight to its brief entry. Review the original wording alongside the AI interpretation. Edits stay labelled and require approval.
2. **Deliverables** — Copy the checklist. Unresolved work stays **To be confirmed**. Removing the last answer restores the open decision. **Ready to quote** means no unresolved price or deadline blockers remain.
3. **Questions** — Edit and copy up to five questions in Email or WhatsApp tone. Price blockers come first, followed by deadline blockers and decisions that can wait.
4. **Reply check** — Paste the client's answer. Review additions, changes, conflicts and unanswered questions. Only approved changes enter the brief.
5. **View client sign-off** — Review scope and acceptance criteria backed by client wording. Estimate edits stay separate. **Save as PDF** opens the browser print dialog.

## How it works

```text
Client message → Gemini extraction → Zod validation → source and checklist checks
                                                               ↓
Client reply → compare with brief → approve selected changes → editable brief
```

The server checks quotes against the first whole-word match, allowing differences in spacing, case and curly quotes. Unsupported quotes get one retry. Vague, contradictory or negated wording needs review. A matching quote can still be misinterpreted.

If Gemini is unavailable, local vague-word detection and checklist questions still work. Unverified categories show **Not checked**. Only the exact sample can fall back to its saved brief.

## Run locally

Use Node.js 26 and npm. From the repository root, run

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). For live checks, copy `.env.example` to `.env.local`, set `GEMINI_API_KEY` and `GEMINI_MODEL` to your server-side key and available model ID, then restart the server. Keep secrets out of Git. On Vercel, set both variables in project settings.

**Privacy and limits** — Drafts use session storage in the current tab. There is no database. Live checks send the request or the reply and prior brief details to Gemini. Each message is limited to 4,000 characters. Both routes share a best-effort limit of five requests per minute per IP per server instance.

## Verification

Run `npm run typecheck`, `npm run lint`, `npm test` and `npm run build`. The 66 local tests run without Gemini.

**Partial live evaluation** — On 1 January 2027 UTC, six cases passed before Gemini's daily quota interrupted case 7. The remaining 13 cases were unrun. No reply cases were scored. These figures cover only the six completed cases.

| Metric                  | Observed     | Target |
| ----------------------- | ------------ | ------ |
| Gap recall              | 35/35 (100%) | ≥80%   |
| Gap precision           | 35/35 (100%) | ≥80%   |
| False confirmation rate | 0/2 (0%)     | 0%     |
| Source matching         | 10/10 (100%) | ≥95%   |

[The local scorecard](http://localhost:3000/eval) reads [saved results](data/results.json) without calling Gemini. Only two confirmations were evaluated, so the observed rate is preliminary.

- `npm run eval` starts a live run of the [20 reviewed cases](data/tests.json). Budget for 25 calls plus quote repairs, spaced at least 12.5 seconds apart.
- A quota stop saves partial results and exits with a nonzero code. After reset, `npm run eval -- --resume` uses the same machine's ignored `out/run.json` checkpoint. Keep the model and cases unchanged.

AI tools helped build BriefReady.
