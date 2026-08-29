import { useEffect, useState } from "react";
import type { Block, BlockDraft, CategoryId } from "../types";
import { CATEGORIES } from "../types";
import {
  HOUR_END,
  clamp,
  labelToMinutes,
  minutesToLabel,
} from "../utils/time";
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
    setEnd(
      state.block?.end ?? Math.min((state.block?.start ?? state.start) + 60, HOUR_END * 60)
    );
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
    "h-10 w-full rounded-md border border-line bg-paper px-3 text-sm outline-none transition-colors focus:border-accent";

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center p-3 sm:items-center sm:p-6">
      <div
        className="anim-fade absolute inset-0 bg-[#12100a]/55"
        onClick={onClose}
        aria-hidden
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={state.block ? "แก้ไขกิจกรรม" : "วางแผนกิจกรรมใหม่"}
        className="anim-pop relative w-full max-w-[460px] rounded-xl border border-line bg-panel p-5 shadow-lift"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-semibold leading-tight">
              {state.block ? "แก้ไขกิจกรรม" : "วางแผนกิจกรรมใหม่"}
            </h2>
            <p className="mt-0.5 text-xs text-muted">สำหรับ{state.dateLabel}</p>
          </div>
          <button
            onClick={onClose}
            aria-label="ปิด"
            className="grid h-8 w-8 shrink-0 place-items-center rounded-md text-muted transition-colors hover:bg-soft hover:text-ink"
          >
            <IconX className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 space-y-4">
          <div>
            <label htmlFor="block-title" className="mb-1.5 block text-xs font-semibold text-muted">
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
            <span className="mb-1.5 block text-xs font-semibold text-muted">หมวดหมู่</span>
            <div className="flex flex-wrap gap-1.5">
              {CATEGORIES.map((c) => {
                const active = cat === c.id;
                return (
                  <button
                    key={c.id}
                    onClick={() => setCat(c.id)}
                    className={`inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition-all duration-150 ${
                      active
                        ? "border-transparent text-ink shadow-sm"
                        : "border-line text-muted hover:border-line-strong hover:text-ink"
                    }`}
                    style={
                      active
                        ? {
                            background: `color-mix(in srgb, ${c.color} 14%, var(--panel))`,
                            boxShadow: `inset 0 0 0 1.5px ${c.color}`,
                          }
                        : undefined
                    }
                  >
                    <span className="h-2 w-2 rounded-full" style={{ background: c.color }} />
                    {c.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="block-start" className="mb-1.5 block text-xs font-semibold text-muted">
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
              <label htmlFor="block-end" className="mb-1.5 block text-xs font-semibold text-muted">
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
            <span className="mb-1.5 block text-xs font-semibold text-muted">ระยะเวลาลัด</span>
            <div className="flex gap-1.5">
              {DURATIONS.map((d) => {
                const active = end - start === d;
                return (
                  <button
                    key={d}
                    onClick={() => {
                      setEnd(Math.min(start + d, 23 * 60 + 59));
                      setError("");
                    }}
                    className={`h-7 flex-1 rounded-full border text-xs font-medium transition-colors ${
                      active
                        ? "border-ink bg-ink text-paper"
                        : "border-line text-muted hover:border-line-strong hover:text-ink"
                    }`}
                  >
                    {d >= 60 ? `${d / 60} ชม.` : `${d} น.`}
                  </button>
                );
              })}
            </div>
          </div>

          {error && (
            <p role="alert" className="anim-fade text-xs font-medium text-accent">
              {error}
            </p>
          )}
        </div>

        <div className="mt-5 flex items-center gap-2">
          {state.block && (
            <button
              onClick={() => onDelete(state.block!.id)}
              className="inline-flex h-10 items-center gap-1.5 rounded-md px-3 text-[13px] font-medium text-muted transition-colors hover:bg-soft hover:text-accent"
            >
              <IconTrash className="h-4 w-4" />
              ลบ
            </button>
          )}
          <div className="ml-auto flex items-center gap-2">
            <button
              onClick={onClose}
              className="h-10 rounded-md border border-line px-4 text-sm font-medium text-muted transition-colors hover:bg-soft hover:text-ink"
            >
              ยกเลิก
            </button>
            <button
              onClick={submit}
              className="h-10 rounded-md bg-accent px-5 text-sm font-semibold text-[#FFF6F0] transition-all hover:bg-accent-deep active:translate-y-px"
            >
              {state.block ? "บันทึกการแก้ไข" : "เพิ่มลงตาราง"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
