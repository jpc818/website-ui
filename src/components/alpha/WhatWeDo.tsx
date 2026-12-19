import { evalTargets } from "@/components/alpha/results";
import { SectionHeading } from "@/components/alpha/SectionHeading";

const holdout = evalTargets[0].holdout.scores;

const lenses = [
  {
    name: "Finances",
    question: "What is the company worth?",
    verdict: "Useful, but slow. By the time it's public, everyone already knows.",
    ours: false,
  },
  {
    name: "Mood",
    question: "How do people feel?",
    verdict: "Feelings often don't turn into action. When we tested the tone of posts, it didn't help at all.",
    ours: false,
  },
  {
    name: "Behavior",
    question: "What will people do next?",
    verdict:
      "Who shows up, when, whether they've been right before, and whether they seem to be working together. It's our bet, not a proven result. So far it adds only a little on top of price and news.",
    ours: true,
  },
];

const points = [
  {
    name: "What we study",
    body: "US stocks over the next few trading days. The market is our first test because it's tough to predict and the results are public.",
  },
  {
    name: "What we look at",
    body: "What people online are doing around a stock, plus the price, the news, and trades by company insiders. Some online buzz is fake, so we treat coordinated posting as a warning sign.",
  },
  {
    name: "How we check ourselves",
    body: "We test the model only on dates it never saw while learning. Since October 2026 we've also kept a diary of predictions written down before the outcome. It's too new to grade yet.",
  },
];

export function WhatWeDo() {
  return (
    <section id="what" aria-labelledby="what-title" className="border-t border-ink/8 py-20 md:py-28">
      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        <SectionHeading
          id="what-title"
          eyebrow="What we do"
          title="We ask whether the crowd tells you something the stock price doesn't."
        >
          We&apos;re finding out in public. So far the answer is &ldquo;a little&rdquo;: adding online chatter to
          price, news and insider trades moves the score from{" "}
          <span className="font-mono tabular-nums">{holdout.public.auc.toFixed(3)}</span> to{" "}
          <span className="font-mono tabular-nums">{holdout.public_plus_social.auc.toFixed(3)}</span> on our final
          test, and doesn&apos;t move it in the five practice rounds before it.
        </SectionHeading>
        <p className="mt-4 max-w-2xl text-pretty text-lg leading-relaxed text-muted md:text-xl">
          Two people can feel the same way about a stock and do opposite things with it. That&apos;s why the model
          is built on what people do: who posts, when, and how their earlier calls turned out. We think it&apos;s
          the better bet, and the three cards below say how each approach has tested so far.
        </p>

        <div id="approach" className="mt-12 grid scroll-mt-24 gap-5 md:grid-cols-3">
          {lenses.map((lens) => (
            <article
              key={lens.name}
              className={`rounded-3xl border p-7 md:p-8 ${
                lens.ours
                  ? "border-cyan/40 bg-gradient-to-b from-cyan-wash/10 to-surface shadow-[0_0_60px_-20px] shadow-cyan/40"
                  : "border-ink/8 bg-surface"
              }`}
            >
              <p className={`text-sm font-semibold uppercase tracking-wider ${lens.ours ? "text-cyan" : "text-muted"}`}>
                {lens.ours ? "What we model" : "What we don't"}
              </p>
              <h3 className="relative mt-3 inline-block font-[family-name:var(--font-heading)] text-2xl font-bold md:text-3xl">
                {lens.name}
                {!lens.ours && (
                  <span
                    aria-hidden="true"
                    className="strike absolute inset-x-0 top-1/2 h-[3px] -translate-y-1/2 rounded-full bg-accent"
                  />
                )}
              </h3>
              <p className={`mt-4 text-lg font-medium ${lens.ours ? "text-foreground" : "text-muted"}`}>
                &ldquo;{lens.question}&rdquo;
              </p>
              <p className="mt-3 text-base leading-relaxed text-muted">{lens.verdict}</p>
            </article>
          ))}
        </div>

        <dl className="mt-10 grid gap-x-10 gap-y-6 md:grid-cols-3">
          {points.map((point) => (
            <div key={point.name}>
              <dt className="font-[family-name:var(--font-heading)] text-lg font-bold">{point.name}</dt>
              <dd className="mt-2 text-base leading-relaxed text-muted">{point.body}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
