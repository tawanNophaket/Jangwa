import { useEffect, useState } from "react";
import { fmtDuration, pad2 } from "../utils/time";
import { IconLogo, IconMoon, IconSun } from "./Icons";

interface Props {
  theme: "light" | "dark";
  onToggleTheme: () => void;
  date: Date;
  plannedMin: number;
  doneBlocks: number;
  totalBlocks: number;
}

function LiveClock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(t);
  }, []);
  return (
    <span className="tabular font-display text-2xl font-bold leading-none tracking-tight sm:text-3xl">
      {pad2(now.getHours())}
      <span className="blink text-accent">:</span>
      {pad2(now.getMinutes())}
      <span className="blink text-accent">:</span>
      <span className="text-muted">{pad2(now.getSeconds())}</span>
    </span>
  );
}

function ProgressRing({ pct }: { pct: number }) {
  const size = 92;
  const r = 38;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative h-[92px] w-[92px] shrink-0" role="img" aria-label={`ความคืบหน้า ${pct}%`}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--soft)" strokeWidth="7" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={pct > 0 ? "var(--accent)" : "var(--line-strong)"}
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - pct / 100)}
          style={{ transition: "stroke-dashoffset 0.7s cubic-bezier(0.22,1,0.36,1), stroke 0.3s" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span key={pct} className="anim-pop tabular font-display text-xl font-extrabold leading-none">
          {pct}
          <span className="text-xs font-bold text-muted">%</span>
        </span>
        <span className="mt-0.5 text-[9px] font-semibold tracking-wide text-muted">เสร็จแล้ว</span>
      </div>
    </div>
  );
}

export default function Header({ theme, onToggleTheme, date, plannedMin, doneBlocks, totalBlocks }: Props) {
  const hero = new Intl.DateTimeFormat("th-TH", { weekday: "short", day: "numeric", month: "short" }).format(date);
  const year = new Intl.DateTimeFormat("th-TH", { year: "numeric" }).format(date);
  const pct = totalBlocks > 0 ? Math.round((doneBlocks / totalBlocks) * 100) : 0;

  return (
    <header className="pt-5">
      {/* แถบบน: แบรนด์ + ธีม */}
      <div className="flex items-center gap-2.5">
        <IconLogo className="h-8 w-8 text-ink" />
        <div className="leading-none">
          <span className="font-display text-lg font-extrabold tracking-tight">จังหวะ</span>
          <span className="ml-2 hidden text-[10px] font-semibold tracking-[0.22em] text-muted sm:inline">
            TIME PLANNER
          </span>
        </div>
        <button
          onClick={onToggleTheme}
          aria-label={theme === "light" ? "สลับเป็นโหมดมืด" : "สลับเป็นโหมดสว่าง"}
          className="press ml-auto grid h-10 w-10 place-items-center rounded-full border border-line bg-panel text-muted shadow-card hover:text-ink"
        >
          {theme === "light" ? <IconMoon className="h-4.5 w-4.5" /> : <IconSun className="h-4.5 w-4.5" />}
        </button>
      </div>

      {/* ฮีโร: วันที่ใหญ่ + นาฬิกาสด + วงแหวนความคืบหน้า */}
      <div className="mt-5 flex items-end justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
            <h1 className="font-display text-[30px] font-extrabold leading-none tracking-tight sm:text-4xl">
              {hero}
            </h1>
            <span className="tabular rounded-md bg-soft px-2 py-0.5 font-display text-xs font-bold text-muted">
              {year}
            </span>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5">
            <LiveClock />
            <span className="tabular text-[13px] font-medium text-muted">
              วางแผน <b className="font-semibold text-ink">{fmtDuration(plannedMin)}</b>
              <span className="mx-1.5 text-line-strong">·</span>
              เสร็จ{" "}
              <b className="font-semibold text-ink">
                {doneBlocks}/{totalBlocks}
              </b>
            </span>
          </div>
        </div>
        <ProgressRing pct={pct} />
      </div>
    </header>
  );
}
