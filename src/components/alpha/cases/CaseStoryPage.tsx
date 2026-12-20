import Link from "next/link";
import { AlphaFooter } from "@/components/alpha/AlphaFooter";
import { AlphaHeader } from "@/components/alpha/AlphaHeader";
import { Byline } from "@/components/alpha/Byline";
import { CaseEvidence } from "@/components/alpha/CaseEvidence";
import { CaseFacts } from "@/components/alpha/cases/CaseFacts";
import { CaseNav } from "@/components/alpha/cases/CaseNav";
import { CasePosters } from "@/components/alpha/cases/CasePosters";
import { StoryScroller, type StoryTheme } from "@/components/alpha/cases/StoryScroller";
import { caseDates, caseIndex, stories } from "@/components/alpha/cases/stories";

export const themes: Record<keyof typeof stories, StoryTheme & { heroGlow: string }> = {
  call: {
    panel: "linear-gradient(180deg, #4a2c17 0%, #2a1d14 100%)",
    accent: "#fbbf24",
    tone: "var(--gold)",
    chipBg: "#fbbf24",
    chipText: "#1c1917",
    heroGlow: "radial-gradient(ellipse at 80% 0%, color-mix(in srgb, var(--gold-wash) 18%, transparent), transparent 60%)",
  },
  exotic: {
    panel: "linear-gradient(180deg, #0b1220 0%, #1e293b 100%)",
    accent: "#5eead4",
    tone: "var(--teal)",
    chipBg: "#5eead4",
    chipText: "#042f2e",
    heroGlow: "radial-gradient(ellipse at 80% 0%, color-mix(in srgb, var(--teal-wash) 16%, transparent), transparent 60%)",
  },
  failed: {
    panel: "linear-gradient(180deg, #050814 0%, #0b1020 100%)",
    accent: "#a5b4fc",
    tone: "var(--lilac)",
    chipBg: "#e2e8f0",
    chipText: "#0b1020",
    heroGlow: "radial-gradient(ellipse at 80% 0%, color-mix(in srgb, var(--lilac) 16%, transparent), transparent 60%)",
  },
};

export function CaseStoryPage({ id }: { id: keyof typeof stories }) {
  const meta = caseIndex.find((c) => c.id === id)!;
  const story = stories[id];
  const theme = themes[id];
  return (
    <>
      <AlphaHeader />
      <main id="main">
        <section aria-labelledby="case-title" className="relative pt-28 md:pt-36" style={{ background: theme.heroGlow }}>
          <div className="mx-auto max-w-6xl px-5 sm:px-6">
            <nav aria-label="Breadcrumb" className="text-sm text-muted">
              <Link href="/case-studies" className="underline-offset-4 hover:text-foreground hover:underline">
                Case studies
              </Link>
              <span aria-hidden="true"> / </span>
              <span>{meta.kind}</span>
            </nav>
            <p className="mt-6 text-sm font-semibold uppercase tracking-wider" style={{ color: theme.tone }}>
              Case study {meta.n} of 4 · {meta.kind}
            </p>
            <h1
              id="case-title"
              className="mt-3 max-w-4xl text-balance font-[family-name:var(--font-heading)] text-[clamp(1.875rem,4.6vw,3.25rem)] font-extrabold leading-[1.1] tracking-tight"
            >
              {meta.headline}
            </h1>
            <Byline published={caseDates.published.label} updated={caseDates.updated.label} />
            <CaseFacts id={id} accent={theme.tone} />
            <p className="mt-6 max-w-2xl text-pretty text-base leading-relaxed text-foreground">
              This happened during dates the model never saw while learning. We name the stock and the month, and we
              describe the people posting by type, never by account name. One case can&apos;t prove anything, which is
              why the last row above says how often this kind of prediction works overall. We didn&apos;t trade on
              this, and our live diary only started in October 2026.
            </p>
            <CasePosters id={id} accent={theme.tone} />

            <div className="mt-16 max-w-2xl md:mt-20">
              <p className="text-sm font-semibold uppercase tracking-wider" style={{ color: theme.tone }}>
                The same days, told as a story
              </p>
              <h2 className="mt-3 text-balance font-[family-name:var(--font-heading)] text-[clamp(1.75rem,4vw,2.75rem)] font-bold leading-[1.1] tracking-tight">
                {meta.title}
              </h2>
              <p className="mt-4 text-pretty text-lg leading-relaxed text-muted md:text-xl">{story.intro}</p>
            </div>
            <StoryScroller id={id} theme={theme} />
          </div>
        </section>

        <section aria-labelledby="moral-title" className="border-t border-ink/8 py-16 md:py-20">
          <div className="mx-auto max-w-6xl px-5 sm:px-6">
            <p id="moral-title" className="text-sm font-semibold uppercase tracking-wider" style={{ color: theme.tone }}>
              The moral
            </p>
            <p className="mt-4 max-w-4xl text-balance font-[family-name:var(--font-heading)] text-[clamp(1.5rem,3.6vw,2.5rem)] font-bold leading-snug">
              {story.moral}
            </p>
          </div>
        </section>

        <section aria-labelledby="numbers-title" className="border-t border-ink/8 py-16 md:py-20">
          <div className="mx-auto max-w-6xl px-5 sm:px-6">
            <p className="text-sm font-semibold uppercase tracking-wider text-cyan">The numbers</p>
            <h2
              id="numbers-title"
              className="mt-3 max-w-3xl text-balance font-[family-name:var(--font-heading)] text-[clamp(1.75rem,4vw,2.75rem)] font-bold leading-[1.1] tracking-tight"
            >
              The numbers behind this case, and how this kind of call does overall.
            </h2>
            <div className="mt-8">
              <CaseEvidence id={id} />
            </div>
          </div>
        </section>

        <section aria-labelledby="more-title" className="border-t border-ink/8 py-16 md:py-20">
          <div className="mx-auto max-w-6xl px-5 sm:px-6">
            <h2 id="more-title" className="font-[family-name:var(--font-heading)] text-2xl font-bold md:text-3xl">
              All four case studies
            </h2>
            <div className="mt-6">
              <CaseNav current={id} />
            </div>
          </div>
        </section>
      </main>
      <AlphaFooter />
    </>
  );
}
