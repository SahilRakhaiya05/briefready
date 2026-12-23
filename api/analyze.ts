import type { IncomingMessage, ServerResponse } from "node:http";
import { analyze } from "../server/analyze.js";
export default async function handler(
  req: IncomingMessage & { body?: unknown },
  res: ServerResponse,
) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  function send(code: number, payload: unknown) {
    res.statusCode = code;
    res.end(JSON.stringify(payload));
  }
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return send(405, { error: "POST required" });
  }
  if (!req.headers["content-type"]?.includes("application/json"))
    return send(415, { error: "Expected JSON" });
  let text: unknown;
  try {
    let body = req.body;
    if (body === undefined) {
      const chunks: Buffer[] = [];
      let size = 0;
      for await (const chunk of req) {
        size += chunk.length;
        if (size > 65536) return send(413, { error: "Message too large" });
        chunks.push(chunk);
      }
      body = Buffer.concat(chunks).toString("utf8");
    }
    if (typeof body === "string") body = JSON.parse(body);
    text = (body as { text?: unknown })?.text;
  } catch {
    return send(400, { error: "Invalid JSON" });
  }
  if (typeof text !== "string" || !text.trim() || text.length > 10000)
    return send(400, { error: "Use 1 to 10,000 characters" });
  send(200, { rows: analyze(text) });
}
