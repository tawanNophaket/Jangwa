import { useEffect, useRef, useState } from "react";
import { fmtDuration, pad2 } from "../utils/time";
import { IconBolt, IconPause, IconPlay, IconRotate } from "./Icons";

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

  const size = 148;
  const r = 64;
  const c = 2 * Math.PI * r;
  const mm = Math.floor(secondsLeft / 60);
  const ss = secondsLeft % 60;
  const cycleDots = cycle % 4;

  return (
    <section className="overflow-hidden rounded-xl border border-line bg-panel shadow-card">
      <header className="flex items-center gap-2.5 border-b border-line px-4 py-3">
        <IconBolt className="h-4 w-4 text-accent" />
        <h2 className="font-display text-[15px] font-semibold">นาฬิกาโฟกัส</h2>
        <span className="tabular ml-auto rounded-md bg-soft px-2 py-0.5 text-[11px] font-semibold text-muted">
          วันนี้ {fmtDuration(focusMinutes)} · {sessions} เซสชัน
        </span>
      </header>

      <div className="flex items-center gap-5 px-4 py-4 sm:px-5">
        {/* วงแหวน */}
        <div className="relative shrink-0">
          <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
            <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--soft)" strokeWidth="9" />
            <circle
              cx={size / 2}
              cy={size / 2}
              r={r}
              fill="none"
              stroke={modeId === "focus" ? "var(--accent)" : "var(--ok)"}
              strokeWidth="9"
              strokeLinecap="round"
              strokeDasharray={c}
              strokeDashoffset={c * (1 - progress)}
              transform={`rotate(-90 ${size / 2} ${size / 2})`}
              style={{ transition: "stroke-dashoffset 1s linear, stroke 0.3s" }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span key={secondsLeft} className="tabular anim-fade font-display text-[32px] font-extrabold leading-none tracking-tight">
              {pad2(mm)}:{pad2(ss)}
            </span>
            <span className="mt-1 text-[10.5px] font-semibold tracking-wide text-muted">{mode.label}</span>
          </div>
        </div>

        {/* ควบคุม */}
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold ${
                running ? "bg-accent text-accent-ink" : "bg-soft text-muted"
              }`}
            >
              {running && <span className="h-1.5 w-1.5 animate-ping rounded-full bg-accent-ink" />}
              {running ? (modeId === "focus" ? "กำลังโฟกัส…" : "พักสายตาก่อน…") : "พร้อมเริ่ม"}
            </span>
            {/* จุดรอบ Pomodoro */}
            <span className="ml-auto flex items-center gap-1" aria-label={`รอบที่ ${cycleDots} จาก 4`}>
              {[0, 1, 2, 3].map((i) => (
                <span
                  key={i}
                  className={`h-2 w-2 rounded-full transition-all duration-300 ${
                    i < cycleDots ? "scale-110 bg-accent" : "bg-line-strong"
                  }`}
                />
              ))}
            </span>
          </div>

          <div className="mt-3 grid grid-cols-3 gap-1 rounded-lg border border-line bg-paper p-1 text-[11.5px] font-semibold">
            {MODES.map((m) => (
              <button
                key={m.id}
                onClick={() => switchMode(m.id)}
                className={`press rounded-md px-1 py-1.5 ${
                  modeId === m.id ? "bg-ink text-paper shadow-sm" : "text-muted hover:text-ink"
                }`}
              >
                {m.label} {m.mins} น.
              </button>
            ))}
          </div>

          <div className="mt-3 flex items-center gap-2">
            <button
              onClick={() => setRunning((r) => !r)}
              aria-label={running ? "หยุดชั่วคราว" : "เริ่มจับเวลา"}
              className="press inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-md bg-accent font-display text-sm font-bold text-accent-ink shadow-card hover:bg-accent-deep"
            >
              {running ? <IconPause className="h-4 w-4" /> : <IconPlay className="h-4 w-4" />}
              {running ? "พักชั่วคราว" : "เริ่มจับเวลา"}
            </button>
            <button
              onClick={reset}
              aria-label="รีเซ็ตเวลา"
              className="press grid h-11 w-11 shrink-0 place-items-center rounded-md border border-line text-muted hover:bg-soft hover:text-ink"
            >
              <IconRotate className="h-4.5 w-4.5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
