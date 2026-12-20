import Link from "next/link";

export function LabTeaser() {
  return (
    <section aria-label="Lab" className="border-t border-ink/8 py-10 md:py-12">
      <p className="mx-auto max-w-6xl px-5 text-lg leading-relaxed text-muted sm:px-6">
        Three interactive demos, including a game that tries to guess your next tap, are in the Lab, along with
        the math behind crowd patterns and the game of who to follow.{" "}
        <Link
          href="/lab"
          className="font-semibold text-accent underline decoration-accent/40 underline-offset-4 hover:decoration-accent"
        >
          Go to the Lab →
        </Link>
      </p>
    </section>
  );
}
