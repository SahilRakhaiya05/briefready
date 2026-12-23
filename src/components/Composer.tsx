import {
  Coffee,
  Store,
  Camera,
  Smartphone,
  LockKeyhole,
  Cloud,
  ArrowRight,
  Trash2,
  MessageSquareText,
  LoaderCircle,
  Paperclip,
} from "lucide-react";
import { useRef } from "react";
export const samples = [
  {
    icon: Coffee,
    name: "Café",
    text: "Build a modern one-page site for our café with a menu and a contact form. We’ll send the photos. Maybe add booking. No online payments. We need it ASAP.",
  },
  {
    icon: Store,
    name: "Store",
    text: "We need a clean website to show products but no checkout. Include a contact form. We’ll provide images by 8 June. Launch on 15 June. Maybe add a newsletter.",
  },
  {
    icon: Camera,
    name: "Portfolio",
    text: "Create a portfolio with a gallery and a contact form. No login. I’ll send photos. A blog might come later. Launch on 1 July. Launch on 8 July.",
  },
  {
    icon: Smartphone,
    name: "Mobile app",
    text: "Build a mobile app for our clinic with push notifications and an admin panel. Patients should pick an available time slot. No online payments. Our budget is ₹85,000. Two revisions included. We want to ship next Friday.",
  },
];
type Props = {
  text: string;
  update: (v: string) => void;
  remote: boolean;
  mode: (v: boolean) => void;
  error: string;
  err: (s: string) => void;
  busy: boolean;
  start: () => void;
};
export function Composer({
  text,
  update,
  remote,
  mode,
  error,
  err,
  busy,
  start,
}: Props) {
  const input = useRef<HTMLTextAreaElement>(null);
  const demo = samples.some((s) => s.text === text);
  const change = (s: string) => {
    update(s);
    err("");
  };
  const replace = (s: string) => {
    if (!text || demo || confirm("Replace your current message?")) change(s);
  };
  return (
    <main className="home">
      <div className="horizon" aria-hidden="true" />
      <section className="intro">
        <h1>
          Messy message. <em>Clear brief.</em>
        </h1>
        <p>
          Turn a client request into a scope of work, a checklist and a reply.
        </p>
      </section>
      <fieldset disabled={busy} className="card compose">
        <div className="between heading">
          <label htmlFor="request">
            <MessageSquareText />
            Client message
          </label>
          <div className="row">
            <label className="upload">
              <Paperclip />
              Import text
              <input
                type="file"
                accept=".txt,.md,text/plain"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  e.target.value = "";
                  if (!file) return;
                  if (file.size > 50000 || !/[.](txt|md)$/i.test(file.name))
                    return err("Choose a .txt or .md file under 50 KB.");
                  try {
                    replace(await file.text());
                  } catch {
                    err("Could not read that file. Paste the text instead.");
                  }
                }}
              />
            </label>
            <button
              aria-label="Clear message"
              onClick={() => {
                change("");
                input.current?.focus();
              }}
            >
              <Trash2 />
            </button>
          </div>
        </div>
        <div className="writing">
          <textarea
            id="request"
            ref={input}
            disabled={busy}
            aria-describedby="notice"
            value={text}
            placeholder="Paste your client’s message here…"
            spellCheck={false}
            onFocus={(e) => {
              if (demo) e.target.select();
            }}
            onChange={(e) => change(e.target.value)}
          />
          <div className="between">
            <div className="samples row">
              <small>Examples</small>
              {samples.map((s) => (
                <button
                  key={s.name}
                  aria-pressed={text === s.text}
                  onClick={() => replace(s.text)}
                >
                  <s.icon />
                  {s.name}
                </button>
              ))}
            </div>
            <small className="count">
              {text.length.toLocaleString("en-US")} / 10,000
            </small>
          </div>
        </div>
        <div className="between action">
          <div role="group" aria-label="Analysis mode" className="modes">
            <button
              aria-pressed={!remote}
              onClick={() => {
                mode(false);
                err("");
              }}
            >
              <LockKeyhole />
              Private
            </button>
            <button
              aria-pressed={remote}
              onClick={() => {
                mode(true);
                err("");
              }}
            >
              <Cloud />
              Deep review
            </button>
          </div>
          <button className="primary" onClick={start}>
            {busy ? (
              <>
                <LoaderCircle className="spin" />
                Reviewing…
              </>
            ) : (
              <>
                Review request <ArrowRight />
              </>
            )}
          </button>
        </div>
        <p id="notice">
          {remote
            ? "Deep review sends this message to BriefReady’s server to check intent, budget, dates and dependencies. Remove sensitive details first."
            : "Private runs in this tab. Try Deep review for server analysis of intent, budget and dependencies."}
        </p>
        {error && <p role="alert">{error}</p>}
      </fieldset>
    </main>
  );
}
