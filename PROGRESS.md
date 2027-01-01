# BriefReady progress

- Recorded the five product decisions in AGENTS.md.
- Step 0 complete. Next.js App Router, strict TypeScript, Tailwind CSS, ESLint, Prettier, Vitest and a GitHub Actions push workflow are configured.
- Local checks passed. Type checking, lint, formatting, one home page test and the production build succeeded.
- Step 1A complete. The paste box and marked-up sample use side-by-side columns on desktop and two tabs on phones. Checked at 1360, 390 and 320 pixels. Three tests passed.
- Step 1B added the checklist, vague words, source checks, missing items and question ordering. The sample uses the shared quote matcher. Custom analysis and brief editing are pending.
- Step 1C connected server-side Gemini, Zod validation, one shared quote retry, a five-per-minute in-memory IP limit and checklist fallback. All 20 tests passed. Verified live analysis with a made-up bakery request. Demo notice shown because billing tier is unknown. Brief editing remains pending.
- Design B replaced the original split layout. The home page now has a charcoal editor, mint accents and a three-column brief that stacks on phones. Removed the preview routes.
- Chrome added an unexpected body attribute absent from server HTML. Suppressed hydration warnings on the body only. A fresh Chrome load showed no Next.js issue indicator and Try a sample worked.
- Step 1D added point editing and removal, source highlights, explicit approval, a deliverables checklist and copy buttons for the brief, deliverables and questions. The current message and saved changes persist in sessionStorage in the same tab. Verified the sample edit, approval, removal, reload and copy flow in the browser. All 24 tests passed.
- Step 2 labels the saved bakery brief and uses it when analysis is unavailable for the exact sample. Custom messages keep their own checklist fallback.
- Step 3 adds a source drawer for each point. Browser checks passed for a matching quote, a missing budget without highlights and the made-up quote demo. Original readings are retained on new edits. All 26 tests passed.
- Feature 4 shows readiness, blocker counts and reasons. Changing tags updates question priority and persists in the tab. Verified both readiness states and reload in the browser. All 29 tests passed.
- Feature 5 adds /signoff for the active tab, verified client quotes, pending categories, acceptance criteria and a print stylesheet for Save as PDF. Checked the bakery sign-off in the browser. All 31 tests passed.
- Feature 6 adds Email and WhatsApp previews. Unchecking questions changes the copied message without altering blockers. Tone and exclusions stay in the tab draft.
- Feature 7 adds POST /api/reply and Reply Check. It compares the active brief with the reply, verifies quotes against the reply, and applies only selected proposals after approval. The original brief stays in the tab draft. A live made-up reply returned a changed page count, new budget and new feature.
- Updated evidence handling across the brief, clipboard, deliverables and sign-off. Negated statements stay unclear, partial words fail matching, edits need approval and unavailable checklist results show Not checked. Added regression tests and refreshed the README screenshot.
- Updated the one-page layout and design spec. Header links and Try the demo scroll to the correct sections. Checked the saved sample at 320px, 390px and 1360px. The question preview stacks below its controls on phones.
- Polished the landing page with a marked-up bakery sample beside its brief, three feature examples and a closing demo link. Verified both demo links and checked widths of 320, 390 and 1360 pixels.
