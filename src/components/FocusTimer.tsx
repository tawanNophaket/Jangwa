import { useEffect, useRef, useState } from "react";
import { fmtDuration, pad2 } from "../utils/time";
import { IconPause, IconPlay, IconRotate, IconTarget } from "./Icons";

const MODES = [
  { id: "focus", label: "โฟกัส", mins: 25 },
  { id: "short", label: "พักสั้น", mins: 5 },
  { id: "long", label: "พักยาว", mins: 15 },
] as const;

type ModeId = (typeof MODES)[number]["id"];

interface Props {
  sessions: number;
  focusMinutes: number;
  onCompleteFocus: (mins: number) => void;
}

export default function FocusTimer({ sessions, focusMinutes, onCompleteFocus }: Props) {
  const [modeId, setModeId] = useState<ModeId>("focus");
  const [secondsLeft, setSecondsLeft] = useState(MODES[0].mins * 60);
  const [running, setRunning] = useState(false);
  const [cycle, setCycle] = useState(0);
  const completeRef = useRef(onCompleteFocus);
  completeRef.current = onCompleteFocus;

  const mode = MODES.find((m) => m.id === modeId)!;
  const total = mode.mins * 60;
  const progress = secondsLeft / total;

  useEffect(() => {
    if (!running) return;
    const t = window.setInterval(() => setSecondsLeft((s) => s - 1), 1000);
    return () => window.clearInterval(t);
  }, [running, modeId]);

  // เมื่อหมดเวลา → บันทึก/สลับโหมด
  useEffect(() => {
    if (secondsLeft > 0 || !running) return;
    setRunning(false);
    if (modeId === "focus") {
      completeRef.current(MODES[0].mins);
      const nextCycle = cycle + 1;
      setCycle(nextCycle);
      const next: ModeId = nextCycle % 4 === 0 ? "long" : "short";
      setModeId(next);
      setSecondsLeft(MODES.find((m) => m.id === next)!.mins * 60);
    } else {
      setModeId("focus");
      setSecondsLeft(MODES[0].mins * 60);
    }
  }, [secondsLeft, running, modeId, cycle]);

  const switchMode = (id: ModeId) => {
    setModeId(id);
    setSecondsLeft(MODES.find((m) => m.id === id)!.mins * 60);
    setRunning(false);
  };

  const reset = () => {
    setSecondsLeft(total);
    setRunning(false);
  };

  const size = 196;
  const r = 86;
  const c = 2 * Math.PI * r;

  return (
    <section className="rounded-xl border border-line bg-panel shadow-card">
      <header className="flex items-center gap-2.5 border-b border-line px-5 py-3.5">
        <IconTarget className="h-4 w-4 text-accent" />
        <h2 className="font-display text-[15px] font-semibold">นาฬิกาโฟกัส</h2>
        <span className="ml-auto text-[11px] font-medium text-muted">Pomodoro 25/5</span>
      </header>

      <div className="flex flex-col items-center px-5 pb-5 pt-4">
        <div className="grid grid-cols-3 gap-1 self-stretch rounded-lg border border-line bg-paper p-1 text-xs font-medium">
          {MODES.map((m) => (
            <button
              key={m.id}
              onClick={() => switchMode(m.id)}
              className={`rounded-md px-2 py-1.5 transition-all duration-200 ${
                modeId === m.id
                  ? "bg-ink text-paper shadow-sm"
                  : "text-muted hover:text-ink"
              }`}
            >
              {m.label} {m.mins} น.
            </button>
          ))}
        </div>

        <div className="relative mt-4">
          <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
            <circle
              cx={size / 2}
              cy={size / 2}
              r={r}
              fill="none"
              stroke="var(--soft)"
              strokeWidth="8"
            />
            <circle
              cx={size / 2}
              cy={size / 2}
              r={r}
              fill="none"
              stroke="var(--accent)"
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={c}
              strokeDashoffset={c * (1 - progress)}
              transform={`rotate(-90 ${size / 2} ${size / 2})`}
              style={{ transition: "stroke-dashoffset 1s linear" }}
            />
            {Array.from({ length: 12 }, (_, i) => {
              const a = (i * 30 * Math.PI) / 180;
              const x1 = size / 2 + Math.sin(a) * 74;
              const y1 = size / 2 - Math.cos(a) * 74;
              const x2 = size / 2 + Math.sin(a) * 70;
              const y2 = size / 2 - Math.cos(a) * 70;
              return (
                <line
                  key={i}
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke="var(--line-strong)"
                  strokeWidth="1.5"
                />
              );
            })}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="tabular font-display text-5xl font-bold leading-none">
              {pad2(Math.floor(Math.max(secondsLeft, 0) / 60))}:
              {pad2(Math.max(secondsLeft, 0) % 60)}
            </span>
            <span className="mt-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">
              {mode.label}
            </span>
          </div>
        </div>

        <div className="mt-4 flex w-full items-center gap-2">
          <button
            onClick={() => setRunning((r0) => !r0)}
            className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-md bg-accent text-sm font-semibold text-[#FFF6F0] transition-all duration-200 hover:bg-accent-deep active:translate-y-px"
          >
            {running ? (
              <>
                <IconPause className="h-4 w-4" /> หยุดชั่วคราว
              </>
            ) : (
              <>
                <IconPlay className="h-4 w-4" /> เริ่มโฟกัส
              </>
            )}
          </button>
          <button
            onClick={reset}
            aria-label="เริ่มนับใหม่"
            className="grid h-11 w-11 place-items-center rounded-md border border-line text-muted transition-colors hover:bg-soft hover:text-ink"
          >
            <IconRotate className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 flex w-full items-center gap-2.5">
          <span className="text-[11px] font-semibold text-muted">วันนี้</span>
          <div className="flex flex-1 items-center gap-1.5">
            {sessions > 0 ? (
              Array.from({ length: Math.min(sessions, 8) }, (_, i) => (
                <span key={i} className="anim-grow h-2 w-2 rounded-full bg-accent" style={{ animationDelay: `${i * 40}ms` }} />
              ))
            ) : (
              <span className="text-[11px] text-muted">ยังไม่มีการโฟกัส — กดเริ่มได้เลย</span>
            )}
          </div>
          <span className="tabular text-[11px] font-semibold text-muted">
            {sessions} เซสชัน · {fmtDuration(focusMinutes)}
          </span>
        </div>
      </div>
    </section>
  );
}
