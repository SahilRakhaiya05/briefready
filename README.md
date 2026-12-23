# BriefReady

[Open the live review](https://briefready-madmax.vercel.app) · MadMax · CodeUnited India 2026

A scope review workspace for freelancers with on-device and server analysis. Start with the café example and press **Review request**. Expect three tasks (one page, menu, contact form), five open decisions, photos from the client and an explicit exclusion for online payments. Booking stays open.

## Try it locally

Use Node 22.15 or a compatible newer version and npm.

```sh
npm ci
npm test
npm run build
npm run dev
```

Vite prints the local address. Use Vercel with the Vite preset and the repository root as the project directory. The deployment needs both the dist output and the api function. A static-only host supports Private mode. The Vite development server mounts the same API handler. No API keys or database are needed.

## A second example for judges

Choose **Mobile app**, select **Deep review**, then **Review request**. Filter by Unclear and search for Booking. The client says patients should pick a time slot. The analyzer suggests booking but leaves the decision open. Search for Budget under All to see ₹85,000 and inspect Revisions for the two included rounds. In Project brief use Print / PDF for an internal handoff.

## Code map

| File | Responsibility |
| --- | --- |
| src/App.tsx | Session state, findings editor, brief, checklist and reply |
| src/components | Message import, analysis mode, results filters and printable output |
| src/engine/rules.ts | Evidence ranges, clause rules, task eligibility and missing decisions |
| src/engine/request.ts | Mode selection, request timeout and verification of returned quotes |
| api/analyze.ts | POST handler, validation and no-store responses |
| server/intent.ts | English intent prototypes and weighted similarity |
| server/analyze.ts | Timing, terms, unrecognized requests and dependency questions |
| tests | Rule, server and Chromium regression suites |

## Analysis boundary

Private runs in the browser. Deep review sends the original message to the same site's /api/analyze endpoint on Vercel only after the user selects the mode and runs a review. Remove sensitive information first. Application code does not persist inputs or forward them to a third-party model. The host may retain operational logs. Edits, notes and checklist state stay in the tab.

Deep review first runs the shared rules. It compares sentence tokens against 13 hand-authored feature descriptions using binary term frequency, smoothed inverse document frequency and cosine similarity. At least two shared terms and a score of 0.32 are required. At most two suggestions per sentence are considered. These are heuristic thresholds, not probabilities. Matches require human review. Chrono parses time expressions and explicit rules check budgets, revision counts and missing dependencies. Nothing sends a message to a client.

Example API request using fictional data

```sh
curl -X POST https://briefready-madmax.vercel.app/api/analyze -H "Content-Type: application/json" -d '{"text":"Patients should pick a time slot. Budget is INR 85000."}'
```

The response has a rows array. Each finding contains title, kind, status, question, rank, reason, quote and start. Offsets are JavaScript UTF-16 indices. Missing evidence has an empty quote and offset -1.

## Verify the build

The 30 baseline Vitest regression cases in tests/rules.test.ts check task lists, selected classifications and exact quote slices. Another 16 tests in tests/server.test.ts check extended analysis. All examples were visible during development. They do not measure accuracy on unseen messages. The first run passed 29. The ownership rule mistook “Can we maybe have three pages?” for a client input. Removing generic possession from the supply verbs and requiring asset evidence fixed it.

For the optional desktop and mobile-width browser test, use Python with Playwright and Chromium installed.

```sh
python -m pip install playwright
python -m playwright install chromium
python tests/browser.py https://briefready-madmax.vercel.app
```

Replace the URL with your local address to test a local build. Screenshots go to output/playwright. The checks cover 1360 and 390 px layouts, a manual status override, copy success and fallback, private note separation, clearing, whitespace, the input limit, literal markup, filter and search, text import, download, print rendering, API traffic and recovery after an interrupted request.

## How it works

- rules.ts splits a single request into passages and records source offsets, kind, status and priority. It checks uncertainty, exclusions and asset ownership. Some conflicts are flagged individually.
- src/App.tsx derives findings, brief sections, tasks and a five-question reply from one review. Open a finding to edit it. For a missing decision, supply an exact passage before confirming. The app checks the quote exists. The reviewer must verify its meaning.
- Use the brief tab for internal notes, tasks and text export. Use the reply tab to edit and reorder client questions. Only the displayed preview goes to the reply clipboard.
- Reloading ends the review. Hosting receives ordinary page requests. Downloads and clipboard contents remain outside the app.

## Limits and next round

Short English website and simple app requests work best. Complex lists, indirect wording, unrecognised features, repeated dates and references to existing sites can produce incorrect results. Missing prompts are generated at intake and may need manual removal after edits. A freelancer pilot and a held-out evaluation are still pending.

1. Add two-way evidence navigation. Selecting a finding will highlight its exact passage, even when a word occurs twice. A keyboard return action will restore focus to that finding so reviewers can check long requests without losing their place.
2. Build a conflict resolver that groups competing instructions side by side. Users will be able to select a supported decision or keep it open. Two incompatible launch dates must stay unresolved until reviewed, while a photo deadline and a separate launch date must coexist.
3. Add a follow-up review with selective acceptance and undo. Users will paste a client reply, preview changes by field and apply only the decisions they accept. Updating booking and delivery dates must preserve unrelated notes, and undo must restore the previous brief and question order.

## Credits

MadMax supplied the Round 1 concept and requirements. OpenAI Codex provided substantial assistance with implementation, design, tests, deployment and documentation. The examples are fictional. The interface uses React, TypeScript, Lucide, DM Sans and Instrument Serif via Fontsource. Vite and Vitest handle building and regression tests. Chrono handles server-side date parsing. Playwright drives the browser checks.
