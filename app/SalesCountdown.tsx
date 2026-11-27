"use client";

import { useEffect, useState } from "react";

/** Sales close at 00:00 on 1 December 2026, Moscow time (UTC+3). */
const DEADLINE_MS = Date.UTC(2026, 10, 30, 21, 0, 0);

function pad(n: number): string {
  return String(n).padStart(2, "0");
}

function formatLeft(ms: number): string {
  if (ms <= 0) return "00:00:00";
  const total = Math.floor(ms / 1000);
  const days = Math.floor(total / 86400);
  const hours = Math.floor((total % 86400) / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  const clock = `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
  if (days <= 0) return clock;
  const mod10 = days % 10;
  const mod100 = days % 100;
  const word =
    mod10 === 1 && mod100 !== 11
      ? "день"
      : mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)
        ? "дня"
        : "дней";
  return `${days} ${word} ${clock}`;
}

export default function SalesCountdown() {
  const [label, setLabel] = useState<string | null>(null);

  useEffect(() => {
    const tick = () => setLabel(formatLeft(DEADLINE_MS - Date.now()));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="sales-bar" role="status" aria-live="polite">
      <p>
        До закрытия продаж осталось{" "}
        <b>{label ?? "—"}</b>
      </p>
    </div>
  );
}
