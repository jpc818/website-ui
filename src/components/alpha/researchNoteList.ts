// Standalone research pages under /research. The research index and the sitemap both read this list.
// updated and isoUpdated are set only when a note changed after it was published.
export const researchNotes: {
  path: string;
  eyebrow: string;
  title: string;
  summary: string;
  published: string;
  isoDate: string;
  updated?: string;
  isoUpdated?: string;
}[] = [
  {
    path: "/research/publication-test",
    eyebrow: "Pre-registration",
    title: "Does publishing a warning change what the stock does?",
    summary:
      "A randomized test, fixed in advance: half of our top drop calls go public the same morning, half only after the outcome is known. It has been running since 30 November 2026.",
    published: "24 November 2026",
    isoDate: "2026-11-24",
    updated: "19 December 2026",
    isoUpdated: "2026-12-19",
  },
  {
    path: "/research/what-didnt-work",
    eyebrow: "Null results",
    title: "What didn't work: four ways of measuring the crowd that added nothing",
    summary:
      "We tried four better measures of the crowd on top of price, news and insider trades. None of them helped, and an early herding result turned out to be a false alarm.",
    published: "24 November 2026",
    isoDate: "2026-11-24",
  },
];
