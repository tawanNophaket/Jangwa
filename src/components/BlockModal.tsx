import { useEffect, useState } from "react";
import type { Block, BlockDraft, CategoryId } from "../types";
import { CATEGORIES } from "../types";
import { HOUR_END, clamp, labelToMinutes, minutesToLabel } from "../utils/time";
import { IconTrash, IconX } from "./Icons";

export interface ModalState {
  dateLabel: string;
  start: number;
  block: Block | null;
}

interface Props {
  state: ModalState | null;
  onClose: () => void;
  onSave: (d: BlockDraft) => void;
  onDelete: (id: string) => void;
}

const DURATIONS = [30, 60, 90, 120];

export default function BlockModal({ state, onClose, onSave, onDelete }: Props) {
  const [title, setTitle] = useState("");
  const [cat, setCat] = useState<CategoryId>("deep");
  const [start, setStart] = useState(540);
  const [end, setEnd] = useState(600);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!state) return;
    setTitle(state.block?.title ?? "");
    setCat(state.block?.category ?? "deep");
    setStart(state.block?.start ?? state.start);
    setEnd(state.block?.end ?? Math.min((state.block?.start ?? state.start) + 60, HOUR_END * 60));
    setError("");
  }, [state]);

  useEffect(() => {
    if (!state) return;
    const h = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [state, onClose]);

  if (!state) return null;

  const submit = () => {
    if (!title.trim()) {
      setError("พิมพ์ชื่อกิจกรรมก่อนนะ");
      return;
    }
    if (end <= start) {
      setError("เวลาสิ้นสุดต้องอยู่หลังเวลาเริ่ม");
      return;
    }
    onSave({ title: title.trim(), category: cat, start, end });
  };

  const timeInput =
    "h-11 w-full rounded-md border border-line bg-paper px-3 text-[15px] outline-none transition-colors focus:border-accent";

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center sm:p-6">
      <div className="anim-fade absolute inset-0 bg-[#0a0e16]/55" onClick={onClose} aria-hidden />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={state.block ? "แก้ไขกิจกรรม" : "วางแผนกิจกรรมใหม่"}
        className="anim-pop relative w-full rounded-t-xl border border-line bg-panel shadow-lift sm:max-w-[470px] sm:rounded-xl"
      >
        {/* มือจับแบบ bottom sheet */}
        <div className="flex justify-center pt-2.5 sm:hidden">
          <span className="h-1 w-10 rounded-full bg-line-strong" aria-hidden />
        </div>

        <div className="max-h-[88dvh] overflow-y-auto p-5 sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="font-display text-lg font-bold leading-tight">
                {state.block ? "แก้ไขกิจกรรม" : "วางแผนกิจกรรมใหม่"}
              </h2>
              <p className="mt-0.5 text-xs font-medium text-muted">สำหรับ{state.dateLabel}</p>
            </div>
            <button
              onClick={onClose}
              aria-label="ปิด"
              className="press grid h-9 w-9 shrink-0 place-items-center rounded-md text-muted hover:bg-soft hover:text-ink"
            >
              <IconX className="h-4.5 w-4.5" />
            </button>
          </div>

          <div className="mt-5 space-y-5">
            <div>
              <label htmlFor="block-title" className="mb-1.5 block text-xs font-bold text-muted">
                ชื่อกิจกรรม
              </label>
              <input
                id="block-title"
                autoFocus
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (error) setError("");
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") submit();
                }}
                placeholder="เช่น ทำงานโปรเจกต์, ออกกำลังกาย, อ่านหนังสือ…"
                className={`${timeInput} font-medium placeholder:font-normal placeholder:text-muted/60`}
              />
            </div>

            <div>
              <span className="mb-1.5 block text-xs font-bold text-muted">หมวดหมู่</span>
              <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
                {CATEGORIES.map((c) => {
                  const active = cat === c.id;
                  return (
                    <button
                      key={c.id}
                      onClick={() => setCat(c.id)}
                      className={`press inline-flex h-10 items-center gap-2 rounded-md border px-3 text-[13px] font-semibold transition-colors ${
                        active ? "border-transparent" : "border-line text-muted hover:border-line-strong hover:text-ink"
                      }`}
                      style={
                        active
                          ? {
                              background: `color-mix(in srgb, ${c.color} 13%, var(--panel))`,
                              boxShadow: `inset 0 0 0 1.5px ${c.color}`,
                              color: "var(--ink)",
                            }
                          : undefined
                      }
                    >
                      <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: c.color }} />
                      {c.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="block-start" className="mb-1.5 block text-xs font-bold text-muted">
                  เริ่ม
                </label>
                <input
                  id="block-start"
                  type="time"
                  className={timeInput}
                  value={minutesToLabel(start)}
                  min="00:00"
                  max="23:30"
                  step={300}
                  onChange={(e) => {
                    const m = labelToMinutes(e.target.value);
                    if (m != null) {
                      setStart(clamp(m, 0, 23 * 60 + 30));
                      setError("");
                    }
                  }}
                />
              </div>
              <div>
                <label htmlFor="block-end" className="mb-1.5 block text-xs font-bold text-muted">
                  สิ้นสุด
                </label>
                <input
                  id="block-end"
                  type="time"
                  className={timeInput}
                  value={minutesToLabel(end)}
                  min="00:30"
                  max="23:59"
                  step={300}
                  onChange={(e) => {
                    const m = labelToMinutes(e.target.value);
                    if (m != null) {
                      setEnd(clamp(m, 30, 23 * 60 + 59));
                      setError("");
                    }
                  }}
                />
              </div>
            </div>

            <div>
              <span className="mb-1.5 block text-xs font-bold text-muted">ระยะเวลาลัด</span>
              <div className="grid grid-cols-4 gap-1.5">
                {DURATIONS.map((d) => {
                  const active = end - start === d;
                  return (
                    <button
                      key={d}
                      onClick={() => {
                        setEnd(Math.min(start + d, 23 * 60 + 59));
                        setError("");
                      }}
                      className={`press h-9 rounded-md border text-[13px] font-bold ${
                        active ? "border-ink bg-ink text-paper" : "border-line text-muted hover:border-line-strong hover:text-ink"
                      }`}
                    >
                      {d >= 60 ? `${d / 60} ชม.` : `${d} น.`}
                    </button>
                  );
                })}
              </div>
            </div>

            {error && (
              <p role="alert" className="anim-fade rounded-md bg-soft px-3 py-2 text-xs font-semibold text-accent">
                {error}
              </p>
            )}
          </div>

          <div className="mt-6 flex items-center gap-2">
            {state.block && (
              <button
                onClick={() => onDelete(state.block!.id)}
                className="press inline-flex h-11 items-center gap-1.5 rounded-md px-3 text-[13px] font-semibold text-muted hover:bg-soft hover:text-accent"
              >
                <IconTrash className="h-4 w-4" />
                ลบ
              </button>
            )}
            <div className="ml-auto flex items-center gap-2">
              <button
                onClick={onClose}
                className="press h-11 rounded-md border border-line px-4 text-sm font-semibold text-muted hover:bg-soft hover:text-ink"
              >
                ยกเลิก
              </button>
              <button
                onClick={submit}
                className="press h-11 rounded-md bg-accent px-5 text-sm font-bold text-accent-ink shadow-card hover:bg-accent-deep"
              >
                {state.block ? "บันทึกการแก้ไข" : "เพิ่มลงตาราง"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
