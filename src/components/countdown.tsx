"use client";

import { useEffect, useState } from "react";

// Live countdown to a date. Client component because it ticks every minute.
// The prop is an ISO string, not a Date: props cross the server→client
// boundary as serialized JSON, and strings survive that trip losslessly.
export function Countdown({ targetIso }: { targetIso: string }) {
  const [parts, setParts] = useState<{ d: number; h: number; m: number } | null>(
    null, // null until mounted — server can't know "now", so render nothing first
  );

  useEffect(() => {
    const target = new Date(targetIso).getTime();
    const tick = () => {
      const diff = Math.max(0, target - Date.now());
      setParts({
        d: Math.floor(diff / 86_400_000),
        h: Math.floor(diff / 3_600_000) % 24,
        m: Math.floor(diff / 60_000) % 60,
      });
    };
    tick();
    const id = setInterval(tick, 60_000);
    return () => clearInterval(id);
  }, [targetIso]);

  if (!parts) return null;

  const units = [
    { value: parts.d, label: "days" },
    { value: parts.h, label: "hrs" },
    { value: parts.m, label: "min" },
  ];

  return (
    <div className="flex gap-3" role="timer" aria-label="Countdown to event">
      {units.map(({ value, label }) => (
        <div
          key={label}
          className="flex min-w-16 flex-col items-center rounded-xl bg-brand-600/10 px-3 py-2 dark:bg-brand-400/10"
        >
          <span className="font-display text-2xl font-bold tabular-nums text-brand-700 dark:text-brand-300">
            {value}
          </span>
          <span className="text-xs font-medium text-muted">{label}</span>
        </div>
      ))}
    </div>
  );
}
