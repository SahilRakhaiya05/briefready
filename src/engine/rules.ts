export const statuses = ["Confirmed", "Unclear", "Missing"] as const;
export const kinds = [
  "Deliverable",
  "Exclusion",
  "Client input",
  "Constraint",
] as const;
export type Row = {
  title: string;
  kind: (typeof kinds)[number];
  status: (typeof statuses)[number];
  quote: string;
  start: number;
  question: string;
  rank: number;
  edited?: boolean;
  reason?: string;
};
export const tasks = (rows: Row[]) =>
  rows.filter(
    (r) => r.kind === "Deliverable" && r.status === "Confirmed" && r.quote,
  );
const features: [RegExp, string][] = [
  [
    /\b(?:(?:one|single|two|three|four|five|six|seven|eight|nine|ten|\d+)[ -]pages?(?: (?:website|site))?|landing page|website|site|store|web app|mobile app|android app|ios app|e-commerce platform)\b/i,
    "",
  ],
  [/\bmenu\b/i, "Menu"],
  [/\b(?:contact|enquiry|inquiry|signup|registration|feedback) forms?\b/i, ""],
  [
    /\b(?:bookings?|reservations?|appointment scheduling|appointment booking|book appointments|reserve tables)\b/i,
    "Booking",
  ],
  [/\b(?:online )?(?:payments?|razorpay|stripe|paypal)\b/i, "Online payments"],
  [/\bcheckout\b/i, "Checkout"],
  [/\b(?:login|log in|sign[- ]in)\b/i, "Login"],
  [/\bblog\b/i, "Blog"],
  [/\bgallery\b/i, "Gallery"],
  [/\bproducts?\b/i, "Product listing"],
  [
    /\b(?:newsletter|shopping cart|portfolio|testimonials|pricing page|search|about page|home page|dashboard|FAQ|map|SEO|chatbot)\b/i,
    "",
  ],
  [/\b(?:write|create) (?:the )?(?:copy|content)\b/i, "Write copy"],
];
features.push(
  [/\b(?:admin panel|admin portal|admin console)\b/i, "Admin panel"],
  [
    /\b(?:user accounts?|sign[- ]?up|registration)\b(?! form)/i,
    "User registration",
  ],
  [/\b(?:email alerts?|email notifications?)\b/i, "Email notifications"],
  [/\b(?:push notifications?|push alerts?)\b/i, "Push notifications"],
  [
    /\b(?:whatsapp|live chat|order tracking|wish ?list|file uploads?|dark mode|analytics|multi[- ]?lingual|inventory management|reviews|discount codes?|coupons?|invoicing|filters?|subscriptions?|cms|content management system)\b/i,
    "",
  ],
  [/\b(?:responsive|mobile[- ]friendly)\b/i, "Responsive layout"],
);
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
export function review(source: string) {
  const rows: Row[] = [];
  const clauses = source
    .replace(
      /,(?=\s*(?:but |maybe |we\b|i\b|you |no |skip |include |add |launch |without |please |need |our team |optional |budget |not ))/gi,
      ";",
    )
    .matchAll(/[^.!?;\n]+(?:[.!?])?/g);
  for (const m of clauses) {
    for (const part of m[0].matchAll(
      /.+?(?=\s+(?:but\b|however\b|with no\b|without\b|and (?:(?:we|you|i|they)\b|no\b|maybe|add\b|include\b|without\b|skip\b|launch\b|not\b))\s*|$)/gi,
    )) {
      const quote = part[0].trim().replace(/,$/, "");
      if (!quote) continue;
      const start = m.index + part.index + part[0].indexOf(quote);
      const negative =
        /\b(no|never|doesn['’]t|shouldn['’]t|without|skip|exclude|remove|not|don['’]t|won['’]t|avoid|isn['’]t|unnecessary)\b/i.test(
          quote,
        );
      const tentative =
        /\b(maybe|might|thinking of|would like to explore|may\b(?!\s*\d{4})|could|later|optional|possibly|perhaps|consider|if|eventually|about \d+|around|or|not sure|can we)\b|\?/i.test(
          quote.replace(/\d+ May/gi, ""),
        );
      const owner =
        /\b(?:we|i|our team|client)\b.{0,26}\b(send|supply|supplies|provide|provides|share|deliver|give|write)\b/i.test(
          quote,
        );
      const dates = quote.match(
        /\b(?:\d{1,2}(?:st|nd|rd|th)?\s+(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*(?: \d{4})?|(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]* \d{1,2}(?: \d{4})?|\d{4}-\d\d-\d\d|\d\d?\/\d\d?\/\d{2,4})\b/gi,
      );
      function add(
        title: string,
        kind: Row["kind"],
        question: string,
        rank = 1,
        doubt = tentative,
      ) {
        rows.push({
          title,
          kind,
          status: doubt ? "Unclear" : "Confirmed",
          quote,
          start,
          question,
          rank,
        });
      }
      if (
        owner &&
        /\b(photos?|images?|logos?|copy|content|text|menu|assets?|pictures?|videos?)\b/i.test(
          quote,
        )
      ) {
        for (const a of quote.matchAll(
          /\b(photos?|images?|logos?|copy|content|text|menu|assets?|pictures?|videos?)\b/gi,
        ))
          add(
            cap(a[0]),
            "Client input",
            "Who will provide the " + a[0] + "?",
            3,
            tentative || negative,
          );
        if (dates)
          add(
            "Asset delivery",
            "Constraint",
            "When will the materials be ready?",
            3,
            negative || tentative || dates.length > 1,
          );
      } else {
        const hits = features
          .flatMap(([pattern, label]) => {
            const matches = [...quote.matchAll(new RegExp(pattern, "gi"))];
            if (!label && matches.length > 1)
              return matches.map((hit) => ({
                title: cap(hit[0]),
                index: hit.index,
              }));
            const hit = matches[0];
            return hit
              ? [{ title: label || cap(hit[0]), index: hit.index }]
              : [];
          })
          .sort((a, b) => a.index - b.index);
        for (const { title } of hits) {
          if (
            rows.some(
              (r) =>
                r.title === title && r.quote === quote && r.start === start,
            )
          )
            continue;
          add(
            title,
            negative ? "Exclusion" : "Deliverable",
            title === "Booking"
              ? "Do you need booking at launch? If so, what should visitors be able to do?"
              : "Should we include " + title + " at launch?",
            1,
            tentative ||
              /\b(existing|already|used to|previous|not only|not just|no longer sure)\b/i.test(
                quote,
              ),
          );
        }
        if (
          /\b(launch|go live|live by|asap|quickly|urgent|soon|deadline|due|ready by|finish by|by \d+)\b/i.test(
            quote,
          )
        )
          add(
            "Launch date",
            "Constraint",
            "What date should the site go live?",
            2,
            !dates || dates.length !== 1 || tentative || negative,
          );
      }
      if (
        /\b(modern|clean|simple|sleek|beautiful|old site|minimal|stylish|professional)\b/i.test(
          quote,
        )
      )
        add(
          "Visual direction",
          "Constraint",
          "Could you share a reference for the look you want?",
          4,
          true,
        );
      if (/\b(approve|sign off|sign-off|approves)\b/i.test(quote))
        add(
          "Approval",
          "Constraint",
          "Who will approve the work and what will they check?",
          5,
          true,
        );
    }
  }
  for (const r of rows) {
    if (
      rows.some(
        (x) =>
          x !== r &&
          ((x.title === r.title &&
            ((x.kind !== r.kind && [x.kind, r.kind].includes("Exclusion")) ||
              (r.title === "Launch date" && r.quote !== x.quote) ||
              r.title === "Asset delivery")) ||
            (/[- ]pages?\b/i.test(x.title) &&
              /[- ]pages?\b/i.test(r.title) &&
              /^\w+[- ]pages?$/i.test(r.title) &&
              /^\w+[- ]pages?$/i.test(x.title) &&
              x.title !== r.title)),
      )
    ) {
      r.status = "Unclear";
      r.rank = 0;
    }
  }
  const count = (s: string) =>
    /^(one|two|three|four|five|six|seven|eight|nine|ten|single|\d+)[ -]pages?\b/i
      .exec(s)?.[1]
      .toLowerCase();
  const counts = new Set(
    rows
      .filter((r) => r.kind === "Deliverable")
      .map((r) => count(r.title))
      .filter(Boolean),
  );
  if (counts.size > 1)
    for (const row of rows)
      if (count(row.title)) {
        row.rank = 0;
        row.status = "Unclear";
        row.question = "How many pages should the first release include?";
      }
  const missing = (title: string, question: string, rank: number) => {
    if (!rows.some((r) => r.title === title))
      rows.push({
        title,
        kind: "Constraint",
        status: "Missing",
        quote: "",
        start: -1,
        question,
        rank,
      });
  };
  if (!tasks(rows).length)
    missing("Project scope", "What exactly should I deliver?", 1);
  if (tasks(rows).some((r) => /pages\b|^site$|^website$/i.test(r.title)))
    missing("Page list", "Which pages should the site include?", 1);
  missing("Launch date", "What date should the site go live?", 2);
  const menu =
    tasks(rows).some((r) => r.title === "Menu") &&
    !rows.some((r) => r.kind === "Client input" && r.title === "Menu");
  const assets = rows.some((r) => r.kind === "Client input");
  if (menu)
    missing(
      "Menu content",
      "Who will supply the menu, and when will the materials be ready?",
      3,
    );
  else if (assets)
    missing("Asset delivery", "When will the materials be ready?", 3);
  else if (tasks(rows).some((r) => /site|page|store/i.test(r.title)))
    missing("Content", "Who will supply the text and images, and when?", 3);
  missing("Approval", "Who will approve the work and what will they check?", 5);
  for (const r of rows)
    r.reason =
      r.rank === 0
        ? "Competing statements need a decision."
        : r.status === "Missing"
          ? "No matching detail was found."
          : r.status === "Unclear"
            ? "The wording leaves a decision open."
            : r.kind === "Client input"
              ? "The client describes supplying this."
              : r.kind === "Exclusion"
                ? "Negative wording keeps this out of scope."
                : r.kind === "Constraint"
                  ? "A project condition was stated."
                  : "Matched a requested feature.";
  return rows;
}
