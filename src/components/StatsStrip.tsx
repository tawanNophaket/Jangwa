import { fmtDuration } from "../utils/time";

interface Props {
  plannedMin: number;
  doneBlocks: number;
  totalBlocks: number;
  focusMin: number;
  tasksDone: number;
  tasksTotal: number;
}

function Stat({
  label,
  value,
  accent,
}: {
  label: string;
  value: string;
  accent?: boolean;
}) {
  return (
    <div className="min-w-0 px-4 py-4 sm:px-6">
      <div
        key={value}
        className={`tabular anim-pop truncate font-display text-[26px] font-bold leading-none ${
          accent ? "text-accent" : "text-ink"
        }`}
      >
        {value}
      </div>
      <div className="mt-1.5 text-[11px] font-medium tracking-[0.08em] text-muted">
        {label}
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
}: Props) {
  const pct = totalBlocks > 0 ? Math.round((doneBlocks / totalBlocks) * 100) : 0;

  return (
    <div className="overflow-hidden rounded-xl border border-line bg-panel shadow-card">
      <div className="grid grid-cols-2 divide-x divide-y divide-line sm:grid-cols-4 sm:divide-y-0">
        <Stat label="แผนที่วางไว้ในวันนี้ที่เลือก" value={fmtDuration(plannedMin)} />
        <Stat label="ตารางที่ทำเสร็จ" value={`${doneBlocks}/${totalBlocks}`} />
        <Stat label="เวลาโฟกัสวันนี้" value={fmtDuration(focusMin)} accent />
        <Stat label="สิ่งที่ต้องทำเสร็จ" value={`${tasksDone}/${tasksTotal}`} />
      </div>
      <div className="flex items-center gap-3 px-4 pb-3 sm:px-6">
        <div className="h-[3px] flex-1 overflow-hidden rounded-full bg-soft">
          <div
            className="h-full rounded-full bg-accent transition-[width] duration-700 ease-out"
            style={{ width: `${pct}%` }}
          />
        </div>
        <span className="tabular text-[11px] font-semibold text-muted">
          คืบหน้าตาราง {pct}%
        </span>
      </div>
    </div>
  );
}
