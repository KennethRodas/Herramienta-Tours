"use client";

import type { CSSProperties } from "react";
import { cx as cn } from "./cx";

// How full a departure is, in words first: "8 cupos libres de 12".
// Lists (sm): a thin bar that fills as the departure sells.
// Booking panel and departure page (md/lg): one segment per seat, read like a
// seat map — free in sand, taken in pale blue, the visitor's group in cobalt —
// with a key under it. No ticket icons to decode.

export type SeatState = "taken" | "held" | "selected" | "free";

interface Props {
  capacity: number;
  /** Seats already sold. */
  taken: number;
  /** Seats the visitor is taking. */
  selected?: number;
  /** Seats held by other visitors right now. */
  held?: number;
  /** sm: one line and a thin bar (lists) · md/lg: one segment per seat and a key. */
  size?: "sm" | "md" | "lg";
  className?: string;
}

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

export function seatStates(capacity: number, taken: number, held = 0, selected = 0): SeatState[] {
  const t = clamp(taken, 0, capacity);
  const h = clamp(held, 0, capacity - t);
  const s = clamp(selected, 0, capacity - t - h);
  return Array.from({ length: capacity }, (_, i) => {
    if (i < t) return "taken";
    if (i < t + h) return "held";
    if (i < t + h + s) return "selected";
    return "free";
  });
}

const SWATCH: Record<SeatState, string> = {
  taken: "bg-cobalt-300",
  // Held by someone else right now: as unavailable as a sold seat, for the visitor.
  held: "bg-cobalt-300",
  selected: "bg-cobalt-800",
  free: "bg-sand-300",
};

/** "8 cupos libres", "Últimos 2 cupos", "Llena": the sentence that carries the meaning. */
export function seatsSentence(free: number) {
  if (free <= 0) return "Llena";
  if (free === 1) return "Último cupo";
  if (free <= 3) return `Últimos ${free} cupos`;
  return `${free} cupos libres`;
}

export function BoletoStrip({ capacity, taken, selected = 0, held = 0, size = "md", className }: Props) {
  const cells = seatStates(capacity, taken, held, selected);
  const count = (s: SeatState) => cells.filter((c) => c === s).length;
  const free = count("free");
  const mine = count("selected");
  const othersHeld = count("held");
  const occupied = count("taken");
  const short = free <= 3;

  if (size === "sm") {
    const fill = capacity ? (occupied + othersHeld) / capacity : 0;
    return (
      <div className={cn("flex min-w-0 flex-col gap-1.5", className)}>
        <p className={cn("text-small font-semibold leading-none tabular", short ? "text-stamp" : "text-ink")}>
          {seatsSentence(free)}
          {free > 0 ? <span className="font-normal text-ink-soft"> de {capacity}</span> : null}
        </p>
        <span aria-hidden className="relative block h-1.5 w-full max-w-40 overflow-hidden rounded-full bg-sand-300">
          <span
            className="absolute inset-0 origin-left rounded-full bg-cobalt-600 transition-transform duration-300 ease-out"
            style={{ transform: `scaleX(${fill})` }}
          />
        </span>
      </div>
    );
  }

  const unavailable = occupied + othersHeld;
  const key: [SeatState, number, string][] = [
    ["selected", mine, "tu grupo"],
    ["free", free, free === 1 ? "libre" : "libres"],
    ["taken", unavailable, unavailable === 1 ? "ocupado" : "ocupados"],
  ];

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <p className={cn("text-body font-semibold leading-tight tabular", short ? "text-stamp" : "text-ink")}>
        {seatsSentence(free)}
        {free > 0 ? <span className="font-normal text-ink-soft"> de {capacity}</span> : null}
      </p>
      <div aria-hidden className={cn("grid gap-[3px]", size === "lg" ? "h-5" : "h-4")} style={{ gridTemplateColumns: `repeat(${capacity}, minmax(0, 1fr))` } as CSSProperties}>
        {cells.map((state, i) => (
          <span key={i} data-seat={state} className={cn("rounded-full transition-colors duration-200 ease-out", SWATCH[state])} />
        ))}
      </div>
      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-small text-ink-soft">
        {key
          .filter(([, n]) => n > 0)
          .map(([state, n, label]) => (
            <li key={state} className="inline-flex items-center gap-1.5">
              <span aria-hidden className={cn("inline-block h-2.5 w-4 rounded-full", SWATCH[state])} />
              <span className="tabular font-semibold text-ink">{n}</span> {label}
            </li>
          ))}
      </ul>
    </div>
  );
}
