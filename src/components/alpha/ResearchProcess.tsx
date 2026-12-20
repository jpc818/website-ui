import Link from "next/link";
import { scenarios } from "@/components/alpha/simulation";

const signedPct = (n: number) => `${n < 0 ? "−" : "+"}${Math.abs(n).toFixed(2)}%`;
const fair = scenarios.tested.books.long_crash_filter;
const peeking = scenarios.peeking.books.long_crash_filter;

const link = "font-semibold text-accent underline decoration-accent/40 underline-offset-4 hover:decoration-accent";

const decisions = [
  {
    name: "Tone turned out not to matter",
    body: (
      <>
        We expected the tone of posts and headlines to matter. We took it out and re-ran four tests on about 25,000
        cases. In three the score moved by about 0.001 or less, and in the fourth the model did slightly better
        without it.
      </>
    ),
    href: "/research#rigor",
    label: "The four tests",
  },
  {
    name: "An early herding result was a false alarm",
    body: (
      <>
        Our first measure of posts triggering more posts looked promising: the stocks with the highest readings
        dropped 29% of the time, against 13% for the lowest. It was counting one author&apos;s cross-posts as a
        crowd, and reading the forums&apos; daily rhythm as herding. After we counted each author once per stock per
        six hours and allowed for the rhythm, the typical stock showed almost none of it, and the gap turned out to
        be mostly volatility.
      </>
    ),
    href: "/research/what-didnt-work",
    label: "What didn't work",
  },
  {
    name: "We measured how much a backtest flatters itself",
    body: (
      <>
        We ran the same practice portfolio twice. With the model allowed to study the days it then traded, it
        averaged <span className="font-mono tabular-nums">{signedPct(peeking.meanExcessPct)}</span> per trade over
        the market. With the model locked beforehand it averaged{" "}
        <span className="font-mono tabular-nums">{signedPct(fair.meanExcessPct)}</span>, with a likely range of{" "}
        <span className="font-mono tabular-nums">{signedPct(fair.ciPct[0])}</span> to{" "}
        <span className="font-mono tabular-nums">{signedPct(fair.ciPct[1])}</span>, which includes zero.
      </>
    ),
    href: "/research#tool",
    label: "The practice portfolios",
  },
];

export function ResearchProcess() {
  return (
    <section aria-labelledby="process-title" className="border-t border-ink/8 py-14 md:py-20">
      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        <p className="text-sm font-semibold uppercase tracking-wider text-cyan">Research process</p>
        <h2
          id="process-title"
          className="mt-3 max-w-3xl text-balance font-[family-name:var(--font-heading)] text-[clamp(1.5rem,3.5vw,2.25rem)] font-bold leading-[1.2] tracking-tight"
        >
          We only test on dates the model never saw, and we publish what didn&apos;t work.
        </h2>
        <p className="mt-4 max-w-2xl text-pretty text-lg leading-relaxed text-muted">
          Three examples from the work so far, with the numbers behind each.
        </p>
        <ul className="mt-8 grid gap-5 md:grid-cols-3">
          {decisions.map((item) => (
            <li key={item.name} className="flex flex-col rounded-3xl border border-ink/8 bg-surface p-6 md:p-7">
              <h3 className="font-[family-name:var(--font-heading)] text-xl font-bold leading-tight">{item.name}</h3>
              <p className="mt-3 flex-1 text-base leading-relaxed text-muted">{item.body}</p>
              <Link href={item.href} className={`mt-4 text-sm ${link}`}>
                {item.label} →
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-base">
          <Link href="/research#rigor" className={link}>
            How we test, and what we can&apos;t claim →
          </Link>
          <Link href="/changelog" className={link}>
            Update log →
          </Link>
          <Link
            href="/about"
            className="font-semibold text-muted underline decoration-ink/30 underline-offset-4 hover:text-foreground"
          >
            Who runs jargAI →
          </Link>
        </p>
      </div>
    </section>
  );
}
