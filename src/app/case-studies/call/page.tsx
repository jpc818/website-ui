import type { Metadata } from "next";
import { CaseStoryPage } from "@/components/alpha/cases/CaseStoryPage";
import { caseStudyJsonLd } from "@/components/alpha/cases/caseJsonLd";
import { JsonLd, pageMetadata } from "@/lib/seo";

const path = "/case-studies/call";
const title = "Case study: BigBear.ai, February 2025";
const description =
  "BigBear.ai (BBAI) in February 2025. Four people posting put jargAI's rise score in its top 0.5%, and the stock beat the S&P 500 by 17% in three days. Three days earlier the model had passed on an 84% rise. Of the 250 highest rise scores, 158 did worse than the market.";

export const metadata: Metadata = pageMetadata({ title, description, path });

export default function CallCase() {
  return (
    <>
      <JsonLd data={caseStudyJsonLd("call", title, description)} />
      <CaseStoryPage id="call" />
    </>
  );
}
