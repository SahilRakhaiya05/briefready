import { it, expect } from "vitest";
import { analyze } from "../server/analyze";
import { tasks } from "../src/engine/rules";
const checks = [
  ["Visitors should pick a time slot.", "Booking", "Unclear"],
  ["They can pay by credit card.", "Online payments", "Unclear"],
  ["Budget is ₹40,000.", "Budget", "Confirmed"],
  ["Our budget is flexible.", "Budget", "Unclear"],
  ["Two revisions included.", "Revisions", "Confirmed"],
  ["Ongoing support required.", "Support period", "Unclear"],
  ["Add an admin panel.", "Admin permissions", "Missing"],
  ["Show products.", "Catalog size", "Missing"],
  ["Launch next Friday.", "Launch date", "Unclear"],
  ["Add a hologram.", "Unmapped request", "Unclear"],
  [
    "Build a two-page site. Build a three-page site.",
    "Two-page site",
    "Unclear",
  ],
  [
    "Allow staff to update articles without a developer.",
    "Content management",
    "Unclear",
  ],
  ["Add a menu. We will send the menu.", "Menu", "Confirmed"],
  [
    "We need a mobile app with push notifications.",
    "Push notifications",
    "Confirmed",
  ],
  ["Customers can check shipment status.", "Order tracking", "Unclear"],
];
for (const [text, title, status] of checks)
  it(text, () => {
    const result = analyze(text);
    expect(result).toEqual(
      expect.arrayContaining([expect.objectContaining({ title, status })]),
    );
    for (const r of result)
      if (r.quote)
        expect(text.slice(r.start, r.start + r.quote.length)).toBe(r.quote);
  });
it("does not commit inferred features or negative requests", () => {
  expect(
    tasks(analyze("Customers can pick a time slot. No online payments.")),
  ).toHaveLength(0);
});
