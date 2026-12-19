import { caseSteps } from "@/components/alpha/caseSteps";

// Day ranges for each step in caseSteps, in order. Each phase is drawn as one flat level, because the replay
// reports the warning per phase, not per day.
const phases = [
  { from: 1, to: 1 },
  { from: 2, to: 2 },
  { from: 3, to: 5 },
  { from: 6, to: 7 },
  { from: 8, to: 12 },
];

const DAYS = 12;
const ALARM = 0.94; // the "top 3%" line used in the replay

// phase indexes into `phases`; dy is the offset below the line. Each note may use several lines.
const notes = [
  { phase: 1, lines: ["Day 2 · smoke: 18 people,", "3 communities"], dy: 20, align: "start" as const },
  { phase: 2, lines: ["Peak: 51 people in a day"], dy: 54, align: "start" as const },
  { phase: 3, lines: ["Run gives back", "over a quarter"], dy: 20, align: "middle" as const },
];

// The phone version is drawn in a narrow viewBox so its labels are about 12px on a 375px screen. The notes do not
// fit inside it at that size, so they are listed under the chart instead.
function Timeline({ compact }: { compact: boolean }) {
  const W = compact ? 288 : 640;
  const H = compact ? 300 : 280;
  const PAD = compact ? { left: 36, right: 2, top: 24, bottom: 50 } : { left: 48, right: 16, top: 24, bottom: 44 };
  // 11 in the wide drawing keeps labels at 11px on a 768px tablet, where it is drawn at about 1:1.
  const font = compact ? 12 : 11;
  const plotW = W - PAD.left - PAD.right;
  const plotH = H - PAD.top - PAD.bottom;
  const x = (day: number) => PAD.left + ((day - 1) / DAYS) * plotW;
  const y = (warning: number) => PAD.top + (1 - warning) * plotH;
  const levels = phases.map((phase, i) => ({
    x0: x(phase.from),
    x1: x(phase.to + 1),
    warning: caseSteps[i].warning,
  }));
  const stepPath = levels
    .map((level, i) => `${i === 0 ? "M" : "L"}${level.x0} ${y(level.warning)} L${level.x1} ${y(level.warning)}`)
    .join(" ");
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label="Chart of the model's warning level across the 12 days of the case study. It sits low on day 1, jumps above the top-3% line on day 2, holds through days 3 to 5, falls to a lower level when the run gives back over a quarter on days 6 and 7, and cools through days 8 to 12."
      className={compact ? "mx-auto mt-6 block h-auto w-full max-w-[26rem] md:hidden" : "mt-6 hidden h-auto w-full md:block"}
    >
      <rect x={x(6)} y={PAD.top} width={x(8) - x(6)} height={plotH} fill="var(--flare-fill)" fillOpacity="0.12" />
      <text
        x={(x(6) + x(8)) / 2}
        y={compact ? H - 6 : PAD.top + plotH + 14}
        textAnchor="middle"
        fontSize={font}
        fill="var(--flare)"
        fontWeight="600"
      >
        crowd turns
      </text>

      {[0, 0.25, 0.5, 0.75, 1].map((tick) => (
        <g key={tick}>
          <line x1={PAD.left} x2={W - PAD.right} y1={y(tick)} y2={y(tick)} stroke="var(--ink)" strokeOpacity="0.08" />
          <text x={PAD.left - (compact ? 5 : 8)} y={y(tick) + (compact ? 4 : 3)} textAnchor="end" fontSize={font} fill="var(--muted)" fontFamily="var(--font-mono)" className="tabular-nums">
            {tick.toFixed(2)}
          </text>
        </g>
      ))}

      <line
        x1={PAD.left}
        x2={W - PAD.right}
        y1={y(ALARM)}
        y2={y(ALARM)}
        stroke="var(--flare-fill)"
        strokeDasharray="5 4"
        vectorEffect="non-scaling-stroke"
      />
      <text x={W - PAD.right} y={y(ALARM) - 6} textAnchor="end" fontSize={font} fontWeight="600" fill="var(--flare)">
        top 3% of everything scored
      </text>

      <path d={`${stepPath} L${x(DAYS + 1)} ${PAD.top + plotH} L${x(1)} ${PAD.top + plotH} Z`} fill="var(--cyan)" fillOpacity="0.1" />
      <path d={stepPath} fill="none" stroke="var(--cyan)" strokeWidth="2.5" strokeLinejoin="round" />

      {Array.from({ length: DAYS }, (_, i) => i + 1).map((day) => (
        <text
          key={day}
          x={(x(day) + x(day + 1)) / 2}
          y={compact ? PAD.top + plotH + 17 : H - 8}
          textAnchor="middle"
          fontSize={compact ? 11.5 : 11}
          fill="var(--muted)"
          fontFamily="var(--font-mono)"
          className="tabular-nums"
        >
          {day}
        </text>
      ))}
      <text x={compact ? 0 : PAD.left} y={compact ? PAD.top + plotH + 17 : H - 24} fontSize={font} fill="var(--muted)">
        Day
      </text>

      {!compact &&
        notes.map((note) => {
          const level = levels[note.phase];
          const px = note.align === "start" ? level.x0 + 8 : (level.x0 + level.x1) / 2;
          return (
            <text
              key={note.lines[0]}
              x={px}
              y={y(level.warning) + note.dy}
              textAnchor={note.align}
              fontSize="11"
              fontWeight="600"
              fill="var(--foreground)"
            >
              {note.lines.map((line, i) => (
                <tspan key={line} x={px} dy={i === 0 ? 0 : 14}>
                  {line}
                </tspan>
              ))}
            </text>
          );
        })}
    </svg>
  );
}

export function CaseChart() {
  return (
    <div className="mt-12 rounded-3xl border border-ink/8 bg-surface p-6 md:p-9">
      <p className="text-sm font-semibold uppercase tracking-wider text-cyan">The whole story at a glance</p>
      <h2 className="mt-3 max-w-3xl text-balance font-[family-name:var(--font-heading)] text-2xl font-bold leading-tight md:text-3xl">
        The warning fired on day 2. The crowd turned on day 6.
      </h2>

      <Timeline compact />
      <Timeline compact={false} />
      <ul className="mt-4 space-y-1.5 text-sm font-semibold leading-snug md:hidden">
        {notes.map((note) => (
          <li key={note.lines[0]} className="flex gap-2">
            <span aria-hidden="true" className="text-cyan">
              ·
            </span>
            <span>
              {note.phase === 1 ? "" : `${caseSteps[note.phase].label} · `}
              {note.lines.join(" ")}
            </span>
          </li>
        ))}
      </ul>

      <p className="mt-4 max-w-[70ch] text-base leading-relaxed text-muted">
        Warning is the model&apos;s score for how unusual the crowd looked, on the same 0 to 1 scale as the gauge above.
        Each phase is drawn as one level because the replay reports it per phase, not per day. The run itself is
        described rather than plotted, by session rather than by date. One event, not proof.
      </p>
    </div>
  );
}
