"use client";

import Image from "next/image";
import { useState } from "react";
import { BoletoStrip, seatsSentence } from "@/components/booking/boleto-strip";
import { useMedia } from "@/components/booking/use-media";
import { TerrainMap } from "@/components/map";
import { LiquidTabBar } from "@/components/nav/liquid-tabbar";
import { ButtonLink } from "@/components/ui/button";
import { DIFFICULTY_LABEL, DIFFICULTY_ORDER } from "@/content/catalog";
import { PHOTO_CREDITS } from "@/content/photo-credits";
import { formatDayShort, formatDuration, formatKm, formatTime, formatUsd } from "@/lib/domain/format";
import type { Difficulty, Tour } from "@/lib/domain/types";
import { useNextDepartures, useTours, type DepartureView } from "@/lib/sim/hooks";
import { cn } from "@/lib/utils";

// Home, first screen: every adventure on the 3D relief of El Salvador, with the
// difficulty filter above it. Pick one (its button above the map, or its route
// on the map) and the camera flies to it; its card says what it is, when it
// leaves next and how many seats are left.

const CARD_WIDTH = 368;

type Filter = "todas" | Difficulty;
const FILTERS = [{ id: "todas", label: "Todas" }, ...DIFFICULTY_ORDER.map((d) => ({ id: d, label: DIFFICULTY_LABEL[d] }))];

export function HomeMap() {
  const tours = useTours();
  const next = useNextDepartures();
  const desktop = useMedia("(min-width: 1024px)");
  const [difficulty, setDifficulty] = useState<Filter>("todas");
  const [focus, setFocus] = useState<string | null>(null);
  const [hover, setHover] = useState<string | null>(null);
  const visible = difficulty === "todas" ? tours : tours.filter((t) => t.difficulty === difficulty);
  const tour = visible.find((t) => t.id === focus) ?? null;
  const filterBy = (f: Filter) => {
    setDifficulty(f);
    // The chosen adventure leaves with its difficulty; the map then frames the rest.
    if (focus && f !== "todas" && tours.find((t) => t.id === focus)?.difficulty !== f) setFocus(null);
  };
  const card = tour ? <TourPick key={tour.id} tour={tour} dep={next?.[tour.id]} loading={next === null} compact={!desktop} /> : null;

  return (
    <section aria-labelledby="inicio-titulo" className="field-ink pb-[var(--section-gap)]">
      <div className="mx-auto max-w-[1520px] px-[var(--gutter)] pt-4 md:pt-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
          <div>
            <h1 id="inicio-titulo" className="font-display text-[clamp(2.4rem,4.6vw,4.25rem)] font-bold uppercase leading-[0.9] tracking-[-0.01em]">
              Tours de aventura en El Salvador
            </h1>
            <p className="mt-3 max-w-[52ch] text-body leading-snug">Elegí una aventura para ver su ruta en 3D, las fechas y los cupos libres.</p>
          </div>
          <div className="w-full lg:w-[34rem] lg:shrink-0">
            <LiquidTabBar
              variant="segmented"
              tabs={FILTERS}
              activeId={difficulty}
              onSelect={(id) => filterBy(id as Filter)}
              ariaLabel="Dificultad"
              className="w-full [&_.lg-inner]:grid-cols-[repeat(5,auto)]! [&_.lg-inner]:justify-between! [&_.lg-item]:px-1! [&_.lg-item]:text-[14px]! sm:[&_.lg-item]:text-[16px]!"
            />
          </div>
        </div>

        <div
          role="group"
          aria-label="Aventuras"
          className="-mx-[var(--gutter)] mt-5 flex gap-2 overflow-x-auto px-[var(--gutter)] pb-1 [scrollbar-width:none]"
        >
          <Chip active={focus === null} onClick={() => setFocus(null)}>
            Todas
          </Chip>
          {visible.map((t) => (
            <Chip key={t.id} active={focus === t.id} onClick={() => setFocus(t.id)} onHover={(on) => setHover(on ? t.id : null)}>
              {t.shortName}
              <span className="tabular opacity-70">{formatUsd(t.priceUsd)}</span>
            </Chip>
          ))}
        </div>

        <div className="relative mt-3 h-[52svh] min-h-[340px] lg:h-[max(520px,calc(100svh-16rem))] lg:max-h-[820px]">
          <TerrainMap
            tours={visible}
            variant="card"
            focusTourId={focus ?? undefined}
            onSelectTour={setFocus}
            highlightTourId={hover}
            onHoverTour={setHover}
            onClearFocus={() => setFocus(null)}
            // Keep the route clear of the card and of the "Todas las rutas" key (top left).
            padding={tour ? (desktop ? { left: CARD_WIDTH + 32, top: 56 } : { bottom: 150, top: 56 }) : undefined}
            className="h-full w-full"
          />
          {card ? (
            <div className={desktop ? "absolute left-4 top-16 z-10" : "absolute inset-x-2 bottom-2 z-10"} style={desktop ? { width: CARD_WIDTH } : undefined}>
              {card}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}

function Chip({ active, onClick, onHover, children }: { active: boolean; onClick: () => void; onHover?: (on: boolean) => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      onPointerEnter={(e) => e.pointerType !== "touch" && onHover?.(true)}
      onPointerLeave={() => onHover?.(false)}
      className={cn(
        "pressable inline-flex h-11 shrink-0 items-center gap-2 rounded-full px-4 text-[16px] font-semibold whitespace-nowrap transition-colors duration-150",
        active ? "bg-sand-50 text-cobalt-800" : "bg-sand-50/12 text-sand-50 hover:bg-sand-50/20",
      )}
    >
      {children}
    </button>
  );
}

/** The chosen adventure: what it is, the next departure with its seats, and the way in. */
function TourPick({ tour, dep, loading, compact }: { tour: Tour; dep: DepartureView | undefined; loading: boolean; compact: boolean }) {
  const photo = PHOTO_CREDITS[tour.photo];
  const held = dep ? Math.max(0, dep.capacity - dep.seatsTaken - dep.left) : 0;
  const actions = (
    <div className="grid grid-cols-2 gap-2">
      <ButtonLink href={`/aventuras/${tour.slug}`} variant="quiet" className="h-11 text-[16px]">
        Ver aventura
      </ButtonLink>
      <ButtonLink href={dep ? `/salidas/${dep.id}` : `/aventuras/${tour.slug}#salidas`} className="h-11 text-[16px]">
        {dep ? "Reservar" : "Ver fechas"}
      </ButtonLink>
    </div>
  );
  if (compact) {
    // Phone: rides at the bottom of the map, so the route stays in view above it.
    return (
      <article
        aria-label={tour.name}
        className="paper flex flex-col gap-2.5 rounded-ticket p-3 text-ink transition-[opacity,translate] duration-200 ease-out starting:translate-y-1 starting:opacity-0"
      >
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="truncate font-display text-[22px] font-bold uppercase leading-none">{tour.name}</h2>
          <p className="font-display text-[22px] font-bold leading-none tabular">{formatUsd(tour.priceUsd)}</p>
        </div>
        <p className="text-small leading-snug tabular">
          {loading ? (
            "…"
          ) : dep ? (
            <>
              {formatDayShort(dep.startsAt)}, {formatTime(dep.startsAt)} ·{" "}
              <span className={cn("font-semibold", dep.left <= 3 && "text-stamp")}>{seatsSentence(dep.left).toLowerCase()}</span>
            </>
          ) : (
            "Sin salidas con cupos por ahora."
          )}
        </p>
        {actions}
      </article>
    );
  }
  return (
    <article
      aria-label={tour.name}
      className="paper flex flex-col gap-4 rounded-ticket p-4 text-ink transition-[opacity,translate] duration-200 ease-out starting:translate-y-1 starting:opacity-0"
    >
      <div className="flex items-start gap-3">
        {photo ? <Image src={photo.srcSmall} alt="" width={64} height={64} sizes="64px" className="size-16 shrink-0 rounded-field object-cover" /> : null}
        <div className="min-w-0 flex-1">
          <h2 className="font-display text-[26px] font-bold uppercase leading-[0.95]">{tour.name}</h2>
          <p className="mt-1 text-small text-ink-soft tabular">
            {DIFFICULTY_LABEL[tour.difficulty]} · {formatDuration(tour.durationHours)} · {formatKm(tour.distanceKm)}
          </p>
        </div>
        <p className="font-display text-lead font-bold leading-none tabular">{formatUsd(tour.priceUsd)}</p>
      </div>
      {loading ? (
        <span aria-hidden className="h-9 w-48 rounded-full bg-sand-300" />
      ) : dep ? (
        <div className="flex flex-col gap-2">
          <p className="text-small">
            <span className="font-semibold">Próxima salida:</span> {formatDayShort(dep.startsAt)}, {formatTime(dep.startsAt)}
          </p>
          <BoletoStrip size="sm" capacity={dep.capacity} taken={dep.seatsTaken} held={held} />
        </div>
      ) : (
        <p className="text-small font-semibold">Sin salidas con cupos por ahora.</p>
      )}
      {actions}
    </article>
  );
}
