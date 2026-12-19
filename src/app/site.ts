export const siteUrl = "https://jarg.ai";

// Private beta: Google sign-in, then the app's own allowlist; everyone else sees a "private beta" page.
export const productUrl = "https://social-alpha-dashboard-686349754225.us-central1.run.app";
// Every link to the product goes through this page first, so nobody meets Google sign-in without knowing who it's for.
export const betaPath = "/beta";
export const betaLabel = "Beta sign-in";

// Public Google tags. Both are visible in the page source.
// Measurement ID looks like G-XXXXXXXXXX. Search Console can be the meta-tag token, or the DNS value with the google-site-verification= prefix.
export const googleAnalyticsId = "G-4Z7PFQ452F";
export const googleSiteVerification = "google-site-verification=_Pirjt1jLgXnIHAEBDvzrQAogbAotqo9rI6nLktHbno";

const measurementId = /^G-[A-Z0-9]+$/;

export function activeGoogleAnalyticsId() {
  const id = googleAnalyticsId.trim();
  return measurementId.test(id) ? id : "";
}

export function activeGoogleSiteVerification() {
  const token = googleSiteVerification
    .trim()
    .replace(/^google-site-verification=/i, "");
  if (!token || /[\s<>"'=]/.test(token)) return "";
  return token;
}

// Fill these in to show proof of who is behind the work in the About section. Nothing renders while they are null.
export const founder: {
  name: string;
  role: string;
  // One or two sentences for bylines. Every fact in it is also on the About page.
  bio: string;
  linkedinUrl: string | null;
  credential: string | null;
  photo: { src: string; alt: string } | null;
} = {
  name: "Jaron Clinton",
  role: "Founder, jargAI",
  bio: "Jaron is a cloud architect who designs and runs the systems that let AI agents do real work. Before that came business school and its finance club, a startup, and Discount Tire. jargAI is his own project, built on his own time with public data.",
  linkedinUrl: null,
  credential: "Cloud architect · builds agentic AI systems",
  photo: null,
};

export const siteTitle = "jargAI — A research company studying crowd behavior";

export const siteDescription =
  "jargAI models how online crowds behave around US stocks and publishes what holds up on data the models never saw. The research is public. Nothing on this site is investment advice.";
