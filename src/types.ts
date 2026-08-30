export type CategoryId =
  | "deep"
  | "work"
  | "learn"
  | "health"
  | "personal"
  | "rest";

export interface Category {
  id: CategoryId;
  label: string;
  color: string;
}

export const CATEGORIES: Category[] = [
  { id: "deep", label: "งานลึก", color: "#7C3AED" },
  { id: "work", label: "งานทั่วไป", color: "#0E7490" },
  { id: "learn", label: "เรียนรู้", color: "#C77D0A" },
  { id: "health", label: "สุขภาพ", color: "#15803D" },
  { id: "personal", label: "ส่วนตัว", color: "#C02678" },
  { id: "rest", label: "พักผ่อน", color: "#64748B" },
];

export function catById(id: CategoryId): Category {
  return CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[0];
}

export interface Block {
  id: string;
  title: string;
  category: CategoryId;
  /** minutes from midnight */
  start: number;
  end: number;
  done: boolean;
}

export interface BlockDraft {
  title: string;
  category: CategoryId;
  start: number;
  end: number;
}

export type Priority = 1 | 2 | 3;

export const PRIORITIES: { value: Priority; label: string; color: string }[] = [
  { value: 3, label: "สำคัญมาก", color: "#D9414E" },
  { value: 2, label: "ปานกลาง", color: "#C77D0A" },
  { value: 1, label: "ทั่วไป", color: "#64748B" },
];

export interface Task {
  id: string;
  title: string;
  done: boolean;
  priority: Priority;
  createdAt: number;
}

export interface FocusDayLog {
  minutes: number;
  sessions: number;
}

export interface ToastItem {
  id: number;
  msg: string;
}
