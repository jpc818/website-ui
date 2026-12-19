import { casePosters } from "@/components/alpha/cases/posterProfiles";
import type { CaseId } from "@/components/alpha/cases/stories";

export function CasePosters({ id, accent = "var(--cyan)" }: { id: CaseId; accent?: string }) {
  const c = casePosters[id];
  return (
    <div className="mt-8 max-w-4xl rounded-3xl border border-ink/8 bg-surface p-6 md:p-8">
      <p className="text-sm font-semibold uppercase tracking-wider" style={{ color: accent }}>
        Who was posting
      </p>
      <p className="mt-2 font-[family-name:var(--font-heading)] text-2xl font-bold md:text-3xl">
        {c.stock} ({c.ticker}), {c.month}
      </p>
      <p className="mt-1 text-sm text-muted">{c.session}</p>
      <ul className="mt-6 grid gap-4 md:grid-cols-3">
        {c.posters.map((p) => (
          <li key={p.who} className="rounded-2xl border border-ink/8 p-4">
            <p className="font-semibold">{p.who}</p>
            <p className="mt-2 text-sm leading-relaxed text-muted">{p.detail}</p>
          </li>
        ))}
      </ul>
      <p className="mt-5 max-w-[70ch] text-pretty text-base leading-relaxed text-foreground">{c.crowd}</p>
      <p className="mt-4 max-w-[70ch] text-base leading-relaxed text-muted">
        We describe posters by type, never by account name. &ldquo;Attention&rdquo; compares the likes and replies a
        poster&apos;s earlier posts got with a typical post. A call &ldquo;beat the market&rdquo; when the stock did
        better than the S&amp;P 500 over the next three trading days. A proven picker has 8 or more earlier calls, at
        least 60% of which beat the market. A usually-wrong poster has 40% or fewer.
      </p>
    </div>
  );
}
