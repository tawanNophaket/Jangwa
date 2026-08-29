import { useEffect, useState } from "react";

export function useLocalStorage<T>(key: string, initial: T | (() => T)) {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key);
      if (raw != null) return JSON.parse(raw) as T;
    } catch {
      /* ข้อมูลเสียหาย — ใช้ค่าเริ่มต้น */
    }
    return typeof initial === "function" ? (initial as () => T)() : initial;
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* พื้นที่เต็มหรือโหมด private — ข้ามการบันทึก */
    }
  }, [key, value]);

  return [value, setValue] as const;
}
