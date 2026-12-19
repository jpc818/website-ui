"use client";

import { useEffect, useRef, useState } from "react";
import { BarometerArt } from "@/components/alpha/cases/BarometerArt";
import { GoldRushArt } from "@/components/alpha/cases/GoldRushArt";
import { stories, type StoryStep } from "@/components/alpha/cases/stories";
import { WolfArt } from "@/components/alpha/cases/WolfArt";

const arts = { call: GoldRushArt, exotic: BarometerArt, failed: WolfArt };

// The art panel keeps its own fixed night-scene colours (panel, accent, chips) in every site theme.
// tone is the same hue as a theme token, for text and borders that sit on the page itself.
export type StoryTheme = { panel: string; accent: string; tone: string; chipBg: string; chipText: string };

export function StoryScroller({ id, theme }: { id: keyof typeof stories; theme: StoryTheme }) {
  const steps: StoryStep[] = stories[id].steps;
  const Art = arts[id];
  const [active, setActive] = useState(0);
  const itemRefs = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(Number((entry.target as HTMLElement).dataset.step));
        }
      },
      { rootMargin: "-55% 0px -35% 0px" },
    );
    itemRefs.current.forEach((el) => el && observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const step = steps[active];
  const readings = [
    ...step.scores.map((score) => ({ name: score.name, value: score.rank })),
    ...(step.next ? [{ name: "Next 3 days vs the market", value: step.next }] : []),
  ];
  const pips = steps.map((s, i) => (
    <span
      key={s.label}
      className="h-1 rounded-full transition-colors duration-500"
      style={{ background: i <= active ? theme.accent : "rgba(255,255,255,0.18)" }}
    />
  ));
  const pipColumns = { gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` };
  return (
    <div className="relative mt-12 lg:grid lg:grid-cols-[1.4fr_1fr] lg:gap-12">
      <div className="sticky top-16 z-0 -mx-5 h-[52svh] sm:-mx-6 lg:top-[max(6rem,calc(50vh-18rem))] lg:mx-0 lg:h-[min(calc(100vh-8rem),36rem)]">
        <div
          aria-hidden="true"
          className="flex h-full flex-col overflow-hidden border-y border-ink/8 lg:rounded-3xl lg:border"
          style={{ background: theme.panel }}
        >
          <div className="relative min-h-0 flex-1">
            <Art step={active} steps={steps} />
            <div className="absolute inset-x-3 top-3 flex flex-wrap items-start justify-between gap-2 sm:inset-x-4 sm:top-4">
              <p className="rounded-full px-3.5 py-1.5 text-xs font-semibold shadow-lg sm:text-sm" style={{ background: theme.chipBg, color: theme.chipText }}>
                {step.caption}
              </p>
              <div className="hidden flex-col items-end gap-1.5 lg:flex">
                {readings.map((reading) => (
                  <p key={reading.name} className="rounded-full bg-black/70 px-3 py-1 text-xs font-semibold text-white">
                    {reading.name}: <span style={{ color: theme.accent }}>{reading.value}</span>
                  </p>
                ))}
              </div>
            </div>
            <div className="absolute inset-x-4 bottom-3 hidden gap-1.5 lg:grid" style={pipColumns}>
              {pips}
            </div>
          </div>
          {/* Below lg the readings sit in their own strip under the picture, so they never cover words drawn in it.
              The strip keeps one height at every step so the picture does not resize while scrolling. */}
          <div className="bg-[#05070b] px-4 pt-2.5 pb-2 lg:hidden">
            <div className="grid gap-1.5" style={pipColumns}>
              {pips}
            </div>
            <div className="mt-1.5 flex h-9 flex-wrap content-center gap-x-4 text-xs font-semibold leading-[1.125rem] text-white">
              {readings.map((reading) => (
                <p key={reading.name}>
                  {reading.name}: <span style={{ color: theme.accent }}>{reading.value}</span>
                </p>
              ))}
            </div>
          </div>
        </div>
      </div>

      <ol className="relative z-10 pb-[30svh] lg:pb-[30vh]">
        {steps.map((s, i) => (
          <li
            key={s.label}
            ref={(el) => {
              itemRefs.current[i] = el;
            }}
            data-step={i}
            className="flex min-h-[80svh] items-end pb-[6svh] lg:min-h-[80vh] lg:items-center lg:pb-0"
          >
            <div
              className={`rounded-3xl border p-6 shadow-[0_20px_60px_var(--shadow-strong)] transition-colors duration-500 md:p-7 lg:shadow-none ${
                i === active ? "bg-surface lg:bg-surface/95" : "border-ink/8 bg-surface lg:bg-surface/60"
              }`}
              style={i === active ? { borderColor: theme.tone } : undefined}
            >
              <p className="font-mono text-sm" style={{ color: theme.tone }}>
                {String(i + 1).padStart(2, "0")} · {s.label}
              </p>
              <h2 className="mt-2 font-[family-name:var(--font-heading)] text-2xl font-bold leading-tight md:text-3xl">{s.title}</h2>
              <p className="mt-3 text-base leading-relaxed text-muted md:text-lg">{s.body}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
