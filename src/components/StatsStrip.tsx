import type { Block } from "../types";
import { CATEGORIES, catById } from "../types";
import { fmtDuration } from "../utils/time";
import { IconBolt, IconCalendar, IconCheckCircle, IconListChecks } from "./Icons";

interface Props {
  plannedMin: number;
  doneBlocks: number;
  totalBlocks: number;
  focusMin: number;
  tasksDone: number;
  tasksTotal: number;
  blocks: Block[];
}

function Tile({
  icon,
  label,
  value,
  accent,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  accent?: boolean;
}) {
  return (
    <div className="min-w-[132px] snap-start rounded-lg border border-line bg-panel px-3.5 py-3 shadow-card sm:min-w-0">
      <div className="flex items-center gap-1.5 text-muted">
        {icon}
        <span className="text-[10.5px] font-semibold tracking-[0.06em]">{label}</span>
      </div>
      <div
        key={value}
        className={`tabular anim-pop mt-1.5 truncate font-display text-[22px] font-bold leading-none sm:text-2xl ${
          accent ? "text-accent" : "text-ink"
        }`}
      >
        {value}
      </div>
    </div>
  );
}

export default function StatsStrip({
  plannedMin,
  doneBlocks,
  totalBlocks,
  focusMin,
  tasksDone,
  tasksTotal,
  blocks,
}: Props) {
  const byCat = CATEGORIES.map((c) => ({
    cat: c,
    mins: blocks
      .filter((b) => b.category === c.id)
      .reduce((s, b) => s + Math.max(0, b.end - b.start), 0),
  }))
    .filter((x) => x.mins > 0)
    .sort((a, b) => b.mins - a.mins);

  const iconCls = "h-3.5 w-3.5 text-accent";

  return (
    <section className="rounded-xl border border-line bg-paper/60 p-2.5 backdrop-blur-sm sm:p-3">
      {/* ตัวเลขสำคัญ — เลื่อนแนวนอนบนมือถือ */}
      <div className="no-scrollbar -mx-0.5 flex snap-x gap-2 overflow-x-auto px-0.5 sm:grid sm:grid-cols-4 sm:overflow-visible">
        <Tile icon={<IconCalendar className={iconCls} />} label="แผนที่วางไว้" value={fmtDuration(plannedMin)} />
        <Tile icon={<IconCheckCircle className={iconCls} />} label="ตารางที่เสร็จ" value={`${doneBlocks}/${totalBlocks}`} />
        <Tile icon={<IconBolt className={iconCls} />} label="โฟกัสวันนี้" value={fmtDuration(focusMin)} accent />
        <Tile icon={<IconListChecks className={iconCls} />} label="สิ่งที่ต้องทำ" value={`${tasksDone}/${tasksTotal}`} />
      </div>

      {/* สัดส่วนหมวดหมู่ของวันนี้ */}
      <div className="mt-2.5 rounded-lg border border-line bg-panel px-3.5 py-3 shadow-card">
        <div className="flex items-center justify-between">
          <span className="text-[10.5px] font-semibold tracking-[0.06em] text-muted">สัดส่วนเวลาตามหมวดหมู่</span>
          <span className="tabular text-[11px] font-semibold text-muted">{fmtDuration(plannedMin)}</span>
        </div>
        {plannedMin > 0 ? (
          <>
            <div className="mt-2.5 flex h-2.5 w-full gap-[3px] overflow-hidden rounded-full">
              {byCat.map(({ cat, mins }, i) => (
                <span
                  key={cat.id}
                  className="anim-fade h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${(mins / plannedMin) * 100}%`,
                    background: cat.color,
                    animationDelay: `${i * 60}ms`,
                  }}
                  title={`${cat.label} ${fmtDuration(mins)}`}
                />
              ))}
            </div>
            <div className="mt-2.5 flex flex-wrap gap-x-3.5 gap-y-1">
              {byCat.map(({ cat, mins }) => (
                <span key={cat.id} className="flex items-center gap-1.5 text-[11px] font-medium text-muted">
                  <span className="h-2 w-2 rounded-[3px]" style={{ background: cat.color }} />
                  {cat.label}
                  <span className="tabular font-semibold text-ink">{fmtDuration(mins)}</span>
                </span>
              ))}
            </div>
          </>
        ) : (
          <p className="mt-2 text-[12px] text-muted">
            ยังไม่วางแผนกิจกรรม — เพิ่ม{catById("deep").label}หรือหมวดอื่น ๆ แล้วกราฟจะมาตรงนี้
          </p>
        )}
      </div>
    </section>
  );
}
