import { useState, useRef, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowRight,
  ArrowUp,
  ArrowDown,
  Check,
  Copy,
  ClipboardList,
  MessageSquareText,
  ScanText,
  ShieldCheck,
  BookOpen,
  Coffee,
  Store,
  Camera,
  Trash2,
  X,
  Plus,
  Pencil,
  Download,
  LockKeyhole,
} from "lucide-react";
import { review, tasks, kinds, statuses, type Row } from "./engine/rules";
import "@fontsource-variable/dm-sans/index.css";
import "@fontsource/instrument-serif/latin-400.css";
import "@fontsource/instrument-serif/latin-400-italic.css";
import "./styles/base.css";
const samples = [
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
];
const tabs = ["Findings", "Project brief", "Client reply"];
const icons = [ScanText, ClipboardList, MessageSquareText];
function Modal({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  return (
    <dialog ref={ref} aria-label={title} onCancel={close}>
      <div className="between">
        <h2>{title}</h2>
        <button aria-label="Close" onClick={close}>
          <X />
        </button>
      </div>
      {children}
    </dialog>
  );
}
function App() {
  const [text, setText] = useState(samples[0].text),
    [rows, set] = useState<Row[]>([]),
    [tab, select] = useState(0),
    [note, notes] = useState(""),
    [error, err] = useState(""),
    [modal, show] = useState(""),
    [draft, edit] = useState<Row>(),
    [idx, index] = useState(-1),
    [toast, say] = useState(""),
    [fallback, manual] = useState(""),
    [order, sort] = useState<number[]>([]),
    [intro, greet] = useState(
      "Thanks for the details! Before I quote, could you clarify a few things?",
    ),
    [done, tick] = useState<number[]>([]);
  const active = rows.length > 0;
  const close = () => show("");
  const work = tasks(rows);
  const open = rows.filter((r) => r.status !== "Confirmed");
  const qs = order
    .map((i) => rows[i])
    .filter(
      (r, i, a) =>
        r.status !== "Confirmed" &&
        a.findIndex(
          (x) => x.status !== "Confirmed" && x.question === r.question,
        ) === i,
    );
  const groups = [
    ["Deliverables", work],
    [
      "Client inputs",
      rows.filter((r) => r.kind === "Client input" && r.status === "Confirmed"),
    ],
    [
      "Exclusions",
      rows.filter((r) => r.kind === "Exclusion" && r.status === "Confirmed"),
    ],
    [
      "Constraints",
      rows.filter((r) => r.kind === "Constraint" && r.status === "Confirmed"),
    ],
    ["Open decisions", open],
  ] as const;
  const line = (r: Row) =>
    r.title +
    (r.status === "Confirmed" ? "" : " — To be confirmed") +
    (r.quote ? "  “" + r.quote + "”" : "");
  const brief =
    "Project brief\n\n" +
    groups
      .map(
        ([k, list]) =>
          k + "\n" + (list.map((r) => "• " + line(r)).join("\n") || "—"),
      )
      .join("\n\n") +
    (note ? "\n\nInternal notes\n" + note : "");
  const checklist = work
    .map((r) => (done.includes(rows.indexOf(r)) ? "[x] " : "[ ] ") + r.title)
    .join("\n");
  const reply = qs.length
    ? [intro, ...qs.slice(0, 5).map((r, i) => i + 1 + ". " + r.question)].join(
        "\n\n",
      )
    : "";
  async function copy(value: string) {
    try {
      await navigator.clipboard.writeText(value);
      say("Copied to clipboard");
    } catch {
      manual(value);
      show("Copy manually");
    }
  }
  useEffect(() => {
    if (toast) {
      const t = setTimeout(() => say(""), 2500);
      return () => clearTimeout(t);
    }
  }, [toast]);
  function reset(keep = false) {
    set([]);
    select(0);
    notes("");
    tick([]);
    sort([]);
    edit(undefined);
    manual("");
    say("");
    greet(
      "Thanks for the details! Before I quote, could you clarify a few things?",
    );
    if (!keep) setText("");
    close();
    err("");
  }
  function start() {
    if (!text.trim() || text.length > 10000)
      return err(
        text.trim()
          ? "Shorten the message to 10,000 characters."
          : "Paste a client message or choose an example.",
      );
    const rr = review(text);
    set(rr);
    sort(rr.map((_, i) => i).sort((a, b) => rr[a].rank - rr[b].rank));
    err("");
    window.scrollTo(0, 0);
  }
  function editor(i: number) {
    index(i);
    edit(
      rows[i] || {
        kind: "Deliverable",
        title: "",
        question: "",
        quote: "",
        start: -1,
        rank: 1,
        status: "Unclear",
      },
    );
    show(i < 0 ? "Add finding" : "Review finding");
  }
  function apply() {
    if (!draft) return;
    const next = {
      ...draft,
      title: draft.title.trim(),
      question:
        draft.question.trim() || "Could you clarify " + draft.title + "?",
      edited: true,
    };
    if (idx < 0) {
      sort([...order, rows.length]);
      set([...rows, next]);
    } else {
      set(rows.map((r, i) => (idx === i ? next : r)));
      tick(done.filter((i) => i !== idx));
    }
    close();
    say("Review updated");
  }
  function move(r: Row, dir: number) {
    const a = order.slice(),
      i = a.indexOf(rows.indexOf(r)),
      j = a.indexOf(rows.indexOf(qs[qs.indexOf(r) + dir]));
    [a[i], a[j]] = [a[j], a[i]];
    sort(a);
  }
  const copyButton = (s: string, label: string) => (
    <button className="primary" disabled={!s} onClick={() => copy(s)}>
      <Copy />
      {label}
    </button>
  );
  return (
    <>
      <header>
        <div className="wrap between">
          <div className="brand">
            <img width="36" src="/mark.svg" />
            BriefReady
          </div>
          <div className="row">
            <button onClick={() => show("How it works")}>
              <BookOpen />
              How it works
            </button>
            {active ? (
              <button onClick={() => show("Clear review?")}>
                <Trash2 />
                Clear review
              </button>
            ) : (
              <button className="privacy" onClick={() => show("Your privacy")}>
                <ShieldCheck />
                Local only
              </button>
            )}
          </div>
        </div>
      </header>
      {!active ? (
        <main className="home">
          <section className="hero">
            <div>
              <div className="eyebrow">
                <span /> PROJECT BRIEF REVIEW
              </div>
              <h1>
                From client message
                <br />
                to <em>clear scope.</em>
              </h1>
              <p>
                Spot unclear requests, build a project brief and draft
                <br className="wide" /> the right questions before you quote.
              </p>
            </div>
            <img src="/paper.svg" alt="" />
          </section>
          <section className="card composer">
            <div className="between">
              <label htmlFor="request">
                <MessageSquareText />
                Client message
              </label>
              <button
                className="muted"
                onClick={() => {
                  setText("");
                  err("");
                  document.getElementById("request")?.focus();
                }}
              >
                <Trash2 />
                Clear
              </button>
            </div>
            <textarea
              id="request"
              placeholder="Paste your client’s message here…"
              spellCheck={false}
              value={text}
              onFocus={(e) => {
                if (samples.some((s) => s.text === text)) e.target.select();
              }}
              onChange={(e) => {
                setText(e.target.value);
                err("");
              }}
            />
            <div className="between hint">
              <span>Remove sensitive details before pasting.</span>
              <span>{text.length.toLocaleString("en-US")} / 10,000</span>
            </div>
            {error && <p role="alert">{error}</p>}
            <div className="between bottom">
              <div className="row samples">
                <small>Try an example</small>
                {samples.map((s) => (
                  <button
                    key={s.name}
                    aria-pressed={s.text === text}
                    onClick={() => {
                      if (
                        !text ||
                        samples.some((t) => t.text === text) ||
                        confirm("Replace your message with this example?")
                      ) {
                        setText(s.text);
                        err("");
                      }
                    }}
                  >
                    <s.icon />
                    {s.name}
                  </button>
                ))}
              </div>
              <button className="primary" onClick={start}>
                Review request <ArrowRight />
              </button>
            </div>
          </section>
          <div className="foot">
            <LockKeyhole />
            Processed in this tab. No uploads or saved history.
          </div>
        </main>
      ) : (
        <main className="wrap workspace">
          <div className="between">
            <h1>Scope review</h1>
            <span className="privacy" aria-live="polite">
              {work.length} tasks · {open.length} open
            </span>
          </div>
          <div className="grid">
            <aside>
              <section className="card">
                <div className="between">
                  <h3>
                    <MessageSquareText />
                    Original message
                  </h3>
                  <button
                    onClick={() => show("Edit source?")}
                    aria-label="Edit source"
                  >
                    <Pencil />
                  </button>
                </div>
                <p className="source">{text}</p>
                <button className="outline" onClick={() => editor(-1)}>
                  <Plus />
                  Add finding
                </button>
              </section>
              <p className="muted">
                Check the quotes before sharing. Rules can miss context. Copy
                your work before reloading.
              </p>
            </aside>
            <section className="card results">
              <nav>
                {tabs.map((name, i) => {
                  const Icon = icons[i];
                  return (
                    <button
                      key={name}
                      aria-pressed={tab === i}
                      onClick={() => select(i)}
                    >
                      <Icon />
                      {name}
                    </button>
                  );
                })}
              </nav>
              {tab === 0 && (
                <>
                  <div className="stats">
                    {statuses.map((s) => (
                      <span key={s} className={s}>
                        {rows.filter((r) => r.status === s).length} {s}
                      </span>
                    ))}
                  </div>
                  {rows.map((r, i) => (
                    <button
                      className="finding"
                      key={i}
                      onClick={() => editor(i)}
                    >
                      <span>
                        <b>{r.title}</b>{" "}
                        <small>
                          {r.kind}
                          {r.edited ? " · Edited" : ""}
                        </small>
                        <span className="quote">
                          {r.quote ? "“" + r.quote + "”" : r.question}
                        </span>
                      </span>
                      <span className={r.status}>{r.status}</span>
                      <Pencil />
                    </button>
                  ))}
                </>
              )}
              {tab === 1 && (
                <>
                  <div className="between">
                    <h2>Checklist</h2>
                    <button
                      disabled={!work.length}
                      onClick={() => copy(checklist)}
                    >
                      <Copy />
                      Copy tasks
                    </button>
                  </div>
                  {!work.length && <p>No confirmed deliverables yet.</p>}
                  {work.map((r) => {
                    const i = rows.indexOf(r);
                    return (
                      <label className="task" key={i}>
                        <input
                          type="checkbox"
                          checked={done.includes(i)}
                          onChange={(e) =>
                            tick(
                              e.target.checked
                                ? [...done, i]
                                : done.filter((x) => x !== i),
                            )
                          }
                        />
                        {r.title}
                      </label>
                    );
                  })}
                  <h2>Project brief</h2>
                  {groups.map(([name, list]) => (
                    <section key={name}>
                      <h4>{name}</h4>
                      {list.length
                        ? list.map((r) => (
                            <button
                              className="briefline"
                              key={rows.indexOf(r)}
                              onClick={() => editor(rows.indexOf(r))}
                            >
                              {line(r)}
                              <Pencil />
                            </button>
                          ))
                        : "—"}
                    </section>
                  ))}
                  <label className="block">
                    Internal notes
                    <textarea
                      value={note}
                      placeholder="Add context for your team…"
                      onChange={(e) => notes(e.target.value)}
                    />
                  </label>
                  <div className="row">
                    {copyButton(brief, "Copy brief")}
                    <button
                      onClick={() => {
                        const a = document.createElement("a");
                        a.href = URL.createObjectURL(
                          new Blob([brief + "\n\nChecklist\n" + checklist], {
                            type: "text/plain",
                          }),
                        );
                        a.download = "BriefReady.txt";
                        a.click();
                        setTimeout(() => URL.revokeObjectURL(a.href), 1000);
                      }}
                    >
                      <Download />
                      Save .txt
                    </button>
                  </div>
                </>
              )}
              {tab === 2 && (
                <>
                  <h2>Client reply</h2>
                  {qs.length ? (
                    <>
                      <p>
                        Edit or reorder questions. Only the first five go into
                        your reply.
                      </p>
                      <label className="block">
                        Introduction
                        <textarea
                          value={intro}
                          onChange={(e) => greet(e.target.value)}
                        />
                      </label>
                      {qs.map((r, i) => (
                        <div key={rows.indexOf(r)}>
                          {i === 5 && <h4>Held for later</h4>}
                          <div className="row question">
                            {i + 1}
                            <textarea
                              aria-label={"Question " + (i + 1)}
                              value={r.question}
                              onChange={(e) =>
                                set(
                                  rows.map((x) =>
                                    x === r
                                      ? { ...r, question: e.target.value }
                                      : x,
                                  ),
                                )
                              }
                            />
                            <div>
                              <button
                                aria-label="Move up"
                                disabled={!i}
                                onClick={() => move(r, -1)}
                              >
                                <ArrowUp />
                              </button>
                              <button
                                aria-label="Move down"
                                disabled={i === qs.length - 1}
                                onClick={() => move(r, 1)}
                              >
                                <ArrowDown />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                      <h4>Reply preview</h4>
                      <p className="preview">{reply}</p>
                      {copyButton(
                        qs.slice(0, 5).every((r) => r.question.trim())
                          ? reply
                          : "",
                        "Copy reply",
                      )}
                    </>
                  ) : (
                    <p>No open questions remain.</p>
                  )}
                </>
              )}
            </section>
          </div>
        </main>
      )}
      {modal && (
        <Modal title={modal} close={close}>
          {modal === "How it works" && (
            <>
              <h3>1. Paste one request</h3>
              <p>
                Use a short English website request or start with an example.
              </p>
              <h3>2. Check the findings</h3>
              <p>
                Compare each quote with the original. Edit a finding or add one
                using exact client wording. Only confirmed deliverables become
                tasks.
              </p>
              <h3>3. Prepare your reply</h3>
              <p>
                Copy the internal brief separately. Reorder up to five questions
                into your first reply. Nothing is sent automatically.
              </p>
            </>
          )}
          {modal === "Your privacy" && (
            <p>
              The review runs locally using rules. Your message stays in tab
              memory. The host receives ordinary page requests. Clearing cannot
              erase copies from your clipboard or downloaded files.
            </p>
          )}
          {modal === "Copy manually" && (
            <textarea
              aria-label="Select and copy"
              autoFocus
              onFocus={(e) => e.target.select()}
              readOnly
              value={fallback}
            />
          )}
          {["Edit source?", "Clear review?"].includes(modal) && (
            <>
              <p>
                This removes the findings, checklist and edits. Save any work
                you need first.
              </p>
              <button
                className="primary"
                onClick={() => reset(modal === "Edit source?")}
              >
                {modal === "Edit source?" ? "Back to message" : "Clear review"}
              </button>
            </>
          )}
          {draft && ["Add finding", "Review finding"].includes(modal) && (
            <>
              <label className="block">
                Finding
                <input
                  value={draft.title}
                  onChange={(e) => edit({ ...draft, title: e.target.value })}
                />
              </label>
              <label className="block">
                Exact quote from the original
                <textarea
                  value={draft.quote}
                  onChange={(e) => {
                    const quote = e.target.value;
                    edit({
                      ...draft,
                      quote,
                      start: quote ? text.indexOf(quote) : -1,
                    });
                  }}
                />
              </label>
              <label className="block">
                Type
                <select
                  value={draft.kind}
                  onChange={(e) =>
                    edit({ ...draft, kind: e.target.value as Row["kind"] })
                  }
                >
                  {kinds.map((k) => (
                    <option key={k}>{k}</option>
                  ))}
                </select>
              </label>
              <label className="block">
                Status
                <select
                  value={draft.status}
                  onChange={(e) =>
                    edit({ ...draft, status: e.target.value as Row["status"] })
                  }
                >
                  {statuses.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </label>
              {draft.status !== "Confirmed" && (
                <label className="block">
                  Client question
                  <input
                    value={draft.question}
                    onChange={(e) =>
                      edit({ ...draft, question: e.target.value })
                    }
                  />
                </label>
              )}
              {(
                draft.status === "Missing"
                  ? !!draft.quote
                  : draft.start < 0 || !draft.quote.trim()
              ) ? (
                <p role="alert">
                  {draft.status === "Missing"
                    ? "Remove the quote for a missing field."
                    : "Enter an exact passage from the client message."}
                </p>
              ) : (
                <>
                  <p>
                    {draft.kind === "Deliverable" &&
                    draft.status === "Confirmed"
                      ? "Included in checklist. Verify the client explicitly requested this."
                      : "Outside the checklist."}
                  </p>
                  <button
                    disabled={!draft.title.trim()}
                    className="primary"
                    onClick={apply}
                  >
                    <Check />
                    Apply changes
                  </button>
                </>
              )}
              {idx >= 0 && rows.length > 1 && (
                <button
                  onClick={() => {
                    set(rows.filter((_, i) => idx !== i));
                    sort(
                      order
                        .filter((i) => i !== idx)
                        .map((i) => (i > idx ? i - 1 : i)),
                    );
                    tick(
                      done
                        .filter((i) => i !== idx)
                        .map((i) => (i > idx ? i - 1 : i)),
                    );
                    close();
                  }}
                >
                  Remove
                </button>
              )}
            </>
          )}
        </Modal>
      )}
      <div role="status">{toast}</div>
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);

