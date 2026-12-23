import { review, tasks, type Row } from "../src/engine/rules.js";
import { infer } from "./intent.js";
import { parse } from "chrono-node";

const dependencies = [
  [
    "Booking",
    /slots?|availability|calendar|appointments? last/i,
    "Booking rules",
    "Which hours, capacity and cancellation rules apply?",
  ],
  [
    "Online payments",
    /stripe|paypal|razorpay|upi|gateway/i,
    "Payment provider",
    "Which payment method and provider should the site support?",
  ],
  [
    "Product listing",
    /\d+\s+(?:products?|items?|skus?)/i,
    "Catalog size",
    "How many products and variants should we prepare for launch?",
  ],
  [
    "User registration",
    /verification|permissions|roles/i,
    "Account access",
    "Which user roles and verification steps do you need?",
  ],
  [
    "Admin panel",
    /admin can|permissions|roles/i,
    "Admin permissions",
    "Which actions should administrators be allowed to take?",
  ],
  [
    "File uploads",
    /mb\b|gb\b/i,
    "Upload limits",
    "What file types and sizes should we allow?",
  ],
  [
    "Blog",
    /author|editor|publish/i,
    "Publishing",
    "Who will write and publish posts?",
  ],
] as const;
export function analyze(text: string) {
  const rows = review(text);
  const removeMissing = (title: string) => {
    const i = rows.findIndex(
      (r) => r.title === title && r.status === "Missing",
    );
    if (i >= 0) rows.splice(i, 1);
  };
  for (const hit of text.matchAll(/[^.!?;\n]+[.!?]?/g)) {
    const quote = hit[0].trim();
    if (!quote) continue;
    const start = hit.index + hit[0].indexOf(quote);
    const evidence = { quote, start };
    const uncertain =
      /\b(?:about|around|roughly|maybe|might|later|approx|possibly|perhaps|if|or|under discussion|tentative)\b|\?/i.test(
        quote,
      );
    function term(
      title: string,
      question: string,
      doubt: boolean,
      reason: string,
    ) {
      removeMissing(title);
      const peers = rows.filter((r) => r.title === title);
      if (peers.some((r) => r.start === start)) return;
      if (peers.length) {
        for (const r of peers) {
          r.status = "Unclear";
          r.rank = 0;
          r.reason = "Check multiple mentions before committing.";
        }
      }
      rows.push({
        ...evidence,
        title,
        question,
        kind: "Constraint",
        rank: peers.length ? 0 : 2,
        status: doubt || peers.length ? "Unclear" : "Confirmed",
        reason,
      });
    }
    if (
      /\b(?:budget|cost cap|spend|inr|usd|eur|rupees|price cap)\b|[₹$€£]\s*\d/i.test(
        quote,
      )
    ) {
      const amount =
        /(?:[₹$€£]|(?:inr|usd|eur|rs\.?)\s*)\s*[\d,]+|\d[\d,]*\s*(?:k\b|lakh|rupees|inr|usd|eur)/i.test(
          quote,
        );
      term(
        "Budget",
        "What budget range and currency should I plan for?",
        uncertain ||
          !amount ||
          /\b(no|not|flexible|per month|from|per item)\b/i.test(quote),
        "Financial wording detected. Check currency and whether this is a project cap.",
      );
    }
    if (/\brevisions?\b/i.test(quote))
      term(
        "Revisions",
        "How many revision rounds are included?",
        uncertain ||
          !/\b(\d+|one|two|three|four|five|no)\s+(?:rounds? of )?revisions?\b/i.test(
            quote,
          ),
        "Review rounds can affect the estimate.",
      );
    if (/\b(?:maintenance|ongoing support|post-launch support)\b/i.test(quote))
      term(
        "Support period",
        "What support is required after launch, and for how long?",
        true,
        "Post-launch work needs an agreed end point.",
      );
    if (
      /\b(?:launch|live|ship|publish|deadline|release|ready|deliver|finish|due|complete)\b/i.test(
        quote,
      ) &&
      !/\b(photos?|assets?|logos?|copy|images?)\b/i.test(quote)
    ) {
      const dates = parse(quote);
      if (
        dates.length &&
        !rows.some(
          (r) =>
            r.title === "Launch date" &&
            r.start >= start &&
            r.start < start + quote.length,
        )
      ) {
        term(
          "Launch date",
          "What exact date should we plan for launch?",
          true,
          "A time expression needs confirmation. Relative dates depend on when the message was sent.",
        );
      }
    }
    if (
      !/\b(?:no|without|skip|exclude|not|never|avoid|don.t|won.t|remove)\b/i.test(
        quote.replace(/without (?:a )?developer/i, ""),
      )
    ) {
      for (const suggestion of infer(quote)) {
        if (rows.some((r) => r.title === suggestion.title)) continue;
        rows.push({
          ...evidence,
          title: suggestion.title,
          reason: suggestion.reason,
          question: suggestion.question,
          status: "Unclear",
          kind: "Deliverable",
          rank: 1,
        });
      }
    }
    if (
      !rows.some((r) => r.start >= start && r.start < start + quote.length) &&
      /\b(build|add|require|include|want|need|create|implement|integrate|must|allow|enable|support)\b/i.test(
        quote,
      )
    ) {
      rows.push({
        ...evidence,
        title: "Unmapped request",
        kind: "Deliverable",
        status: "Unclear",
        rank: 1,
        reason:
          "No reliable feature match. Rename this finding after checking the wording.",
        question:
          "What should the first version of “" +
          quote.slice(0, 80) +
          "” include?",
      });
    }
  }
  for (const [feature, pattern, title, question] of dependencies) {
    if (tasks(rows).some((r) => r.title === feature) && !pattern.test(text))
      rows.push({
        title,
        question,
        status: "Missing",
        kind: "Constraint",
        quote: "",
        start: -1,
        rank: 2,
        reason: feature + " is in scope. This detail affects implementation.",
      });
  }
  return rows;
}
