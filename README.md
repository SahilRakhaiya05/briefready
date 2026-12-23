<p align="center">
  <img src="public/mark.svg" width="58" alt="">
</p>
<h1 align="center">BriefReady</h1>
<p align="center"><strong>Turn a client message into a scope of work, a checklist and a reply.</strong></p>
<p align="center">
  <a href="https://briefready-madmax.vercel.app"><strong>Try the live app</strong></a> ·
  <a href="https://drive.google.com/file/d/195YPxfdwDlaVB5jaOAKnUqr4kyZ_trYJ/view?usp=drive_link">Round 2 report</a> ·
  <a href="docs/development.md">Developer guide</a>
</p>

[![BriefReady with the café request loaded, Private selected and the Review request button ready](docs/images/briefready.png)](https://briefready-madmax.vercel.app)

## Try the café request

A client writes **“Maybe add booking. No online payments.”** Should a freelancer quote for a reservation system? BriefReady keeps booking open, records the payment exclusion and shows the words behind each decision.

1. [Open BriefReady](https://briefready-madmax.vercel.app) and press **Review request**. The café example is ready to use without an account.
2. In **Findings**, check the **3 tasks** and **5 open decisions**. Filter by **Unclear** to see why booking needs a follow-up.
3. Open **Project brief**. The checklist includes one page, a menu and a contact form. The client supplies the photos. Who supplies the menu text is still open.
4. Add an internal note, then open **Client reply**. Edit or reorder the questions and inspect the preview. Your note stays in the brief.

> **Before you close the tab**, save the brief as text or use **Print / PDF**. Reloading clears the review. BriefReady never sends the reply to the client.

## Choose how to review

| | Private · default | Deep review · opt-in |
| --- | --- | --- |
| Processing | Runs in the browser | Sends the message to BriefReady’s server on Vercel |
| Checks | Features, exclusions, uncertainty, ownership and dates | All Private checks plus possible intent, budget, revisions and dependencies |
| Try it with | **Café** for a one-page website | **Mobile app** for a clinic scheduling request |

Remove sensitive details before using Deep review. The application does not store client messages or send them to an external AI provider. The hosting provider may retain operational logs.

### What does “pick an available time slot” mean?

Choose **Clear review**, then **Mobile app → Deep review → Review request**. Filter by **Unclear**. The client might want a request form or immediate booking. BriefReady asks which one they mean before adding work to the checklist.

![Deep review showing the clinic request beside two unclear decisions, Booking and Launch date](docs/images/decisions.png)

Switch back to **All** and search for **Budget** to find ₹85,000. Search for **Revisions** to see the two rounds the client included.

## Run locally

Use Node.js 22.15 and npm. No API keys or database are required.

```sh
git clone https://github.com/SahilRakhaiya05/briefready.git
cd briefready
npm ci
npm run dev
```

Open the URL printed by Vite. Both review modes run through the same development server.

| Command | What it checks |
| --- | --- |
| `npm test` | 30 baseline cases and 16 extended analysis cases |
| `npm run build` | TypeScript checks and production bundling |
| `python tests/browser.py https://briefready-madmax.vercel.app` | Desktop and mobile-width workflows with Playwright and Chromium |

See the [developer guide](docs/development.md) for the code map, API example, browser test setup and deployment instructions.

## How decisions are made

The [shared rules](src/engine/rules.ts) record exact passages and classify each finding. Only **confirmed deliverables with a quote** become tasks. The [server matcher](server/intent.ts) compares a sentence with 13 hand-written feature descriptions using weighted word overlap and cosine similarity. Inferred features start as **Unclear**.

Short English website and app requests work best. Complex lists, repeated dates and unfamiliar wording can cause mistakes. Check the meaning of each quote and remove any stale questions after edits. The 46 regression cases were visible during development. Accuracy on unseen requests and time savings for freelancers remain unmeasured.

## Round 3 commitments

| Planned improvement | How to verify it |
| --- | --- |
| Two-way evidence navigation | Select the second mention of booking, highlight that exact passage and return to the finding by keyboard. |
| Conflict resolution | Compare incompatible launch dates side by side and keep them open until reviewed. Preserve separate asset and launch deadlines. |
| Follow-up review and undo | Preview a client reply, accept changes by field and undo them while preserving unrelated notes and restoring question order. |

## Team and credits

**MadMax** · Sahil Ashokbhai Rakhaiya · CodeUnited India 2026 · Round 2

MadMax supplied the original concept and requirements. OpenAI Codex provided substantial assistance with implementation, design, tests, deployment and documentation. All sample requests are fictional.

Built with React, TypeScript, Vite, Node.js and Chrono. The interface uses Lucide icons and locally bundled DM Sans and Instrument Serif fonts. Vitest and Playwright cover regression and browser testing.
