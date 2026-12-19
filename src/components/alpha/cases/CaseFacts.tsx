import { caseFacts, caseIndex, type CaseId } from "@/components/alpha/cases/stories";

export function CaseFacts({ id, accent = "var(--cyan)" }: { id: CaseId; accent?: string }) {
  const meta = caseIndex.find((c) => c.id === id)!;
  const rows = [...caseFacts[id], { label: "How often this kind of call works", body: meta.rate }];
  return (
    <div className="mt-8 max-w-4xl rounded-3xl border border-ink/8 bg-surface p-6 md:p-8">
      <h2 className="text-sm font-semibold uppercase tracking-wider" style={{ color: accent }}>
        The facts
      </h2>
      <dl className="mt-4 divide-y divide-ink/8">
        {rows.map((row) => (
          <div key={row.label} className="grid gap-1 py-4 first:pt-0 last:pb-0 md:grid-cols-[13rem_1fr] md:gap-6">
            <dt className="text-base font-semibold text-foreground">{row.label}</dt>
            <dd className="max-w-[70ch] text-base leading-relaxed text-muted">{row.body}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
