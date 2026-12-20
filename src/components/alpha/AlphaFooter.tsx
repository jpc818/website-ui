import { CookieSettings } from "@/components/CookieBanner";
import { HomeLogoLink } from "@/components/alpha/HomeLogoLink";

// Padded so each link is a 40px-tall tap target.
const footerLink = "inline-flex min-h-10 items-center px-2 underline underline-offset-2 hover:text-foreground";

export function AlphaFooter() {
  return (
    <footer className="border-t border-ink/8 py-10">
      <div className="mx-auto max-w-6xl px-5 text-base text-muted sm:px-6">
        <div className="flex flex-col items-center justify-between gap-3 md:flex-row">
          <HomeLogoLink className="text-lg text-foreground" />
          <p>Predicting what people do next.</p>
          <p>
            &copy; {new Date().getFullYear()} jargAI &middot; Jargai Labs LLC
          </p>
        </div>
        <nav aria-label="Site" className="-mx-2 mt-4 flex flex-wrap justify-center gap-x-2 text-sm md:justify-start">
          {[
            { href: "/research", label: "Research" },
            { href: "/scoreboard", label: "Scoreboard" },
            { href: "/case-studies", label: "Case studies" },
            { href: "/about", label: "About" },
            { href: "/lab", label: "Lab" },
            { href: "/changelog", label: "Update log" },
          ].map((link) => (
            <a key={link.href} href={link.href} className={footerLink}>
              {link.label}
            </a>
          ))}
        </nav>
        <nav aria-label="Legal" className="-mx-2 flex flex-wrap justify-center gap-x-2 text-sm md:justify-start">
          <a href="/privacy" className={footerLink}>
            Privacy
          </a>
          <a href="/terms" className={footerLink}>
            Terms
          </a>
          <CookieSettings className={footerLink} />
          <a href="mailto:contact@jarg.ai" className={footerLink}>
            contact@jarg.ai
          </a>
        </nav>
        <p className="mt-3 text-center text-sm leading-relaxed text-muted md:text-left">
          The research is public. Nothing on this site is financial, legal, tax, or other professional advice, or an
          offer or solicitation. jargAI doesn&apos;t manage money for other people.
        </p>
      </div>
    </footer>
  );
}
