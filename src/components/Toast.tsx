import type { ToastItem } from "../types";
import { IconCheck } from "./Icons";

export default function ToastStack({ toasts }: { toasts: ToastItem[] }) {
  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed bottom-24 left-1/2 z-[80] flex w-full max-w-sm -translate-x-1/2 flex-col items-center gap-2 px-4 sm:left-auto sm:right-6 sm:bottom-6 sm:translate-x-0 sm:items-end sm:px-0"
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          className="anim-toast flex items-center gap-3 rounded-lg bg-ink px-4 py-3 text-sm font-semibold text-paper shadow-lift"
        >
          <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-ok text-white">
            <IconCheck className="h-3 w-3" strokeWidth={3} />
          </span>
          {t.msg}
        </div>
      ))}
    </div>
  );
}
