# BriefReady developer guide

[Back to the README](../README.md) · [Live application](https://briefready-madmax.vercel.app)

## Run both modes locally

Use Node.js 22.15 and npm. From the repository root, run `npm ci` and then `npm run dev`. Open the address Vite prints. The [Vite configuration](../vite.config.ts) mounts the same handler as the deployed function. No API keys, database or separate backend process are required.

For a production build, run `npm run build`. To serve the result with the local API, run `npx vite preview`. For deployment on Vercel, choose the Vite preset and use the repository root. A host serving only `dist/` supports Private mode.

## Request lifecycle

1. The composer reads pasted text or a local text file. The reviewer chooses the mode and starts the review.
2. Private runs the shared rules directly. Deep review calls the same site's `POST /api/analyze` route, which applies the rules and the additional server checks.
3. The browser verifies that returned quotes match their offsets. On failure the original message stays in the composer so the reviewer can retry privately.
4. The review holds the current decisions, question order, checklist and notes in memory. A confirmed deliverable needs a source quote to become a task. A confirmed exclusion never qualifies.
5. The internal handoff contains notes. The client reply contains the introduction and up to five questions. Copying or downloading requires a user action.

## Code map

| File | Responsibility |
| --- | --- |
| [`src/App.tsx`](../src/App.tsx) | Session state, findings editor, brief, checklist and reply |
| [`src/components`](../src/components) | Message import, analysis mode, results filters and printable output |
| [`src/engine/rules.ts`](../src/engine/rules.ts) | Evidence ranges, clause rules, task eligibility and missing decisions |
| [`src/engine/request.ts`](../src/engine/request.ts) | Mode selection, request timeout and verification of returned quotes |
| [`api/analyze.ts`](../api/analyze.ts) | POST handler, validation and no-store responses |
| [`server/intent.ts`](../server/intent.ts) | English intent prototypes and weighted similarity |
| [`server/analyze.ts`](../server/analyze.ts) | Timing, terms, unrecognized requests and dependency questions |
| [`tests`](../tests) | Rule, server and Chromium regression suites |

## Privacy and intent matching

Private runs in the browser. Deep review sends the original message to the same site's /api/analyze endpoint on Vercel only after the user selects the mode and runs a review. Remove sensitive information first. Application code does not persist inputs or forward them to a third-party model. The host may retain operational logs. Edits, notes and checklist state stay in the tab.

Deep review first runs the shared rules. It compares sentence tokens against 13 hand-authored feature descriptions using binary term frequency, smoothed inverse document frequency and cosine similarity. At least two shared terms and a score of 0.32 are required. At most two suggestions per sentence are considered. These are heuristic thresholds, not probabilities. Matches require human review. Chrono parses time expressions and explicit rules check budgets, revision counts and missing dependencies. Nothing sends a message to a client.

## Exercise the API with fictional data

```sh
curl -X POST https://briefready-madmax.vercel.app/api/analyze -H "Content-Type: application/json" -d '{"text":"Patients should pick a time slot. Budget is INR 85000."}'
```

The response has a rows array. Each finding contains title, kind, status, question, rank, reason, quote and start. Offsets are JavaScript UTF-16 indices. Missing evidence has an empty quote and offset -1.


For that example, look for a Booking suggestion marked Unclear and a Budget constraint marked Confirmed. The amount is client wording, not a calculated estimate.

| Response | Meaning |
| --- | --- |
| 200 | Review returned in `rows` |
| 400 | Invalid JSON, missing text, blank input or more than 10,000 UTF-16 code units |
| 405 | The request method must be POST |
| 413 | The streamed request exceeds 65,536 bytes |
| 415 | The request needs an application/json content type |

## Reproduce the checks

```sh
npm test
npm run build
```

The 30 baseline Vitest regression cases in tests/rules.test.ts check task lists, selected classifications and exact quote slices. Another 16 tests in tests/server.test.ts check extended analysis. All examples were visible during development. They do not measure accuracy on unseen messages. The first run passed 29. The ownership rule mistook “Can we maybe have three pages?” for a client input. Removing generic possession from the supply verbs and requiring asset evidence fixed it.

For the optional desktop and mobile-width browser test, use Python with Playwright and Chromium installed.

```sh
python -m pip install playwright
python -m playwright install chromium
python tests/browser.py https://briefready-madmax.vercel.app
```

Replace the URL with your local address to test a local build. Screenshots go to output/playwright. The checks cover 1360 and 390 px layouts, a manual status override, copy success and fallback, private note separation, clearing, whitespace, the input limit, literal markup, filter and search, text import, download, print rendering, API traffic and recovery after an interrupted request.

## Troubleshooting

| Symptom | Check |
| --- | --- |
| Private works but Deep review fails | Use the Vite server or deploy the API alongside the built frontend. The browser stops waiting after 15 seconds. |
| An item is missing from the checklist | Check its status, kind and supporting quote. An open question stays outside the task list. |
| A client question appears to be missing | Check the order. Only the first five questions enter the preview. |
| Clipboard access is blocked | Use the manual copy dialog to select and copy the text. |
