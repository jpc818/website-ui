import type { Metadata } from "next";
import { CaseStoryPage } from "@/components/alpha/cases/CaseStoryPage";
import { caseStudyJsonLd } from "@/components/alpha/cases/caseJsonLd";
import { JsonLd, pageMetadata } from "@/lib/seo";

const path = "/case-studies/failed";
const title = "Case study: Beyond Meat, October 2025";
const description =
  "Beyond Meat (BYND) in October 2025. jargAI's drop warning fired three days in a row while the stock beat the market by 494%, 251% and 23%. It fired again on the fourth day, and the stock then fell 65% behind the market.";

export const metadata: Metadata = pageMetadata({ title, description, path });

export default function FailedCase() {
  return (
    <>
      <JsonLd data={caseStudyJsonLd("failed", title, description)} />
      <CaseStoryPage id="failed" />
    </>
  );
}
