// The public update log at /changelog, newest first. "Research" entries are things that were done or published;
// "Site" entries are changes to how the site presents them. Add a dated entry whenever a result, a number or a
// claim on the site changes.
export type ChangeKind = "Research" | "Site";

export type ChangeEntry = {
  isoDate: string;
  date: string;
  items: { kind: ChangeKind; text: string; href?: string; linkLabel?: string }[];
};

export const changelog: ChangeEntry[] = [
  {
    isoDate: "2026-12-19",
    date: "19 December 2026",
    items: [
      {
        kind: "Site",
        text: "Rewrote the copy across the site. Each case study now opens with the plain facts (the stock, the dates, the signal, what the model said, what happened and what went wrong) ahead of the illustrated story. Case studies and research notes carry a byline. No result, number or caveat changed.",
        href: "/case-studies",
        linkLabel: "Case studies",
      },
      {
        kind: "Site",
        text: "An AI agent drafted this rewrite at the founder's request, and the About page now says that AI agents help build the site and draft its copy.",
        href: "/about",
        linkLabel: "About",
      },
      {
        kind: "Research",
        text: "Corrected the publication-test page, which still said the test had not started. It has been running since 30 November.",
        href: "/research/publication-test",
        linkLabel: "Publication test",
      },
      { kind: "Site", text: "Added this update log." },
      {
        kind: "Site",
        text: "The research briefing form now asks, optionally, how you heard about us, and the privacy policy says so.",
      },
      {
        kind: "Site",
        text: "Readability fixes: tables turn into stacked cards on phones, chart labels and caveats are larger, and the home page is shorter.",
      },
      { kind: "Site", text: "The site's colours now follow the time of day where you are." },
    ],
  },
  {
    isoDate: "2026-12-01",
    date: "1 December 2026",
    items: [
      {
        kind: "Research",
        text: "The first call from the publication test appeared on the public scoreboard.",
        href: "/scoreboard",
        linkLabel: "Scoreboard",
      },
    ],
  },
  {
    isoDate: "2026-11-30",
    date: "30 November 2026",
    items: [
      {
        kind: "Research",
        text: "The publication test started. From this day, each of the model's top drop calls is assigned by a coin flip to appear on the scoreboard either the same morning or after its three trading days have closed.",
        href: "/research/publication-test",
        linkLabel: "Publication test",
      },
    ],
  },
  {
    isoDate: "2026-11-24",
    date: "24 November 2026",
    items: [
      {
        kind: "Research",
        text: "Published the plan for the publication test before it started, with a SHA-256 fingerprint of the document so it can't be changed quietly.",
        href: "/research/publication-test",
        linkLabel: "Pre-registration",
      },
      {
        kind: "Research",
        text: "Published a note on four ways of measuring the crowd that added nothing, including a herding result that turned out to be a false alarm.",
        href: "/research/what-didnt-work",
        linkLabel: "What didn't work",
      },
      { kind: "Site", text: "Added the public scoreboard.", href: "/scoreboard", linkLabel: "Scoreboard" },
      { kind: "Site", text: "Rewrote the site in plain language, so that it leads with the main ranking result." },
    ],
  },
  {
    isoDate: "2026-11-13",
    date: "13 November 2026",
    items: [
      {
        kind: "Research",
        text: "Published the live diary's counts: how many predictions have been written down, how many have finished, and how many were hard drops.",
        href: "/research#forward",
        linkLabel: "Live diary",
      },
      { kind: "Site", text: "Separated the public research from the invite-only Schwab beta." },
    ],
  },
  {
    isoDate: "2026-11-12",
    date: "12 November 2026",
    items: [
      {
        kind: "Site",
        text: "Moved the prediction game and the replay to the Lab, and the founder's section to the About page. Statistics are now set in a monospaced face, and caveats and disclaimers were made larger.",
      },
    ],
  },
  {
    isoDate: "2026-11-03",
    date: "3 November 2026",
    items: [{ kind: "Research", text: "Published the four case studies.", href: "/case-studies", linkLabel: "Case studies" }],
  },
  {
    isoDate: "2026-11-02",
    date: "2 November 2026",
    items: [
      {
        kind: "Research",
        text: "The live diary as of this date: 49 predictions written down, 34 finished, 2 hard drops. That is too few to grade.",
        href: "/research#forward",
        linkLabel: "Live diary",
      },
    ],
  },
  {
    isoDate: "2026-10-15",
    date: "15 October 2026",
    items: [
      {
        kind: "Research",
        text: "Started the live diary: predictions written down before the outcome is known, and checked three trading days later.",
        href: "/research#forward",
        linkLabel: "Live diary",
      },
    ],
  },
];
