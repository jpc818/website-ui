import type { Metadata, Viewport } from "next";
import { Caveat, DM_Sans, IBM_Plex_Mono, Manrope } from "next/font/google";
import Script from "next/script";
import { CookieBanner } from "@/components/CookieBanner";
import { ThemeClock } from "@/components/ThemeClock";
import {
  activeGoogleAnalyticsId,
  activeGoogleSiteVerification,
  siteDescription,
  siteTitle,
  siteUrl,
} from "@/app/site";
import { consentBootstrap } from "@/lib/consent";
import { THEME_CHROME, themeBootstrap } from "@/lib/theme";
import { TIMEZONE_POINTS } from "@/lib/timezones";
import "./globals.css";

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
});

const manrope = Manrope({
  variable: "--font-heading",
  subsets: ["latin"],
});

const caveat = Caveat({
  variable: "--font-hand",
  subsets: ["latin"],
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: siteTitle,
    template: "%s · jargAI",
  },
  description: siteDescription,
  applicationName: "jargAI",
  keywords: [
    "jargAI",
    "quantitative research",
    "crowd behavior research",
    "US equities",
    "crowd behavior",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    siteName: "jargAI",
    title: siteTitle,
    description: siteDescription,
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: siteTitle,
    description: siteDescription,
  },
  robots: { index: true, follow: true },
  ...(activeGoogleSiteVerification()
    ? { verification: { google: activeGoogleSiteVerification() } }
    : {}),
};

// The night values, for browsers without JavaScript. themeBootstrap and globals.css replace both per theme.
export const viewport: Viewport = {
  themeColor: THEME_CHROME.night,
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  const gaId = activeGoogleAnalyticsId();
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${dmSans.variable} ${manrope.variable} ${caveat.variable} ${plexMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBootstrap(TIMEZONE_POINTS) }} />
      </head>
      <body className="min-h-full flex flex-col">
        <ThemeClock />
        {gaId ? <CookieBanner /> : null}
        {children}
      </body>
      {gaId ? (
        <>
          <Script
            id="google-consent"
            strategy="beforeInteractive"
            dangerouslySetInnerHTML={{
              __html: consentBootstrap(gaId, process.env.NODE_ENV === "development"),
            }}
          />
          <Script id="google-tag" strategy="afterInteractive" src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`} />
        </>
      ) : null}
    </html>
  );
}
