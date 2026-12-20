import type { Metadata } from "next";
import { CaseStoryPage } from "@/components/alpha/cases/CaseStoryPage";
import { caseStudyJsonLd } from "@/components/alpha/cases/caseJsonLd";
import { JsonLd, pageMetadata } from "@/lib/seo";

const path = "/case-studies/exotic";
const title = "Case study: Nuburu, October 2025";
const description =
  "Nuburu (BURU) in October 2025. jargAI's drop and rise scores both reached the top 1% on the same day, and the stock fell 30% behind the S&P 500 in three days. The rule was written after looking at the data and covers only 53 cases, 44 of which moved 10% or more either way.";

export const metadata: Metadata = pageMetadata({ title, description, path });

export default function ExoticCase() {
  return (
    <>
      <JsonLd data={caseStudyJsonLd("exotic", title, description)} />
      <CaseStoryPage id="exotic" />
    </>
  );
}
