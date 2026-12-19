import type { Metadata } from "next";
import { AlphaFooter } from "@/components/alpha/AlphaFooter";
import { AlphaHeader } from "@/components/alpha/AlphaHeader";
import { DropDeciles } from "@/components/alpha/CaseEvidence";
import { CaseNav } from "@/components/alpha/cases/CaseNav";
import { Byline } from "@/components/alpha/Byline";
import { caseIndexJsonLd } from "@/components/alpha/cases/caseJsonLd";
import { caseDates } from "@/components/alpha/cases/stories";
import { JsonLd, pageMetadata } from "@/lib/seo";

const path = "/case-studies";
const title = "Case studies";
const description =
  "Four real cases from 2025, on dates the model never saw while learning: Opendoor, BigBear.ai, Nuburu and Beyond Meat. Each gives the plain facts first and how often that kind of prediction works overall, because one case can't prove anything.";

export const metadata: Metadata = pageMetadata({ title, description, path });

export default function CaseStudies() {
  return (
    <>
      <JsonLd data={caseIndexJsonLd(title, description)} />
      <AlphaHeader />
      <main id="main">
        <section aria-labelledby="cases-title" className="pt-28 pb-16 md:pt-36 md:pb-20">
          <div className="mx-auto max-w-6xl px-5 sm:px-6">
            <p className="text-sm font-semibold uppercase tracking-wider text-cyan">Case studies</p>
            <h1
              id="cases-title"
              className="mt-3 max-w-3xl text-balance font-[family-name:var(--font-heading)] text-[clamp(2.25rem,6vw,4rem)] font-extrabold leading-[1.05] tracking-tight"
            >
              Four cases from 2025, each with its overall hit rate.
            </h1>
            <Byline published={caseDates.published.label} updated={caseDates.updated.label} bio />
            <p className="mt-6 max-w-2xl text-pretty text-lg leading-relaxed text-muted md:text-xl">
              Opendoor in July, BigBear.ai in February, and Nuburu and Beyond Meat in October. All four come from a
              period the model never saw while it was learning. We picked them because they show how it works,
              including one where the drop warning was wrong three days running before it was right.
            </p>
            <p className="mt-4 max-w-2xl text-pretty text-base leading-relaxed text-foreground md:text-lg">
              Four hand-picked cases can&apos;t prove anything, so each card says how often that kind of prediction
              works overall, and the chart below the cards covers every prediction the model made in the period. Each
              page opens with the plain facts, including what the model got wrong, and then tells the same days as
              an illustrated story. We describe the people posting but never name them, and these aren&apos;t trades
              we made.
            </p>
            <div className="mt-10">
              <CaseNav heading="h2" />
            </div>
            <DropDeciles />
          </div>
        </section>
      </main>
      <AlphaFooter />
    </>
  );
}
