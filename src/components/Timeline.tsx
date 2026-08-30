import { useEffect, useRef, useState, type MouseEvent as ReactMouseEvent, type TouchEvent as ReactTouchEvent } from "react";
import type { Block } from "../types";
import { catById } from "../types";
import {
  HOUR_END,
  HOUR_PX,
  HOUR_START,
  addDays,
  clamp,
  dateKey,
  fmtDuration,
  minutesToLabel,
  pad2,
  sameDay,
  thaiDateLong,
} from "../utils/time";
import { IconCheck, IconChevronLeft, IconChevronRight, IconPlus } from "./Icons";

interface Props {
  date: Date;
  blocks: Block[];
  onSelectDate: (d: Date) => void;
  onSlotClick: (startMin: number) => void;
  onBlockClick: (b: Block) => void;
  onToggleDone: (id: string) => void;
}

const HOURS = Array.from({ length: HOUR_END - HOUR_START + 1 }, (_, i) => HOUR_START + i);
const GRID_H = (HOUR_END - HOUR_START) * HOUR_PX;

function layoutBlocks(blocks: Block[]) {
  const sorted = [...blocks].sort((a, b) => a.start - b.start || a.end - b.end);
  const placed = new Map<string, { col: number; cols: number }>();
  let cluster: Block[] = [];
  let clusterEnd = -1;

  const flush = () => {
    if (cluster.length === 0) return;
    const colEnds: number[] = [];
    for (const b of cluster) {
      let col = colEnds.findIndex((e) => e <= b.start);
      if (col === -1) {
        colEnds.push(b.end);
        col = colEnds.length - 1;
      } else {
        colEnds[col] = b.end;
      }
      placed.set(b.id, { col, cols: 0 });
    }
    for (const b of cluster) placed.get(b.id)!.cols = colEnds.length;
    cluster = [];
  };

  for (const b of sorted) {
    if (cluster.length > 0 && b.start >= clusterEnd) {
      flush();
      clusterEnd = -1;
    }
    cluster.push(b);
    clusterEnd = Math.max(clusterEnd, b.end);
  }
  flush();
  return placed;
}

export default function Timeline({
  date,
  blocks,
  onSelectDate,
  onSlotClick,
  onBlockClick,
  onToggleDone,
}: Props) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const key = dateKey(date);
  const isToday = sameDay(date, new Date());

  const [nowMin, setNowMin] = useState(() => {
    const n = new Date();
    return n.getHours() * 60 + n.getMinutes();
  });

  useEffect(() => {
    const t = window.setInterval(() => {
      const n = new Date();
      setNowMin(n.getHours() * 60 + n.getMinutes());
    }, 30_000);
    return () => window.clearInterval(t);
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    if (sameDay(date, new Date())) {
      const n = new Date();
      const m = n.getHours() * 60 + n.getMinutes();
      el.scrollTop = Math.max(0, ((m - HOUR_START * 60) / 60) * HOUR_PX - 140);
    } else {
      el.scrollTop = 0;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const placed = layoutBlocks(blocks);
  const planned = blocks.reduce((s, b) => s + Math.max(0, b.end - b.start), 0);
  const doneCount = blocks.filter((b) => b.done).length;

  const handleSlotClick = (e: ReactMouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const y = e.clientY - rect.top;
    const raw = HOUR_START * 60 + (y / HOUR_PX) * 60;
    const snapped = Math.round(raw / 30) * 30;
    onSlotClick(clamp(snapped, HOUR_START * 60, HOUR_END * 60 - 30));
  };

  /* ปัดซ้าย/ขวา บนมือถือเพื่อเปลี่ยนวัน */
  const onTouchStart = (e: ReactTouchEvent<HTMLDivElement>) => {
    const t = e.touches[0];
    touchStart.current = { x: t.clientX, y: t.clientY };
  };
  const onTouchEnd = (e: ReactTouchEvent<HTMLDivElement>) => {
    if (!touchStart.current) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - touchStart.current.x;
    const dy = t.clientY - touchStart.current.y;
    touchStart.current = null;
    if (Math.abs(dx) > 64 && Math.abs(dy) < 48) {
      onSelectDate(addDays(date, dx < 0 ? 1 : -1));
    }
  };

  const showNowLine = isToday && nowMin >= HOUR_START * 60 && nowMin <= HOUR_END * 60;

  return (
    <section className="overflow-hidden rounded-xl border border-line bg-panel shadow-card">
      <header className="flex flex-wrap items-center gap-2 border-b border-line px-3.5 py-2.5 sm:px-4 sm:py-3">
        <div className="flex items-center gap-1">
          <button
            onClick={() => onSelectDate(addDays(date, -1))}
            aria-label="วันก่อนหน้า"
            className="press grid h-9 w-9 place-items-center rounded-md border border-line text-muted hover:bg-soft hover:text-ink"
          >
            <IconChevronLeft className="h-4 w-4" />
          </button>
          <button
            onClick={() => onSelectDate(addDays(date, 1))}
            aria-label="วันถัดไป"
            className="press grid h-9 w-9 place-items-center rounded-md border border-line text-muted hover:bg-soft hover:text-ink"
          >
            <IconChevronRight className="h-4 w-4" />
          </button>
          <button
            onClick={() => onSelectDate(new Date())}
            className={`press h-9 rounded-md border px-3 text-xs font-bold ${
              isToday ? "border-ink bg-ink text-paper" : "border-line text-muted hover:bg-soft hover:text-ink"
            }`}
          >
            วันนี้
          </button>
        </div>
        <h2 className="font-display text-[15px] font-semibold leading-none">{thaiDateLong(date)}</h2>
        <div className="tabular ml-auto rounded-md bg-soft px-2.5 py-1 text-[11px] font-semibold text-muted">
          {fmtDuration(planned)} · เสร็จ {doneCount}/{blocks.length}
        </div>
      </header>

      <div
        ref={scrollRef}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        className="scroll-slim max-h-[58dvh] overflow-y-auto lg:max-h-[600px]"
      >
        <div className="flex pt-3 pr-2">
          <div className="w-12 shrink-0 sm:w-14">
            {HOURS.map((h) => (
              <div key={h} className="relative" style={{ height: HOUR_PX }}>
                <span className="tabular absolute -top-[7px] right-2 font-display text-[10.5px] font-semibold text-muted sm:right-2.5 sm:text-[11px]">
                  {pad2(h)}:00
                </span>
              </div>
            ))}
          </div>

          <div
            className="relative min-w-0 flex-1 cursor-copy"
            style={{ height: GRID_H }}
            onClick={handleSlotClick}
            title="แตะที่ช่องเวลาเพื่อเพิ่มกิจกรรม"
          >
            {HOURS.map((h, i) => (
              <div key={h}>
                <div className="pointer-events-none absolute inset-x-0 border-t border-line" style={{ top: i * HOUR_PX }} />
                {h < HOUR_END && (
                  <div
                    className="pointer-events-none absolute inset-x-0 border-t border-dashed border-line/70"
                    style={{ top: i * HOUR_PX + HOUR_PX / 2 }}
                  />
                )}
              </div>
            ))}

            {blocks.map((b) => {
              const cat = catById(b.category);
              const p = placed.get(b.id) ?? { col: 0, cols: 1 };
              const top = ((b.start - HOUR_START * 60) / 60) * HOUR_PX + 2;
              const height = Math.max(((b.end - b.start) / 60) * HOUR_PX - 5, 24);
              const leftPct = (p.col / p.cols) * 100;
              const widthPct = 100 / p.cols;

              return (
                <div
                  key={b.id}
                  role="button"
                  tabIndex={0}
                  onClick={(e) => {
                    e.stopPropagation();
                    onBlockClick(b);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.stopPropagation();
                      onBlockClick(b);
                    }
                  }}
                  className={`group absolute cursor-pointer overflow-hidden rounded-md border transition-all duration-200 hover:z-30 hover:-translate-y-0.5 hover:shadow-lift active:scale-[0.99] ${
                    b.done ? "opacity-55" : ""
                  }`}
                  style={{
                    top,
                    height,
                    left: `calc(${leftPct}% + 3px)`,
                    width: `calc(${widthPct}% - 7px)`,
                    background: `color-mix(in srgb, ${cat.color} 9%, var(--panel))`,
                    borderColor: `color-mix(in srgb, ${cat.color} 34%, var(--line))`,
                    zIndex: 10,
                  }}
                >
                  <span className="absolute bottom-0 left-0 top-0 w-[3px]" style={{ background: cat.color }} aria-hidden />
                  <span className="flex h-full min-h-0 flex-col px-2 py-1.5 pl-3">
                    <span className={`truncate text-[13px] font-semibold leading-snug ${b.done ? "line-through" : ""}`}>
                      {b.title}
                    </span>
                    {height >= 50 && (
                      <span className="tabular mt-0.5 flex items-center gap-1 truncate text-[10.5px] font-medium text-muted">
                        <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: cat.color }} />
                        {minutesToLabel(b.start)}–{minutesToLabel(b.end)} · {cat.label}
                      </span>
                    )}
                  </span>
                  <button
                    aria-label={b.done ? "ทำเครื่องหมายว่ายังไม่เสร็จ" : "ทำเครื่องหมายว่าเสร็จแล้ว"}
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleDone(b.id);
                    }}
                    className={`press absolute right-1.5 top-1.5 grid h-6 w-6 place-items-center rounded-full border transition-all duration-200 ${
                      b.done
                        ? "border-transparent text-white"
                        : "border-line-strong bg-panel/80 text-transparent hover:border-accent hover:text-accent lg:opacity-0 lg:group-hover:opacity-100"
                    }`}
                    style={b.done ? { background: cat.color } : undefined}
                  >
                    <IconCheck className="h-3.5 w-3.5" strokeWidth={3} />
                  </button>
                </div>
              );
            })}

            {showNowLine && (
              <div
                className="pointer-events-none absolute inset-x-0 z-30"
                style={{ top: ((nowMin - HOUR_START * 60) / 60) * HOUR_PX }}
              >
                <div className="relative h-[2px] bg-accent">
                  <span className="absolute -left-1 -top-[3px] h-2 w-2 rounded-full bg-accent" />
                  <span className="absolute -left-1 -top-[3px] h-2 w-2 animate-ping rounded-full bg-accent opacity-60" />
                  <span className="tabular absolute -top-[10px] left-2 rounded-sm bg-accent px-1.5 py-px font-display text-[10px] font-bold text-accent-ink">
                    {minutesToLabel(nowMin)}
                  </span>
                </div>
              </div>
            )}

            {blocks.length === 0 && (
              <div className="absolute left-1/2 top-20 z-20 w-[88%] max-w-sm -translate-x-1/2">
                <div className="rounded-lg border-2 border-dashed border-line-strong bg-panel/85 px-6 py-8 text-center backdrop-blur-sm">
                  <svg viewBox="0 0 48 48" fill="none" stroke="var(--muted)" strokeWidth="2" strokeLinecap="round" className="mx-auto h-10 w-10">
                    <circle cx="24" cy="24" r="17" />
                    <path d="M24 14v10l7 4" />
                    <path d="M24 3.5v3M24 41.5v3M3.5 24h3M41.5 24h3" strokeWidth="2.4" />
                  </svg>
                  <p className="mt-3 font-display text-[15px] font-bold">วันนี้ยังว่างอยู่</p>
                  <p className="mt-1 text-[13px] leading-relaxed text-muted">
                    แตะที่ช่องเวลาใดก็ได้เพื่อวางกิจกรรม
                    <br />
                    หรือเริ่มจากช่วงเช้า 9 โมง
                  </p>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onSlotClick(540);
                    }}
                    className="press mt-4 inline-flex h-10 items-center gap-1.5 rounded-md bg-accent px-4 text-[13px] font-bold text-accent-ink hover:bg-accent-deep"
                  >
                    <IconPlus className="h-4 w-4" strokeWidth={2.5} />
                    เพิ่มกิจกรรมแรก
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <footer className="border-t border-line px-4 py-2 text-center text-[10.5px] font-medium text-muted lg:hidden">
        ปัดซ้าย–ขวาเพื่อเปลี่ยนวัน · แตะช่องเวลาเพื่อเพิ่มกิจกรรม
      </footer>
    </section>
  );
}
