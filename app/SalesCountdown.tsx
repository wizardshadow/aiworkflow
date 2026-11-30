"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { CountdownContent } from "../lib/site-content";
import { setScrollLocked } from "./SmoothScroll";

/** 1 декабря 2026, 00:00 по Москве, если в контенте нет даты. */
const FALLBACK_DEADLINE_MS = Date.UTC(2026, 10, 30, 21, 0, 0);
const FALLBACK_MESSAGE = "Большое спасибо за интерес к курсу, набор закрыт!";

function pad(n: number): string {
  return String(n).padStart(2, "0");
}

function parseDeadline(value: string | undefined): number {
  const raw = (value || "").trim();
  if (!raw) return FALLBACK_DEADLINE_MS;
  const hasZone = /(?:z|[+-]\d{2}:?\d{2})$/i.test(raw);
  const ms = Date.parse(hasZone ? raw : `${raw}+03:00`);
  return Number.isFinite(ms) ? ms : FALLBACK_DEADLINE_MS;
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

export default function SalesCountdown({
  countdown,
}: {
  countdown: CountdownContent;
}) {
  const titleId = useId();
  const gateRef = useRef<HTMLDivElement>(null);
  const [now, setNow] = useState<number | null>(null);
  const deadlineMs = parseDeadline(countdown.deadline);
  const timeClosed = now != null && now >= deadlineMs;
  const closed = countdown.closed || timeClosed;
  const label = now == null ? null : formatLeft(deadlineMs - now);
  const message = countdown.message.trim() || FALLBACK_MESSAGE;

  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    setScrollLocked(closed);
    const nodes = document.querySelectorAll("header, main, footer");
    nodes.forEach((el) => {
      if (closed) el.setAttribute("inert", "");
      else el.removeAttribute("inert");
    });
    return () => {
      setScrollLocked(false);
      nodes.forEach((el) => el.removeAttribute("inert"));
    };
  }, [closed]);

  useEffect(() => {
    if (closed) gateRef.current?.focus();
  }, [closed]);

  return (
    <>
      <div className="sales-bar" role="status" aria-live="polite">
        <p>
          До закрытия набора осталось <b>{label ?? "—"}</b>
        </p>
      </div>
      {closed ? (
        <>
          <div className="enrollment-shade" />
          <div
            ref={gateRef}
            className="enrollment-gate"
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            tabIndex={-1}
          >
            <p id={titleId}>{message}</p>
          </div>
        </>
      ) : null}
    </>
  );
}
