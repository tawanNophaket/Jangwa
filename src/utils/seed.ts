import type { Block, Task } from "../types";
import { addDays, dateKey, uid } from "./time";

/** ตัวอย่างตารางชีวิต 3 วันแรก เพื่อให้แอปมีชีวิตทันทีที่เปิดใช้ */
export function seedBlocks(): Record<string, Block[]> {
  const today = new Date();
  const k0 = dateKey(today);
  const k1 = dateKey(addDays(today, 1));
  const k2 = dateKey(addDays(today, 2));

  return {
    [k0]: [
      { id: uid(), title: "ออกกำลังกายยามเช้า", category: "health", start: 420, end: 465, done: true },
      { id: uid(), title: "งานลึก: ร่างรายงานประจำไตรมาส", category: "deep", start: 540, end: 660, done: false },
      { id: uid(), title: "ประชุมซิงก์งานทีม", category: "work", start: 660, end: 720, done: false },
      { id: uid(), title: "พักกลางวัน + งีบสั้น", category: "rest", start: 720, end: 780, done: false },
      { id: uid(), title: "ตอบอีเมลและงานย่อย", category: "work", start: 810, end: 870, done: false },
      { id: uid(), title: "อ่านหนังสือ 20 หน้า", category: "learn", start: 1230, end: 1290, done: false },
    ],
    [k1]: [
      { id: uid(), title: "วิ่งเช้า 5 กม.", category: "health", start: 390, end: 435, done: false },
      { id: uid(), title: "ออกแบบฟีเจอร์ใหม่", category: "deep", start: 600, end: 720, done: false },
      { id: uid(), title: "คลาสภาษาอังกฤษ", category: "learn", start: 1110, end: 1200, done: false },
    ],
    [k2]: [
      { id: uid(), title: "วางแผนสัปดาห์หน้า", category: "deep", start: 540, end: 600, done: false },
      { id: uid(), title: "เวลาครอบครัว", category: "personal", start: 1020, end: 1140, done: false },
    ],
  };
}

export function seedTasks(): Task[] {
  const now = Date.now();
  return [
    { id: uid(), title: "ส่งรายงานประจำสัปดาห์", done: false, priority: 3, createdAt: now - 4000 },
    { id: uid(), title: "จองคิวหมอฟัน", done: false, priority: 2, createdAt: now - 3000 },
    { id: uid(), title: "จ่ายบิลค่าไฟฟ้า", done: true, priority: 2, createdAt: now - 2000 },
    { id: uid(), title: "ซื้อของใช้เข้าบ้าน", done: false, priority: 1, createdAt: now - 1000 },
  ];
}
