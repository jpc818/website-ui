import Link from "next/link";
import { founder } from "@/app/site";

export function Byline({
  published,
  updated,
  bio = false,
}: {
  published?: string;
  updated?: string;
  bio?: boolean;
}) {
  return (
    <div className="mt-5 max-w-2xl border-l-2 border-ink/15 pl-4">
      <p className="text-base text-foreground">
        By{" "}
        <Link
          href="/about"
          rel="author"
          className="font-semibold underline decoration-ink/30 underline-offset-4 hover:decoration-foreground"
        >
          {founder.name}
        </Link>
        <span className="text-muted"> · {founder.role}</span>
      </p>
      {(published || updated) && (
        <p className="mt-1 font-mono text-sm text-muted">
          {published && <>Published {published}</>}
          {published && updated && " · "}
          {updated && <>Updated {updated}</>}
        </p>
      )}
      {bio && <p className="mt-2 text-sm leading-relaxed text-muted">{founder.bio}</p>}
    </div>
  );
}
