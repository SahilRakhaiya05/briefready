import { it, expect } from "vitest";
import { review, tasks } from "../src/engine/rules";
const cases = [
  ["Build three pages and a contact form", "Three pages|Contact form"],
  ["Build a website", "Website"],
  ["Add a gallery", "Gallery"],
  ["Include a blog", "Blog"],
  ["Show products", "Product listing"],
  ["Create a landing page", "Landing page"],
  ["A clean site ASAP", "Site", "Visual direction"],
  ["Modern website", "Website", "Visual direction"],
  ["Build a simple store", "Store", "Visual direction"],
  ["Launch quickly", "", "Launch date"],
  ["Need a sleek website", "Website", "Visual direction"],
  ["A blog might be useful later", "", "Blog"],
  ["Maybe add booking", "", "Booking"],
  ["Can we maybe have three pages?", "", "Three pages"],
  ["A gallery might come later", "", "Gallery"],
  ["Consider login", "", "Login"],
  ["No online payments", "", "", "Online payments"],
  ["Show products but no checkout", "Product listing", "", "Checkout"],
  ["No login needed, but add a contact form", "Contact form", "", "Login"],
  ["Skip booking for now", "", "", "Booking"],
  ["No blog", "", "", "Blog"],
  ["Launch on 1 July. Launch on 8 July.", "", "Launch date"],
  ["Launch on 3 May or 6 May", "", "Launch date"],
  ["Add login. No login.", "", "Login"],
  ["No booking now. Booking may come later", "", "Booking"],
  ["Two pages. Three pages.", "", "Two pages"],
  ["I’ll send logos. You write copy.", "Write copy", "", "", "Logos"],
  ["We will send photos by 8 June.", "", "", "", "Photos"],
  ["Our team supplies the copy.", "", "", "", "Copy"],
  ["We’ll send the menu and photos by 5 May 2027.", "", "", "", "Menu"],
];
for (const [input, work, open, excluded, asset] of cases)
  it(input, () => {
    const rows = review(input);
    expect(
      tasks(rows)
        .map((r) => r.title)
        .join("|"),
    ).toBe(work);
    if (open)
      expect(rows.some((r) => r.title === open && r.status === "Unclear")).toBe(
        true,
      );
    if (excluded)
      expect(
        rows.some(
          (r) =>
            r.title === excluded &&
            r.kind === "Exclusion" &&
            r.status === "Confirmed",
        ),
      ).toBe(true);
    if (asset)
      expect(
        rows.some((r) => r.title === asset && r.kind === "Client input"),
      ).toBe(true);
    for (const r of rows)
      if (r.quote)
        expect(input.slice(r.start, r.start + r.quote.length)).toBe(r.quote);
  });

