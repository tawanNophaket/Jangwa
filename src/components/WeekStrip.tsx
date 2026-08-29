import type { Block } from "../types";
import {
  addDays,
  dateKey,
  sameDay,
  startOfWeek,
  thaiMonthYear,
  THAI_DAY_SHORT,
} from "../utils/time";
import { IconCalendar, IconChevronLeft, IconChevronRight } from "./Icons";

interface Props {
  selected: Date;
  onSelect: (d: Date) => void;
  blocks: Record<string, Block[]>;
}

const dayPlanned = (blocks: Record<string, Block[]>, k: string) =>
  (blocks[k] ?? []).reduce((s, b) => s + Math.max(0, b.end - b.start), 0);

export default function WeekStrip({ selected, onSelect, blocks }: Props) {
  const ws = startOfWeek(selected);
  const days = Array.from({ length: 7 }, (_, i) => addDays(ws, i));
  const today = new Date();
  const maxScale = 480; // เทียบสเกลกับ 8 ชั่วโมง

  const nav = (dir: -1 | 1) => onSelect(addDays(ws, dir * 7));

  return (
    <section className="rounded-xl border border-line bg-panel shadow-card">
      <header className="flex items-center gap-2.5 border-b border-line px-4 py-3 sm:px-5">
        <IconCalendar className="h-4 w-4 text-accent" />
        <h2 className="font-display text-[15px] font-semibold">ภาพรวมสัปดาห์</h2>
        <span className="tabular ml-2 hidden text-xs text-muted sm:inline">
          {days[0].getDate()} – {days[6].getDate()} {thaiMonthYear(days[6])}
        </span>
        <div className="ml-auto flex items-center gap-1.5">
          <button
            onClick={() => nav(-1)}
            aria-label="สัปดาห์ก่อนหน้า"
            className="grid h-7 w-7 place-items-center rounded-md border border-line text-muted transition-colors hover:bg-soft hover:text-ink"
          >
            <IconChevronLeft className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={() => nav(1)}
            aria-label="สัปดาห์ถัดไป"
            className="grid h-7 w-7 place-items-center rounded-md border border-line text-muted transition-colors hover:bg-soft hover:text-ink"
          >
            <IconChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </header>

      <div className="grid grid-cols-7 gap-1 p-2 sm:p-3">
        {days.map((d, i) => {
          const k = dateKey(d);
          const mins = dayPlanned(blocks, k);
          const isToday = sameDay(d, today);
          const isSel = sameDay(d, selected);
          const h = mins > 0 ? Math.max(12, Math.min(mins / maxScale, 1) * 100) : 0;

          return (
            <button
              key={k}
              onClick={() => onSelect(d)}
              className={`group flex flex-col items-center gap-1 rounded-lg px-1 py-2.5 transition-all duration-200 ${
                isSel
                  ? "bg-ink text-paper shadow-card"
                  : "hover:bg-soft active:scale-[0.97]"
              }`}
            >
              <span
                className={`flex items-center gap-1 text-[11px] font-medium ${
                  isSel ? "text-paper/60" : "text-muted"
                }`}
              >
                {THAI_DAY_SHORT[d.getDay()]}
                {isToday && (
                  <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden />
                )}
              </span>
              <span
                className={`tabular font-display text-lg font-semibold leading-none ${
                  isSel ? "" : isToday ? "text-accent" : ""
                }`}
              >
                {d.getDate()}
              </span>
              <span className="flex h-8 w-full items-end justify-center">
                {h > 0 ? (
                  <span
                    className="anim-grow w-4 rounded-t-[3px]"
                    style={{
                      height: `${h}%`,
                      animationDelay: `${i * 45}ms`,
                      background:
                        isSel || isToday ? "var(--accent)" : "var(--line-strong)",
                    }}
                  />
                ) : (
                  <span
                    className={`h-[3px] w-4 rounded-full ${
                      isSel ? "bg-paper/25" : "bg-soft"
                    }`}
                  />
                )}
              </span>
              <span
                className={`tabular text-[10px] font-medium ${
                  isSel ? "text-paper/60" : "text-muted"
                }`}
              >
                {mins > 0 ? `${(mins / 60).toFixed(mins % 60 === 0 ? 0 : 1)} ชม.` : "–"}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
