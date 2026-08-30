let ctx: AudioContext | null = null;

/** เสียงเตือนนุ่ม ๆ เมื่อจบเซสชันโฟกัส */
export function chime() {
  try {
    const AC =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    ctx ??= new AC();
    if (ctx.state === "suspended") void ctx.resume();
    const t = ctx.currentTime;
    [660, 880].forEach((freq, i) => {
      const o = ctx!.createOscillator();
      const g = ctx!.createGain();
      o.type = "sine";
      o.frequency.value = freq;
      const at = t + i * 0.16;
      g.gain.setValueAtTime(0.0001, at);
      g.gain.exponentialRampToValueAtTime(0.11, at + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, at + 0.5);
      o.connect(g);
      g.connect(ctx!.destination);
      o.start(at);
      o.stop(at + 0.55);
    });
  } catch {
    /* เบราว์เซอร์ไม่รองรับเสียง — ข้ามไป */
  }
}
