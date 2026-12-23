import { review, type Row } from "./rules";
export async function requestReview(
  text: string,
  remote: boolean,
): Promise<Row[]> {
  if (!remote) return review(text);
  const response = await fetch("/api/analyze", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text }),
    signal: AbortSignal.timeout(15000),
    credentials: "omit",
  });
  if (!response.ok) throw Error("Server unavailable");
  const { rows } = await response.json();
  if (
    !Array.isArray(rows) ||
    !rows.length ||
    !rows.every((r: Row) =>
      r.status === "Missing"
        ? !r.quote
        : r.quote && text.slice(r.start, r.start + r.quote.length) === r.quote,
    )
  )
    throw Error("Unable to verify result");
  return rows;
}
