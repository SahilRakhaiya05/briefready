// Each prototype describes one way a client might describe a feature by outcome.
const intents = [
  [
    "Booking",
    "pick time slot schedule visit choose available dates reserve table calendar appointment",
    "Should visitors request a slot or reserve one immediately?",
  ],
  [
    "Online payments",
    "pay online debit credit card collect money accept upi transactions",
    "Do visitors need to pay through the site at launch?",
  ],
  [
    "User registration",
    "create profile sign up register personal account password member access",
    "Who needs an account and what can members do?",
  ],
  [
    "Order tracking",
    "check parcel status shipment track delivery progress package",
    "Which order updates should customers see?",
  ],
  [
    "Content management",
    "edit change update publish posts articles ourselves staff manage content without developer",
    "Which content should your team be able to edit?",
  ],
  [
    "Search and filters",
    "find items narrow results sort price size category colour products range",
    "Which filters do customers need to find products?",
  ],
  [
    "Wishlist",
    "save favourite favorite items come back later bookmark products",
    "Should saved items persist across visits?",
  ],
  [
    "Newsletter",
    "join mailing list email updates subscribe news offers",
    "How should visitors join the mailing list?",
  ],
  [
    "File upload",
    "attach send documents upload files resume application submit photos",
    "What file types and size limits should we support?",
  ],
  [
    "Contact form",
    "leave message send enquiry submit details reach us email questions",
    "What should the contact form collect and where should it go?",
  ],
  [
    "Multilingual content",
    "translate switch languages english hindi french spanish language",
    "Which languages are required and who will provide translations?",
  ],
  [
    "Reviews",
    "rate share experience leave feedback stars ratings comments",
    "Should customers be able to leave public reviews?",
  ],
  [
    "Recurring billing",
    "monthly recurring renewal automatic charge membership subscription",
    "Do subscriptions renew automatically, and how can users cancel?",
  ],
];
function tokens(text: string) {
  return [
    ...new Set(
      (text.toLowerCase().match(/[a-z]{3,}/g) || []).map((w) =>
        w.replace(/s$/, ""),
      ),
    ),
  ];
}
const corpus = intents.map(([, phrase]) => tokens(phrase));
const vocab = new Set(corpus.flat());
const weight = new Map(
  [...vocab].map((t) => [
    t,
    1 +
      Math.log(
        (1 + corpus.length) /
          (1 + corpus.filter((row) => row.includes(t)).length),
      ),
  ]),
);
const sq = (t: string) => weight.get(t)! ** 2;
const norm = (words: string[]) =>
  Math.sqrt(words.reduce((sum, t) => sum + sq(t), 0));
export function infer(phrase: string) {
  const words = tokens(phrase).filter((w) => vocab.has(w));
  if (words.length < 2) return [];
  return corpus
    .flatMap((doc, i) => {
      const shared = doc.filter((t) => words.includes(t));
      if (shared.length < 2) return [];
      const score =
        shared.reduce((sum, t) => sum + sq(t), 0) / (norm(words) * norm(doc));
      const [title, , question] = intents[i];
      return score >= 0.32
        ? [
            {
              title,
              question,
              score,
              reason:
                "Possible intent based on “" +
                shared.join("”, “") +
                "”. Check with the client.",
            },
          ]
        : [];
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 2);
}
