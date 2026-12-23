# BriefReady

[Open the live review](https://briefready-madmax.vercel.app) · MadMax · CodeUnited India 2026

A browser-only scope review for freelancers. Start with the café example and press **Review request**. Expect three tasks (one page, menu, contact form), five open decisions, photos from the client and an explicit exclusion for online payments. Booking stays open.

## Try it locally

Use Node 22.15 or a compatible newer version and npm.

```sh
npm ci
npm test
npm run build
npm run dev
```

Vite prints the local address. Deploy the generated dist directory as static files. No API keys, model, application server or database are required.

## Verify the build

The 30 Vitest regression cases in rules.test.ts check task lists, selected classifications and exact quote slices. All 30 were visible during development. They do not measure accuracy on unseen messages. The first run passed 29. The ownership rule mistook “Can we maybe have three pages?” for a client input. Removing generic possession from the supply verbs and requiring asset evidence fixed it.

For the optional desktop and mobile-width browser test, use Python with Playwright and Chromium installed.

```sh
python -m pip install playwright
python -m playwright install chromium
python check.py https://briefready-madmax.vercel.app
```

Replace the URL with your local address to test a local build. Screenshots go to output/playwright. The checks cover 1360 and 390 px layouts, a manual status override, copy success and fallback, private note separation, clearing, whitespace, the input limit, literal markup and requests during interaction.

## How it works

- rules.ts splits a single request into passages and records source offsets, kind, status and priority. It checks uncertainty, exclusions and asset ownership. Some conflicts are flagged individually.
- main.tsx derives findings, brief sections, tasks and a five-question reply from one review. Open a finding to edit it. For a missing decision, supply an exact passage before confirming. The app checks the quote exists. The reviewer must verify its meaning.
- Use the brief tab for internal notes, tasks and text export. Use the reply tab to edit and reorder client questions. Only the displayed preview goes to the reply clipboard.
- Reloading ends the review. Hosting receives ordinary page requests. Downloads and clipboard contents remain outside the app.

## Limits and next round

Short English website requests work best. Complex lists, indirect wording, unrecognised features, repeated dates and references to existing sites can produce incorrect results. Missing prompts are generated at intake and may need manual removal after edits. A freelancer pilot and a held-out evaluation are still pending.

1. Add two-way evidence navigation. Selecting a finding will highlight its exact passage, even when a word occurs twice. A keyboard return action will restore focus to that finding so reviewers can check long requests without losing their place.
2. Build a conflict resolver that groups competing instructions side by side. Users will be able to select a supported decision or keep it open. Two incompatible launch dates must stay unresolved until reviewed, while a photo deadline and a separate launch date must coexist.
3. Add a follow-up review with selective acceptance and undo. Users will paste a client reply, preview changes by field and apply only the decisions they accept. Updating booking and delivery dates must preserve unrelated notes, and undo must restore the previous brief and question order.

## Credits

MadMax supplied the Round 1 concept and requirements. OpenAI Codex provided substantial assistance with implementation, design, tests, deployment and documentation. The examples are fictional. The interface uses React, TypeScript, Lucide, DM Sans and Instrument Serif via Fontsource. Vite and Vitest handle building and regression tests.
