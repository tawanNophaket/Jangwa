import { useCallback, useEffect, useRef, useState } from "react";
import type { Block, BlockDraft, FocusDayLog, Priority, Task, ToastItem } from "./types";
import { useLocalStorage } from "./hooks/useLocalStorage";
import { seedBlocks, seedTasks } from "./utils/seed";
import {
  HOUR_END,
  HOUR_START,
  clamp,
  dateKey,
  sameDay,
  thaiDateLong,
  uid,
} from "./utils/time";
import { chime } from "./utils/chime";
import TopBar from "./components/TopBar";
import StatsStrip from "./components/StatsStrip";
import WeekStrip from "./components/WeekStrip";
import Timeline from "./components/Timeline";
import BlockModal, { type ModalState } from "./components/BlockModal";
import FocusTimer from "./components/FocusTimer";
import TaskList from "./components/TaskList";
import ToastStack from "./components/Toast";

/** หน้าปัดนาฬิกาขนาดใหญ่หมุนช้า ๆ เป็นฉากหลัง */
function DialBackground() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed -right-44 -top-44 z-0 hidden h-[600px] w-[600px] text-ink opacity-[0.05] sm:block"
    >
      <svg viewBox="0 0 200 200" className="spin-slower h-full w-full">
        <circle cx="100" cy="100" r="98" fill="none" stroke="currentColor" strokeWidth="0.6" />
        <circle cx="100" cy="100" r="68" fill="none" stroke="currentColor" strokeWidth="0.35" />
        {Array.from({ length: 60 }, (_, i) => {
          const a = (i * 6 * Math.PI) / 180;
          const r1 = i % 5 === 0 ? 87 : 93;
          return (
            <line
              key={i}
              x1={100 + Math.sin(a) * r1}
              y1={100 - Math.cos(a) * r1}
              x2={100 + Math.sin(a) * 98}
              y2={100 - Math.cos(a) * 98}
              stroke="currentColor"
              strokeWidth={i % 5 === 0 ? 1 : 0.4}
            />
          );
        })}
        <line x1="100" y1="100" x2="100" y2="32" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
        <line x1="100" y1="100" x2="146" y2="121" stroke="currentColor" strokeWidth="0.8" strokeLinecap="round" />
        <circle cx="100" cy="100" r="3.2" fill="currentColor" />
      </svg>
    </div>
  );
}

export default function App() {
  const [theme, setTheme] = useLocalStorage<"light" | "dark">("jangwa.theme", "light");
  const [blocks, setBlocks] = useLocalStorage<Record<string, Block[]>>(
    "jangwa.blocks.v1",
    seedBlocks
  );
  const [tasks, setTasks] = useLocalStorage<Task[]>("jangwa.tasks.v1", seedTasks);
  const [focus, setFocus] = useLocalStorage<Record<string, FocusDayLog>>(
    "jangwa.focus.v1",
    () => ({})
  );

  const [selected, setSelected] = useState(() => new Date());
  const [modal, setModal] = useState<ModalState | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [confirmReset, setConfirmReset] = useState(false);
  const resetTimer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(resetTimer.current), []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const toast = useCallback((msg: string) => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t.slice(-2), { id, msg }]);
    window.setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 2600);
  }, []);

  /* ---------- schedule blocks ---------- */
  const selKey = dateKey(selected);
  const dayBlocks = (blocks[selKey] ?? []).slice().sort((a, b) => a.start - b.start);
  const plannedMin = dayBlocks.reduce((s, b) => s + Math.max(0, b.end - b.start), 0);
  const doneBlocks = dayBlocks.filter((b) => b.done).length;

  const todayKey = dateKey(new Date());
  const todayFocus = focus[todayKey] ?? { minutes: 0, sessions: 0 };
  const tasksDone = tasks.filter((t) => t.done).length;

  const openCreate = (start: number) =>
    setModal({ dateLabel: thaiDateLong(selected), start, block: null });

  const openEdit = (b: Block) =>
    setModal({ dateLabel: thaiDateLong(selected), start: b.start, block: b });

  const handleSave = (d: BlockDraft) => {
    if (!modal) return;
    setBlocks((prev) => {
      const list = prev[selKey] ?? [];
      if (modal.block) {
        return {
          ...prev,
          [selKey]: list.map((b) => (b.id === modal.block!.id ? { ...b, ...d } : b)),
        };
      }
      return {
        ...prev,
        [selKey]: [...list, { id: uid(), done: false, ...d }].sort(
          (a, b) => a.start - b.start
        ),
      };
    });
    toast(modal.block ? "บันทึกการแก้ไขแล้ว" : `เพิ่ม "${d.title}" ลงตารางแล้ว`);
    setModal(null);
  };

  const handleDeleteBlock = (id: string) => {
    setBlocks((prev) => ({
      ...prev,
      [selKey]: (prev[selKey] ?? []).filter((b) => b.id !== id),
    }));
    toast("ลบกิจกรรมออกจากตารางแล้ว");
    setModal(null);
  };

  const toggleBlockDone = (id: string) => {
    setBlocks((prev) => ({
      ...prev,
      [selKey]: (prev[selKey] ?? []).map((b) =>
        b.id === id ? { ...b, done: !b.done } : b
      ),
    }));
  };

  const handleTopAdd = () => {
    let start = 9 * 60;
    if (sameDay(selected, new Date())) {
      const n = new Date();
      const m = n.getHours() * 60 + n.getMinutes();
      start = clamp(Math.ceil((m + 15) / 60) * 60, HOUR_START * 60, (HOUR_END - 1) * 60);
    }
    openCreate(start);
  };

  /* ---------- tasks ---------- */
  const addTask = (title: string, priority: Priority) => {
    setTasks((prev) => [
      { id: uid(), title, done: false, priority, createdAt: Date.now() },
      ...prev,
    ]);
    toast("เพิ่มสิ่งที่ต้องทำแล้ว");
  };
  const toggleTask = (id: string) =>
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  const deleteTask = (id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
    toast("ลบสิ่งที่ต้องทำแล้ว");
  };
  const clearDoneTasks = () => {
    setTasks((prev) => prev.filter((t) => !t.done));
    toast("ล้างงานที่เสร็จแล้ว");
  };

  /* ---------- ล้างข้อมูลทั้งหมด (ยืนยัน 2 จังหวะ) ---------- */
  const resetAll = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      window.clearTimeout(resetTimer.current);
      resetTimer.current = window.setTimeout(() => setConfirmReset(false), 3500);
      return;
    }
    window.clearTimeout(resetTimer.current);
    setBlocks({});
    setTasks([]);
    setFocus({});
    setConfirmReset(false);
    toast("ล้างข้อมูลแล้ว — เริ่มวางแผนใหม่ได้เลย");
  };

  /* ---------- focus ---------- */
  const handleFocusComplete = (mins: number) => {
    chime();
    setFocus((prev) => ({
      ...prev,
      [todayKey]: {
        minutes: (prev[todayKey]?.minutes ?? 0) + mins,
        sessions: (prev[todayKey]?.sessions ?? 0) + 1,
      },
    }));
    toast(`โฟกัสครบเซสชัน — บันทึกแล้ว ${mins} นาที`);
  };

  return (
    <div className="min-h-screen font-sans text-ink">
      <DialBackground />
      <TopBar
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === "light" ? "dark" : "light"))}
        onAdd={handleTopAdd}
      />

      <main className="mx-auto grid max-w-[1180px] items-start gap-5 px-4 pb-8 pt-5 lg:grid-cols-[minmax(0,1fr)_350px] lg:px-6">
        <div className="reveal lg:col-span-2">
          <StatsStrip
            plannedMin={plannedMin}
            doneBlocks={doneBlocks}
            totalBlocks={dayBlocks.length}
            focusMin={todayFocus.minutes}
            tasksDone={tasksDone}
            tasksTotal={tasks.length}
          />
        </div>

        <section className="flex min-w-0 flex-col gap-5">
          <div className="reveal" style={{ animationDelay: "90ms" }}>
            <WeekStrip selected={selected} onSelect={setSelected} blocks={blocks} />
          </div>
          <div className="reveal" style={{ animationDelay: "180ms" }}>
            <Timeline
              date={selected}
              blocks={dayBlocks}
              onSelectDate={setSelected}
              onSlotClick={openCreate}
              onBlockClick={openEdit}
              onToggleDone={toggleBlockDone}
            />
          </div>
        </section>

        <aside className="flex flex-col gap-5">
          <div className="reveal" style={{ animationDelay: "130ms" }}>
            <FocusTimer
              sessions={todayFocus.sessions}
              focusMinutes={todayFocus.minutes}
              onCompleteFocus={handleFocusComplete}
            />
          </div>
          <div className="reveal" style={{ animationDelay: "220ms" }}>
            <TaskList
              tasks={tasks}
              onAdd={addTask}
              onToggle={toggleTask}
              onDelete={deleteTask}
              onClearDone={clearDoneTasks}
            />
          </div>
        </aside>
      </main>

      <footer className="relative z-10 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 px-4 pb-8 pt-2 text-xs text-muted">
        <span className="flex items-center gap-2">
          <span className="relative flex h-2 w-2" aria-hidden>
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#3E8A4E] opacity-45" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-[#3E8A4E]" />
          </span>
          บันทึกอัตโนมัติในเครื่องนี้ · ไม่ต้องล็อกอิน
        </span>
        <span className="hidden h-3 w-px bg-line-strong sm:block" aria-hidden />
        <span>จังหวะ — ทุกนาทีมีจังหวะของมัน</span>
        <span className="hidden h-3 w-px bg-line-strong sm:block" aria-hidden />
        <button
          onClick={resetAll}
          className={`rounded-md px-2 py-1 font-medium transition-all duration-200 ${
            confirmReset
              ? "anim-pop bg-accent text-[#FFF6F0] shadow-card"
              : "underline decoration-line-strong underline-offset-4 hover:text-accent"
          }`}
        >
          {confirmReset ? "คลิกอีกครั้งเพื่อยืนยันการล้าง" : "ล้างข้อมูลทั้งหมด"}
        </button>
      </footer>

      <BlockModal
        state={modal}
        onClose={() => setModal(null)}
        onSave={handleSave}
        onDelete={handleDeleteBlock}
      />
      <ToastStack toasts={toasts} />
    </div>
  );
}
