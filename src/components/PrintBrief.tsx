export function PrintBrief({
  brief,
  checklist,
}: {
  brief: string;
  checklist: string;
}) {
  return (
    <article className="print">
      <h2>BriefReady · Internal handoff</h2>
      {brief}
      <h3>Checklist</h3>
      {checklist || "No confirmed tasks"}
    </article>
  );
}
