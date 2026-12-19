"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import { howSteps as steps } from "@/components/alpha/howSteps";

// Theme tokens from globals.css, so the scenes follow the palette.
const CYAN = "var(--cyan)";
const AMBER = "var(--accent)";
const INDIGO = "var(--indigo)";
const RED = "var(--danger)";
const MUTED = "var(--muted)";
const INK = "var(--foreground)";
const LINE = "var(--ink)";
const SURFACE = "var(--surface)";
const CYAN_WELL = "color-mix(in srgb, var(--cyan) 7.5%, var(--background))";

const VIEW_WIDTH = 400;
const VIEW_HEIGHT = 300;

// `big` is the phone and tablet drawing. Each step has its own picture there, drawn at roughly three quarters
// scale on a 375px screen, so every label is set at 14.5 units or more to land at 11px or larger.
type SceneProps = { on: boolean; big?: boolean };
const BIG_LABEL = 14.5;

const delay = (seconds: number): CSSProperties => ({ transitionDelay: `${seconds}s` });

const DESKTOP_QUERY = "(min-width: 1024px)";
const subscribeDesktop = (onChange: () => void) => {
  const query = window.matchMedia(DESKTOP_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};

function Scene({ on, children }: { on: boolean; children: ReactNode }) {
  return (
    <g className="story-scene" data-on={on}>
      {children}
    </g>
  );
}

function Chip({ x, y, text, color = MUTED, anchor = "middle", big = false }: { x: number; y: number; text: string; color?: string; anchor?: "start" | "middle" | "end"; big?: boolean }) {
  const width = big ? text.length * 8.3 + 22 : text.length * 6.4 + 18;
  const height = big ? 26 : 20;
  const wanted = anchor === "middle" ? x - width / 2 : anchor === "end" ? x - width : x;
  const left = Math.max(2, Math.min(VIEW_WIDTH - 2 - width, wanted));
  return (
    <g>
      <rect x={left} y={y - height / 2 - 1} width={width} height={height} rx={height / 2} fill={SURFACE} stroke={color} strokeOpacity={0.5} />
      <text x={left + width / 2} y={y + (big ? 4 : 3)} textAnchor="middle" fontSize={big ? BIG_LABEL : 11} fontWeight="600" fill={color}>
        {text}
      </text>
    </g>
  );
}

const sources = ["Forums", "Social", "Video", "News", "Reviews"];

function CollectScene({ on, big }: SceneProps) {
  const hubY = big ? 138 : 150;
  const hubX = big ? 318 : 306;
  const hubR = big ? 50 : 42;
  const box = big ? { x: 6, width: 112, height: 38 } : { x: 16, width: 88, height: 32 };
  const boxRight = box.x + box.width;
  return (
    <Scene on={on}>
      {sources.map((name, s) => {
        const cy = 46 + s * 52;
        const path = `M${boxRight},${cy} C200,${cy} 205,${hubY} ${hubX - hubR - 2},${hubY}`;
        return (
          <g key={name}>
            <rect x={box.x} y={cy - box.height / 2} width={box.width} height={box.height} rx="9" fill={SURFACE} stroke={LINE} strokeOpacity="0.18" />
            <text x={box.x + box.width / 2} y={cy + (big ? 5 : 4)} textAnchor="middle" fontSize={big ? 15.5 : 12} fontWeight="600" fill={INK}>
              {name}
            </text>
            <path d={path} fill="none" stroke={LINE} strokeOpacity="0.12" strokeDasharray="3 5" />
            {[0, 1, 2].map((k) => (
              <rect key={k} x="-3.5" y="-4.5" width="7" height="9" rx="1.5" fill={INK} opacity="0.9">
                <animateMotion dur="2.6s" begin={`${-(k * 0.87 + s * 0.41)}s`} repeatCount="indefinite" path={path} />
              </rect>
            ))}
          </g>
        );
      })}
      <circle cx={hubX} cy={hubY} r={hubR} fill="none" stroke={CYAN} strokeOpacity="0.5">
        <animate attributeName="r" values={`${hubR};${hubR + 18}`} dur="2s" repeatCount="indefinite" />
        <animate attributeName="stroke-opacity" values="0.5;0" dur="2s" repeatCount="indefinite" />
      </circle>
      <circle cx={hubX} cy={hubY} r={hubR} fill={CYAN_WELL} stroke={CYAN} strokeWidth="1.5" />
      <text x={hubX} y={big ? hubY + 5 : hubY - 4} textAnchor="middle" fontSize={big ? 15.5 : 12} fontWeight="700" fill={CYAN}>
        Collectors
      </text>
      <text x={hubX} y={big ? hubY + hubR + 36 : hubY + 12} textAnchor="middle" fontSize={big ? BIG_LABEL : 10} fill={MUTED}>
        APIs + methods
      </text>
    </Scene>
  );
}

const lanes = [
  { y: 60, color: CYAN, label: "Human", count: 5, end: 372 },
  { y: 150, color: INDIGO, label: "Good bot", count: 3, end: 372 },
  { y: 240, color: RED, label: "Bad bot", count: 3, end: 330 },
];

function FilterScene({ on, big }: SceneProps) {
  const mid = 150;
  const gateTop = 108;
  const gateBottom = 192;
  const scan = `${gateTop + 6};${gateBottom - 6};${gateTop + 6}`;
  return (
    <Scene on={on}>
      {lanes.map((lane) => {
        const ly = lane.y;
        const path = `M8,${mid} L188,${mid} C248,${mid} 248,${ly} 308,${ly} L${lane.end},${ly}`;
        return (
          <g key={lane.label}>
            <path d={path} fill="none" stroke={lane.color} strokeOpacity="0.18" strokeWidth="1.5" />
            {Array.from({ length: lane.count }, (_, k) => {
              const begin = `${-(k * (3 / lane.count) + lane.y / 100)}s`;
              // A grey dot hides at the gate to show the lane's colour underneath. Animating fill itself can't take a CSS variable.
              return (
                <g key={k}>
                  <animateMotion dur="3s" begin={begin} repeatCount="indefinite" path={path} />
                  {lane.color === RED && (
                    <animate attributeName="opacity" values="1;1;0" keyTimes="0;0.86;1" dur="3s" begin={begin} repeatCount="indefinite" />
                  )}
                  <circle r="4.5" fill={lane.color} />
                  <circle r="4.5" fill={MUTED}>
                    <animate attributeName="opacity" values="1;0" keyTimes="0;0.5" calcMode="discrete" dur="3s" begin={begin} repeatCount="indefinite" />
                  </circle>
                </g>
              );
            })}
            <Chip x={316} y={ly - (big ? 25 : 20)} text={lane.label} color={lane.color} anchor="start" big={big} />
          </g>
        );
      })}
      <g transform="translate(346 240)" stroke={RED} strokeWidth="2.5" strokeLinecap="round">
        <line x1="-7" y1="-7" x2="7" y2="7" />
        <line x1="7" y1="-7" x2="-7" y2="7" />
      </g>
      <rect x="174" y={gateTop} width="28" height={gateBottom - gateTop} rx="8" fill={CYAN_WELL} stroke={CYAN} strokeWidth="1.5" />
      <line x1="178" x2="198" stroke={CYAN} strokeWidth="2">
        <animate attributeName="y1" values={scan} dur="1.6s" repeatCount="indefinite" />
        <animate attributeName="y2" values={scan} dur="1.6s" repeatCount="indefinite" />
      </line>
      <Chip x={188} y={gateTop - (big ? 20 : 16)} text="Bot check" color={CYAN} big={big} />
    </Scene>
  );
}

function Warehouse({ big }: { big?: boolean }) {
  const top = 140;
  const bottom = 250;
  const rowGap = (bottom - top - 30) / 5;
  return (
    <g>
      <path d={`M110,${top} L110,${bottom} A90,18 0 0 0 290,${bottom} L290,${top}`} fill="color-mix(in srgb, var(--cyan) 4.5%, var(--background))" stroke={CYAN} strokeOpacity="0.55" strokeWidth="1.5" />
      <ellipse cx="200" cy={top} rx="90" ry="18" fill="color-mix(in srgb, var(--cyan) 5.5%, var(--surface))" stroke={CYAN} strokeOpacity="0.8" strokeWidth="1.5" />
      {[0, 1, 2, 3, 4].map((r) => {
        const y = Math.round(top + 32 + r * rowGap);
        return (
          <line key={r} x1="128" x2="272" y1={y} y2={y} stroke={CYAN} strokeWidth="5" strokeLinecap="round" opacity="0.15">
            <animate attributeName="opacity" values="0.12;0.85;0.12" dur="2.5s" begin={`${r * 0.5}s`} repeatCount="indefinite" />
          </line>
        );
      })}
      <text x="200" y={bottom + 40} textAnchor="middle" fontSize={big ? 15.5 : 12} fontWeight="700" fill={INK}>
        Data warehouse
      </text>
    </g>
  );
}

const drops = [
  { x: 150, color: CYAN },
  { x: 176, color: INDIGO },
  { x: 200, color: CYAN },
  { x: 224, color: CYAN },
  { x: 250, color: INDIGO },
  { x: 188, color: CYAN },
];
const tags = [
  { x: 70, y: 46, text: "who" },
  { x: 150, y: 26, text: "when" },
  { x: 250, y: 26, text: "how fast" },
  { x: 330, y: 46, text: "human?" },
];

function StoreScene({ on, big }: SceneProps) {
  const fall = "M0,50 L0,138";
  return (
    <Scene on={on}>
      {tags.map((tag, i) => (
        <g key={tag.text} className="story-pop" style={delay(0.15 + i * 0.12)}>
          <Chip x={tag.x} y={tag.y} text={tag.text} color={AMBER} big={big} />
        </g>
      ))}
      {drops.map((drop, i) => (
        <circle key={i} cx={drop.x} cy="0" r="5" fill={drop.color}>
          <animateMotion dur="1.8s" begin={`${-i * 0.3}s`} repeatCount="indefinite" path={fall} />
          <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.15;0.8;1" dur="1.8s" begin={`${-i * 0.3}s`} repeatCount="indefinite" />
        </circle>
      ))}
      <Warehouse big={big} />
    </Scene>
  );
}

const streams = [
  { from: [58, 52], c1: [100, 80], c2: [90, 170], to: [112, 180], color: AMBER, label: "Telemetry", x: 58, y: 40 },
  { from: [58, 262], c1: [90, 262], c2: [96, 226], to: [112, 222], color: INK, label: "Offline data", x: 62, y: 276 },
  { from: [340, 52], c1: [300, 80], c2: [310, 170], to: [288, 180], color: CYAN, label: "Other sources", x: 340, y: 40 },
];

function EnrichScene({ on, big }: SceneProps) {
  return (
    <Scene on={on}>
      {streams.map((stream, i) => {
        const [p0, p1, p2, p3] = [stream.from, stream.c1, stream.c2, stream.to].map(([x, y]) => `${x},${y}`);
        return (
          <g key={stream.label}>
            <path d={`M${p0} C${p1} ${p2} ${p3}`} fill="none" stroke={stream.color} strokeWidth="3" strokeLinecap="round" strokeDasharray="6 9" opacity="0.9">
              <animate attributeName="stroke-dashoffset" from="30" to="0" dur="0.9s" repeatCount="indefinite" />
            </path>
            <g className="story-pop" style={delay(0.1 + i * 0.15)}>
              <Chip x={stream.x} y={big && stream.y > 150 ? stream.y - 8 : stream.y} text={stream.label} color={stream.color} big={big} />
            </g>
          </g>
        );
      })}
      <Warehouse big={big} />
    </Scene>
  );
}

const sigmoid = (z: number) => 1 / (1 + Math.exp(-z));
const noise = (i: number) => {
  const v = Math.sin(i * 12.9898) * 43758.5453;
  return Math.round((v - Math.floor(v)) * 1000) / 1000;
};
const curveY = (x: number) => 250 - 200 * sigmoid((x - 210) / 26);
const regressionPoints = Array.from({ length: 30 }, (_, i) => {
  const x = 48 + i * 11;
  const acted = noise(i) < sigmoid((x - 210) / 26);
  return { x, y: Math.round((acted ? 50 : 246) + (noise(i + 99) - 0.5) * 18), acted };
});

function ModelScene({ on, big }: SceneProps) {
  const curve = Array.from({ length: 68 }, (_, i) => {
    const x = 40 + i * 5;
    return `${i === 0 ? "M" : "L"}${x},${curveY(x).toFixed(1)}`;
  }).join(" ");
  return (
    <Scene on={on}>
      <line x1="40" y1="262" x2="376" y2="262" stroke={LINE} strokeOpacity="0.25" />
      <line x1="40" y1="30" x2="40" y2="262" stroke={LINE} strokeOpacity="0.25" />
      {big ? (
        <>
          <text x="60" y="55" fontSize={BIG_LABEL} fontWeight="600" fill={AMBER}>acted</text>
          <text x="372" y="250" textAnchor="end" fontSize={BIG_LABEL} fontWeight="600" fill={MUTED}>didn&apos;t</text>
        </>
      ) : (
        <>
          <text x="34" y="54" textAnchor="end" fontSize="10" fill={AMBER}>acted</text>
          <text x="34" y="250" textAnchor="end" fontSize="10" fill={MUTED}>didn&apos;t</text>
        </>
      )}
      <text x="376" y={big ? 282 : 280} textAnchor="end" fontSize={big ? BIG_LABEL : 10} fill={MUTED}>pattern strength →</text>
      {regressionPoints.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r="4.5" fill={p.acted ? AMBER : MUTED} fillOpacity={p.acted ? 0.95 : 0.55} className="story-pop" style={delay(i * 0.03)} />
      ))}
      <path d={curve} pathLength={1} fill="none" stroke={CYAN} strokeWidth="3" strokeLinecap="round" className="story-draw" style={{ ...delay(0.7), transitionDuration: "1.6s" }} />
      <text x="374" y="24" textAnchor="end" fontSize={big ? 15.5 : 13} fontWeight="700" fill={CYAN} fontFamily="ui-monospace, monospace" className="story-pop" style={delay(1.6)}>
        P(act) = σ(β₀ + β·x)
      </text>
    </Scene>
  );
}

const ranking = [0.92, 0.86, 0.79, 0.61, 0.48, 0.33, 0.21];
const CUTOFF = 0.75;
const scoreLayout = { barTop: 34, barGap: 30, barScale: 160, cutoffBottom: 250, roc: { x: 236, y: 68, size: 140 } };

function ScoreScene({ on, big }: SceneProps) {
  const { barTop, barGap, barScale, cutoffBottom, roc } = scoreLayout;
  const cutoffX = 34 + CUTOFF * barScale;
  const rocPath = Array.from({ length: 41 }, (_, i) => {
    const fpr = i / 40;
    const x = roc.x + fpr * roc.size;
    const y = roc.y + roc.size - Math.pow(fpr, 0.35) * roc.size;
    return `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(" ");
  const right = roc.x + roc.size;
  const bottom = roc.y + roc.size;
  return (
    <Scene on={on}>
      {!big && (
        <text x="34" y={barTop - 20} fontSize="10" fontWeight="600" fill={MUTED} letterSpacing="0.06em">
          {sceneNotices.score.toUpperCase()}
        </text>
      )}
      <line x1={cutoffX} x2={cutoffX} y1={barTop - 8} y2={cutoffBottom} stroke={AMBER} strokeDasharray="4 4" />
      {ranking.map((p, i) => {
        const flagged = p >= CUTOFF;
        const y = barTop + i * barGap;
        return (
          <g key={i}>
            <rect x="34" y={y} width={p * barScale} height="18" rx="4" fill={flagged ? AMBER : MUTED} fillOpacity={flagged ? 1 : 0.35} className="story-grow" style={delay(0.1 + i * 0.08)} />
            <text x={40 + p * barScale} y={y + (big ? 14 : 13)} fontSize={big ? BIG_LABEL : 11} fontWeight="600" fill={flagged ? AMBER : MUTED} stroke={SURFACE} strokeWidth="4" strokeLinejoin="round" paintOrder="stroke" className="story-pop" style={delay(0.5 + i * 0.08)}>
              {p.toFixed(2)}
            </text>
          </g>
        );
      })}
      <text x={cutoffX} y={cutoffBottom + (big ? 20 : 18)} textAnchor="middle" fontSize={big ? BIG_LABEL : 10} fontWeight="600" fill={AMBER}>
        flag cutoff
      </text>

      <rect x={roc.x} y={roc.y} width={roc.size} height={roc.size} fill="none" stroke={LINE} strokeOpacity="0.2" />
      <line x1={roc.x} y1={bottom} x2={right} y2={roc.y} stroke={MUTED} strokeOpacity="0.5" strokeDasharray="3 4" />
      <path d={`${rocPath} L${right},${bottom} Z`} fill={CYAN} fillOpacity="0.16" className="story-pop" style={delay(1.4)} />
      <path d={rocPath} pathLength={1} fill="none" stroke={CYAN} strokeWidth="2.5" className="story-draw" style={{ ...delay(0.6), transitionDuration: "1.2s" }} />
      <text x={roc.x + roc.size * 0.67} y={roc.y + roc.size * 0.87} textAnchor="middle" fontSize="15" fontWeight="800" fill={CYAN} className="story-pop" style={delay(1.6)}>
        AUC
      </text>
      <text x={roc.x + roc.size / 2} y={roc.y - 12} textAnchor="middle" fontSize={big ? BIG_LABEL : 10} fill={MUTED}>how often it&apos;s right</text>
      {(() => {
        const lx = roc.x + roc.size * (big ? 0.5 : 0.81);
        const ly = roc.y + roc.size * (big ? 0.62 : 0.39);
        return (
          <text x={lx} y={ly} fontSize={big ? BIG_LABEL : 9} fill={MUTED} transform={`rotate(-45 ${lx} ${ly})`}>coin flip</text>
        );
      })()}
    </Scene>
  );
}

const PAIN_Y = 192;
const decayY = (x: number) => 72 + 10 * Math.sin(x / 16) + Math.pow(Math.max(0, x - 170), 1.7) * 0.034;
const crossX = (() => {
  for (let x = 40; x < 376; x++) if (decayY(x) >= PAIN_Y) return x;
  return 360;
})();

function ActScene({ on, big }: SceneProps) {
  const painY = PAIN_Y;
  const decayPath = Array.from({ length: Math.floor((crossX - 40) / 3) + 2 }, (_, i) => {
    const x = Math.min(crossX, 40 + i * 3);
    return `${i === 0 ? "M" : "L"}${x},${decayY(x).toFixed(1)}`;
  }).join(" ");
  const livePath = Array.from({ length: 113 }, (_, i) => {
    const x = 40 + i * 3;
    return `${i === 0 ? "M" : "L"}${x},${(118 + 12 * Math.sin(x / 22 + 1)).toFixed(1)}`;
  }).join(" ");
  return (
    <Scene on={on}>
      <line x1="40" y1="262" x2="376" y2="262" stroke={LINE} strokeOpacity="0.25" />
      <line x1="40" y1="30" x2="40" y2="262" stroke={LINE} strokeOpacity="0.25" />
      <text x="44" y="24" fontSize={big ? BIG_LABEL : 10} fill={MUTED}>signal strength</text>
      {!big && (
        <text x="376" y="24" textAnchor="end" fontSize="9" fontWeight="600" fill={MUTED} letterSpacing="0.06em">
          {sceneNotices.act.toUpperCase()}
        </text>
      )}
      <text x="376" y={big ? 282 : 280} textAnchor="end" fontSize={big ? BIG_LABEL : 10} fill={MUTED}>time →</text>
      <line x1="40" x2="376" y1={painY} y2={painY} stroke={RED} strokeWidth="1.5" strokeDasharray="6 5" />
      <text x={big ? 48 : 374} y={big ? painY - 9 : painY + 16} textAnchor={big ? "start" : "end"} fontSize={big ? BIG_LABEL : 11} fontWeight="700" fill={RED}>
        pain threshold
      </text>
      <path d={livePath} pathLength={1} fill="none" stroke={CYAN} strokeWidth="2.5" className="story-draw" style={{ ...delay(0.2), transitionDuration: "2s" }} />
      <text x="374" y={big ? 98 : 100} textAnchor="end" fontSize={big ? BIG_LABEL : 11} fontWeight="600" fill={CYAN} className="story-pop" style={delay(2)}>
        still live
      </text>
      <path d={decayPath} pathLength={1} fill="none" stroke={AMBER} strokeWidth="3" strokeLinecap="round" className="story-draw" style={{ ...delay(0.4), transitionDuration: "2s" }} />
      <g className="story-pop" style={delay(2.3)}>
        <circle cx={crossX} cy={painY} r="7" fill="none" stroke={RED} strokeWidth="2">
          <animate attributeName="r" values="7;26" dur="1.2s" repeatCount="indefinite" />
          <animate attributeName="stroke-opacity" values="1;0" dur="1.2s" repeatCount="indefinite" />
        </circle>
        <circle cx={crossX} cy={painY} r="6" fill={RED} />
        <Chip x={crossX - 12} y={painY + (big ? 44 : 40)} text="time to check" color={RED} anchor="end" big={big} />
      </g>
    </Scene>
  );
}

const scenes = [CollectScene, FilterScene, StoreScene, EnrichScene, ModelScene, ScoreScene, ActScene];
// Shown inside the wide drawing, and as a caption under the phone drawing where it would be too small to read.
const sceneNotices = { score: "Illustrative example, not real results", act: "Illustrative, not real" };
const sceneCaptions: (string | undefined)[] = [];
sceneCaptions[5] = sceneNotices.score;
sceneCaptions[6] = sceneNotices.act;

function StepCounter({ active, className = "" }: { active: number; className?: string }) {
  return (
    <div aria-hidden="true" className={`flex items-center justify-between ${className}`}>
      <p className="font-mono text-sm tabular-nums text-accent">
        {String(active + 1).padStart(2, "0")} / {String(steps.length).padStart(2, "0")}
      </p>
      <p className="text-sm font-semibold uppercase tracking-wider text-foreground">{steps[active].label}</p>
    </div>
  );
}

function StepPips({ active, onJump, className = "" }: { active: number; onJump: (i: number) => void; className?: string }) {
  return (
    <nav aria-label="Jump to a step" className={`grid grid-cols-7 gap-1.5 ${className}`}>
      {steps.map((step, i) => (
        <button
          key={step.label}
          type="button"
          aria-label={`Step ${i + 1}: ${step.label}`}
          aria-current={i === active ? "step" : undefined}
          onClick={() => onJump(i)}
          className="group/pip cursor-pointer py-2"
        >
          <span
            className={`block h-1 rounded-full transition-colors duration-500 group-hover/pip:bg-accent/70 ${i <= active ? "bg-accent" : "bg-ink/10"}`}
          />
        </button>
      ))}
    </nav>
  );
}

const panelBackdrop: CSSProperties = {
  backgroundImage:
    "radial-gradient(ellipse at 50% 55%, color-mix(in srgb, var(--cyan) 10%, transparent), transparent 65%), radial-gradient(color-mix(in srgb, var(--ink) 6%, transparent) 1px, transparent 1px)",
  backgroundSize: "100% 100%, 22px 22px",
};

export function HowItWorks() {
  const [active, setActive] = useState(0);
  // Highest step scrolled into view on small screens, where each step has its own illustration.
  const [reached, setReached] = useState(0);
  const desktop = useSyncExternalStore(
    subscribeDesktop,
    () => window.matchMedia(DESKTOP_QUERY).matches,
    () => true,
  );
  const sectionRef = useRef<HTMLElement>(null);
  const stepRefs = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    const stepOf = (entry: IntersectionObserverEntry) => Number((entry.target as HTMLElement).dataset.step);
    const stepObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setActive(stepOf(entry));
      },
      { rootMargin: desktop ? "-55% 0px -35% 0px" : "-45% 0px -50% 0px" },
    );
    const seenObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setReached((r) => Math.max(r, stepOf(entry)));
      },
      { rootMargin: "0px 0px -25% 0px" },
    );
    for (const el of stepRefs.current) {
      if (!el) continue;
      stepObserver.observe(el);
      if (!desktop) seenObserver.observe(el);
    }
    return () => {
      stepObserver.disconnect();
      seenObserver.disconnect();
    };
  }, [desktop]);

  // Lands each step where the observer above would mark it active.
  const goToStep = (i: number) => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    stepRefs.current[i]?.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
      block: desktop ? "center" : "start",
    });
    setActive(i);
    setReached((r) => Math.max(r, i));
  };

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const svgs = [...section.querySelectorAll("svg")];
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const playObserver = new IntersectionObserver(([entry]) => {
      for (const svg of svgs) {
        if (entry.isIntersecting && !reduceMotion) svg.unpauseAnimations();
        else svg.pauseAnimations();
      }
    });
    playObserver.observe(section);
    if (reduceMotion) for (const svg of svgs) svg.pauseAnimations();
    return () => playObserver.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="how"
      aria-labelledby="how-title"
      className="border-t border-ink/8 pt-20 md:pt-28"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        <p className="text-sm font-semibold uppercase tracking-wider text-cyan">How it works</p>
        <h2
          id="how-title"
          className="mt-3 max-w-3xl text-balance font-[family-name:var(--font-heading)] text-[clamp(1.875rem,5vw,3.25rem)] font-bold leading-[1.1] tracking-tight"
        >
          From one forum post to a prediction we can check.
        </h2>
        <p className="mt-5 max-w-2xl text-pretty text-lg leading-relaxed text-muted md:text-xl">
          Seven steps, start to finish. Keep scrolling.
        </p>
        <nav aria-label="More on how it works" className="mt-5 flex flex-wrap items-center gap-2 text-sm">
          <span className="text-muted">Then:</span>
          {[
            { href: "/case-studies", label: "Case studies" },
            { href: "/lab#math", label: "The math" },
            { href: "/lab#game", label: "The game" },
          ].map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="rounded-full border border-ink/15 px-3.5 py-1.5 font-medium text-foreground transition-colors hover:bg-surface"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="relative mt-10 lg:grid lg:grid-cols-[1.5fr_1fr] lg:gap-12">
          <div className="sticky top-16 z-20 -mx-5 flex h-16 flex-col justify-center border-y border-ink/8 bg-background/95 px-5 backdrop-blur-md sm:-mx-6 sm:px-6 lg:hidden">
            <StepCounter active={active} />
            <StepPips active={active} onJump={goToStep} className="-mb-1.5" />
          </div>

          <div className="sticky hidden lg:top-[max(6rem,calc(50vh-19rem))] lg:block lg:h-[min(calc(100vh-8rem),38rem)]">
            <div className="flex h-full flex-col rounded-3xl border border-ink/8 bg-surface p-6" style={panelBackdrop}>
              <StepCounter active={active} />
              <div aria-hidden="true" className="mt-3 min-h-0 flex-1">
                <svg width={VIEW_WIDTH} height={VIEW_HEIGHT} viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`} className="block h-full w-full">
                  {scenes.map((SceneComponent, i) => (
                    <SceneComponent key={i} on={i === active} />
                  ))}
                </svg>
              </div>
              <StepPips active={active} onJump={goToStep} className="mt-2" />
            </div>
          </div>

          <ol className="relative pt-4 pb-20 lg:pt-0 lg:pb-[35vh]">
            {steps.map((step, i) => {
              const SceneComponent = scenes[i];
              return (
                <li
                  key={step.label}
                  ref={(el) => {
                    stepRefs.current[i] = el;
                  }}
                  data-step={i}
                  className="scroll-mt-12 py-3 lg:flex lg:min-h-[85vh] lg:scroll-mt-0 lg:items-center lg:py-0"
                >
                  <div
                    className={`overflow-hidden rounded-3xl border transition-colors duration-500 ${
                      i === active ? "border-accent/40 bg-surface lg:bg-surface/95" : "border-ink/8 bg-surface lg:bg-surface/60"
                    }`}
                  >
                    <div aria-hidden="true" className="border-b border-ink/8 p-3 lg:hidden" style={panelBackdrop}>
                      <svg width={VIEW_WIDTH} height={VIEW_HEIGHT} viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`} className="mx-auto block h-auto w-full max-w-[30rem]">
                        <SceneComponent on={i <= reached} big />
                      </svg>
                      {sceneCaptions[i] && (
                        <p className="mt-1 text-center text-xs font-semibold uppercase tracking-wider text-muted">
                          {sceneCaptions[i]}
                        </p>
                      )}
                    </div>
                    <div className="p-6 md:p-7">
                      <p className="font-mono text-sm text-accent">
                        {String(i + 1).padStart(2, "0")} · {step.label}
                      </p>
                      <h3 className="mt-2 font-[family-name:var(--font-heading)] text-2xl font-bold leading-tight md:text-3xl">
                        {step.title}
                      </h3>
                      <p className="mt-3 text-base leading-relaxed text-muted md:text-lg">{step.body}</p>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
