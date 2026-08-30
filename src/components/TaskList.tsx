import { useState, type FormEvent } from "react";
import type { Priority, Task } from "../types";
import { PRIORITIES } from "../types";
import { IconFlag, IconListChecks, IconPlus, IconTrash } from "./Icons";

type Filter = "all" | "active" | "done";

interface Props {
  tasks: Task[];
  onAdd: (title: string, priority: Priority) => void;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onClearDone: () => void;
}

const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "ทั้งหมด" },
  { id: "active", label: "เหลือ" },
  { id: "done", label: "เสร็จแล้ว" },
];

export default function TaskList({ tasks, onAdd, onToggle, onDelete, onClearDone }: Props) {
  const [text, setText] = useState("");
  const [prio, setPrio] = useState<Priority>(2);
  const [filter, setFilter] = useState<Filter>("all");

  const doneCount = tasks.filter((t) => t.done).length;
  const activeCount = tasks.length - doneCount;
  const pct = tasks.length > 0 ? Math.round((doneCount / tasks.length) * 100) : 0;

  const visible = tasks.filter((t) =>
    filter === "all" ? true : filter === "done" ? t.done : !t.done
  );

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const v = text.trim();
    if (!v) return;
    onAdd(v, prio);
    setText("");
  };

  return (
    <section className="overflow-hidden rounded-xl border border-line bg-panel shadow-card">
      <header className="flex items-center gap-2.5 border-b border-line px-4 py-3">
        <IconListChecks className="h-4 w-4 text-accent" />
        <h2 className="font-display text-[15px] font-semibold">สิ่งที่ต้องทำ</h2>
        <span className="tabular ml-auto rounded-md bg-soft px-2 py-0.5 text-[11px] font-semibold text-muted">
          เหลือ {activeCount}
        </span>
      </header>

      <div className="p-3.5 sm:p-4">
        <form onSubmit={submit} className="flex items-center gap-1.5">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="เพิ่มสิ่งที่ต้องทำ…"
            aria-label="เพิ่มสิ่งที่ต้องทำ"
            className="h-11 min-w-0 flex-1 rounded-md border border-line bg-paper px-3 text-sm outline-none transition-colors placeholder:text-muted/60 focus:border-accent"
          />
          <div className="flex items-center gap-1" role="radiogroup" aria-label="ระดับความสำคัญ">
            {PRIORITIES.map((p) => (
              <button
                key={p.value}
                type="button"
                role="radio"
                aria-checked={prio === p.value}
                title={p.label}
                onClick={() => setPrio(p.value)}
                className={`press grid h-9 w-9 place-items-center rounded-md border ${
                  prio === p.value ? "border-ink bg-soft" : "border-line hover:border-line-strong"
                }`}
              >
                <IconFlag className="h-4 w-4" style={{ color: p.color }} />
              </button>
            ))}
          </div>
          <button
            type="submit"
            aria-label="เพิ่ม"
            className="press grid h-11 w-11 shrink-0 place-items-center rounded-md bg-accent text-accent-ink hover:bg-accent-deep"
          >
            <IconPlus className="h-4.5 w-4.5" strokeWidth={2.5} />
          </button>
        </form>

        <div className="mt-3 flex rounded-md border border-line p-0.5 text-xs font-bold">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              className={`flex-1 rounded px-2 py-1.5 transition-colors duration-150 ${
                filter === f.id ? "bg-ink text-paper" : "text-muted hover:text-ink"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <ul className="scroll-slim mt-1.5 max-h-[320px] divide-y divide-line overflow-y-auto">
          {visible.map((t) => {
            const p = PRIORITIES.find((x) => x.value === t.priority) ?? PRIORITIES[2];
            return (
              <li key={t.id} className="group flex items-start gap-3 px-1 py-2.5">
                <button
                  aria-label={t.done ? "ทำเครื่องหมายว่ายังไม่เสร็จ" : "ทำเครื่องหมายว่าเสร็จแล้ว"}
                  onClick={() => onToggle(t.id)}
                  className={`press mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 transition-all duration-200 ${
                    t.done ? "border-accent bg-accent text-accent-ink" : "border-line-strong text-transparent hover:border-accent"
                  }`}
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round" className="h-2.5 w-2.5">
                    <path
                      d="M4.5 12.5l5 5L20 6.5"
                      pathLength={1}
                      style={{
                        strokeDasharray: 1,
                        strokeDashoffset: t.done ? 0 : 1,
                        transition: "stroke-dashoffset 0.25s ease 0.05s",
                      }}
                    />
                  </svg>
                </button>
                <span
                  className={`min-w-0 flex-1 break-words text-sm leading-snug transition-all duration-200 ${
                    t.done ? "text-muted line-through" : ""
                  }`}
                >
                  {t.title}
                </span>
                <span title={`ความสำคัญ: ${p.label}`} className="mt-1 shrink-0">
                  <IconFlag className="h-3.5 w-3.5" style={{ color: p.color }} />
                </span>
                <button
                  aria-label="ลบงานนี้"
                  onClick={() => onDelete(t.id)}
                  className="press mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded text-muted opacity-100 hover:bg-soft hover:text-accent lg:opacity-0 lg:group-hover:opacity-100"
                >
                  <IconTrash className="h-3.5 w-3.5" />
                </button>
              </li>
            );
          })}
          {visible.length === 0 && (
            <li className="px-1 py-8 text-center text-[13px] text-muted">
              {filter === "done"
                ? "ยังไม่มีงานที่เสร็จ — ลองติ๊กถูกสักงานสิ"
                : filter === "active"
                  ? "ไม่มีงานค้างแล้ว เก่งมาก!"
                  : "ยังไม่มีสิ่งที่ต้องทำ เพิ่มงานแรกได้เลย"}
            </li>
          )}
        </ul>

        <div className="mt-1 border-t border-line pt-2.5">
          <div className="flex items-center justify-between text-[11px] font-semibold text-muted">
            <span className="tabular">
              เสร็จแล้ว {doneCount} จาก {tasks.length} งาน
            </span>
            {doneCount > 0 && (
              <button
                onClick={onClearDone}
                className="font-semibold underline decoration-line-strong underline-offset-2 transition-colors hover:text-accent"
              >
                ล้างงานที่เสร็จแล้ว
              </button>
            )}
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-soft">
            <div
              className="h-full rounded-full bg-ok transition-[width] duration-500 ease-out"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
