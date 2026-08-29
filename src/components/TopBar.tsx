import { useEffect, useState } from "react";
import { pad2, thaiDateLong } from "../utils/time";
import { IconMoon, IconPlus, IconSun } from "./Icons";

interface Props {
  theme: "light" | "dark";
  onToggleTheme: () => void;
  onAdd: () => void;
}

function LogoMark() {
  return (
    <svg viewBox="0 0 36 36" className="h-9 w-9 shrink-0 text-ink" aria-hidden>
      <circle cx="18" cy="18" r="14.5" fill="none" stroke="currentColor" strokeWidth="2.4" />
      <path d="M18 18 L18 3.5 A14.5 14.5 0 0 1 30.6 10.7 Z" fill="var(--accent)" />
      <line x1="18" y1="18" x2="26.5" y2="23.5" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" />
      <circle cx="18" cy="18" r="2.3" fill="currentColor" />
      <line x1="18" y1="1.5" x2="18" y2="4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <line x1="34.5" y1="18" x2="32" y2="18" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <line x1="18" y1="34.5" x2="18" y2="32" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <line x1="1.5" y1="18" x2="4" y2="18" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export default function TopBar({ theme, onToggleTheme, onAdd }: Props) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(t);
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1180px] items-center gap-3 px-4 lg:px-6">
        <LogoMark />
        <div className="min-w-0">
          <div className="font-display text-lg font-bold leading-none tracking-tight">
            จังหวะ
          </div>
          <div className="mt-1 text-[10px] font-medium uppercase tracking-[0.22em] text-muted">
            Life Rhythm Planner
          </div>
        </div>

        <div className="ml-auto hidden items-center gap-5 md:flex">
          <div className="text-right">
            <div className="text-[11px] font-medium text-muted">
              {thaiDateLong(now)}
            </div>
            <div className="tabular font-display text-2xl font-semibold leading-none">
              {pad2(now.getHours())}:{pad2(now.getMinutes())}
              <span className="text-sm font-medium text-muted">
                :{pad2(now.getSeconds())}
              </span>
            </div>
          </div>
        </div>

        <button
          onClick={onToggleTheme}
          aria-label={theme === "light" ? "สลับเป็นโหมดกลางคืน" : "สลับเป็นโหมดกลางวัน"}
          className="grid h-9 w-9 place-items-center rounded-md border border-line text-muted transition-all duration-200 hover:border-line-strong hover:bg-soft hover:text-ink active:translate-y-px"
        >
          {theme === "light" ? <IconMoon className="h-4 w-4" /> : <IconSun className="h-4 w-4" />}
        </button>

        <button
          onClick={onAdd}
          className="inline-flex h-9 items-center gap-1.5 rounded-md bg-accent px-3.5 text-sm font-semibold text-[#FFF6F0] shadow-sm transition-all duration-200 hover:bg-accent-deep active:translate-y-px"
        >
          <IconPlus className="h-4 w-4" strokeWidth={2.5} />
          <span className="hidden sm:inline">วางแผนวัน</span>
        </button>
      </div>
    </header>
  );
}
