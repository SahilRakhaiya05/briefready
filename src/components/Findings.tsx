import { useState } from "react";
import { statuses, type Row } from "../engine/rules";
import { Pencil, Search } from "lucide-react";
export function Findings({
  rows,
  editor,
}: {
  rows: Row[];
  editor: (i: number) => void;
}) {
  const [filter, choose] = useState("All"),
    [query, search] = useState("");
  const list = rows.filter(
    (r) =>
      (filter === "All" || r.status === filter) &&
      [r.title, r.kind, r.quote, r.question]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  return (
    <>
      <div className="stats">
        {["All", ...statuses].map((s) => (
          <button key={s} aria-pressed={filter === s} onClick={() => choose(s)}>
            {s}{" "}
            <strong>
              {s === "All"
                ? rows.length
                : rows.filter((r) => r.status === s).length}
            </strong>
          </button>
        ))}
      </div>
      <label className="search">
        <Search />
        <input
          type="search"
          aria-label="Find in review"
          placeholder="Search findings and quotes"
          value={query}
          onChange={(e) => search(e.target.value)}
        />
      </label>
      {list.length === 0 && (
        <p>
          No matches.{" "}
          <button
            onClick={() => {
              choose("All");
              search("");
            }}
          >
            Reset filters
          </button>
        </p>
      )}
      {list.map((r) => (
        <button
          key={rows.indexOf(r)}
          className="finding"
          onClick={() => editor(rows.indexOf(r))}
        >
          <span>
            <span className="kind">
              {r.kind}
              {r.edited ? " · Edited" : ""}
            </span>
            <b>{r.title}</b>
            <span className="quote">
              {r.quote ? "“" + r.quote + "”" : r.question}
            </span>
            <small className="why">
              {r.edited ? "Manually reviewed" : r.reason}
            </small>
          </span>
          <span className={r.status}>{r.status}</span>
          <Pencil />
        </button>
      ))}
    </>
  );
}
