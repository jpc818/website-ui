import type { Metadata } from "next";
import Link from "next/link";
import { AlphaFooter } from "@/components/alpha/AlphaFooter";
import { AlphaHeader } from "@/components/alpha/AlphaHeader";
import { changelog, type ChangeKind } from "@/components/alpha/changelog";
import { JsonLd, pageJsonLd, pageMetadata } from "@/lib/seo";

const path = "/changelog";
const title = "Update log";
const description =
  "A dated log of what changed in jargAI's research and on this site: when the live diary and the publication test started, what was published, and what was corrected.";

export const metadata: Metadata = pageMetadata({ title, description, path });

const kindTone: Record<ChangeKind, string> = {
  Research: "border-accent/40 text-accent",
  Site: "border-ink/15 text-muted",
};

export default function ChangelogPage() {
  return (
    <>
      <JsonLd data={pageJsonLd({ path, name: title, description, dateModified: changelog[0].isoDate })} />
      <AlphaHeader />
      <main id="main">
        <section aria-labelledby="changelog-title" className="pt-32 pb-20 md:pt-40 md:pb-28">
          <div className="mx-auto max-w-3xl px-5 sm:px-6">
            <p className="text-sm font-semibold uppercase tracking-wider text-cyan">Update log</p>
            <h1
              id="changelog-title"
              className="mt-3 text-balance font-[family-name:var(--font-heading)] text-[clamp(2.25rem,6vw,3.5rem)] font-extrabold leading-[1.1] tracking-tight"
            >
              What changed, and when.
            </h1>
            <div className="mt-5 space-y-4 text-pretty text-lg leading-relaxed text-muted">
              <p>
                This log lists changes to the research and to the site, newest first. &ldquo;Research&rdquo; entries
                are things we did or published. &ldquo;Site&rdquo; entries are changes to how the site presents
                them.
              </p>
              <p className="text-base">
                It lists the main changes, not every edit. Dates before this log was added on 19 December 2026 come
                from the site&apos;s revision history and from the dates on the research itself.
              </p>
            </div>

            <ol className="mt-12 space-y-10 border-l border-ink/15 pl-6 md:pl-8">
              {changelog.map((entry) => (
                <li key={entry.isoDate} className="relative">
                  <span
                    aria-hidden="true"
                    className="absolute top-2 -left-[1.8rem] h-2.5 w-2.5 rounded-full bg-accent md:-left-[2.3rem]"
                  />
                  <h2 className="font-mono text-base font-semibold text-foreground">
                    <time dateTime={entry.isoDate}>{entry.date}</time>
                  </h2>
                  <ul className="mt-3 space-y-4">
                    {entry.items.map((item) => (
                      <li key={item.text} className="text-base leading-relaxed text-muted">
                        <span
                          className={`mr-2 inline-block rounded-full border px-2.5 py-0.5 align-middle text-xs font-semibold ${kindTone[item.kind]}`}
                        >
                          {item.kind}
                        </span>
                        {item.text}
                        {item.href && (
                          <>
                            {" "}
                            <Link
                              href={item.href}
                              className="font-semibold whitespace-nowrap text-accent underline decoration-accent/40 underline-offset-4 hover:decoration-accent"
                            >
                              {item.linkLabel} →
                            </Link>
                          </>
                        )}
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ol>

            <p className="mt-12 max-w-[70ch] text-base leading-relaxed text-muted">
              If something on the site looks out of date or wrong, email{" "}
              <a
                href="mailto:contact@jarg.ai"
                className="font-semibold text-accent underline decoration-accent/40 underline-offset-4 hover:decoration-accent"
              >
                contact@jarg.ai
              </a>
              .
            </p>
          </div>
        </section>
      </main>
      <AlphaFooter />
    </>
  );
}
