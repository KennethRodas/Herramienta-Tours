import Image from "next/image";
import { ArrowDown } from "lucide-react";
import type { MeetingPoint, Tour } from "@/lib/domain/types";
import { DIFFICULTY_LABEL, DIFFICULTY_NOTE, DIFFICULTY_ORDER } from "@/content/catalog";
import { PHOTO_CREDITS, type PhotoCredit } from "@/content/photo-credits";
import { formatDuration, formatKm, formatMeters, formatTime, formatUsd, svISO } from "@/lib/domain/format";
import { MeetingPointMap, RouteMap } from "@/components/map";
import { buttonClass } from "@/components/ui/button";
import { cx as cn } from "./cx";
import { Field, PaperStyles } from "./paper";
import { Reveal } from "./reveal";

// Server-rendered parts of /aventuras/[slug]: everything here comes from the
// catalog, so the page is complete for search engines before any live data.

/** "4:45 a. m." for a tour that leaves at 05:00 and asks for 15 minutes. */
export function arrivalFor(tour: Pick<Tour, "departureTime" | "arriveMinutesBefore">) {
  const start = Date.parse(svISO("2026-01-01", tour.departureTime));
  return formatTime(start - tour.arriveMinutesBefore * 60_000);
}

export function PhotoCreditLine({ photo, className }: { photo: PhotoCredit; className?: string }) {
  return (
    <p className={cn("text-small leading-snug", className)}>
      Foto:{" "}
      <a href={photo.sourceUrl} className="underline decoration-1 underline-offset-2 hover:decoration-2" target="_blank" rel="noreferrer">
        {photo.author}
      </a>
      {" · "}
      <a href={photo.licenceUrl} className="underline decoration-1 underline-offset-2 hover:decoration-2" target="_blank" rel="noreferrer">
        {photo.licence}
      </a>
      {" · Wikimedia Commons"}
    </p>
  );
}

function DifficultyMeter({ level }: { level: Tour["difficulty"] }) {
  const at = DIFFICULTY_ORDER.indexOf(level);
  return (
    <span aria-hidden className="inline-flex gap-1 align-middle">
      {DIFFICULTY_ORDER.map((d, i) => (
        <span key={d} className={cn("inline-block h-3.5 w-2.5 rounded-stub", i <= at ? "bg-cobalt-800" : "bg-sand-300")} />
      ))}
    </span>
  );
}

/**
 * Top of /aventuras/[slug]: the route in 3D comes first. Phone: name and price,
 * the 3D map, then the details. Desktop: the map on the left, the name and the
 * details beside it.
 */
export function TourHeader({ tour, photo }: { tour: Tour; photo: PhotoCredit }) {
  return (
    <header className="mx-auto w-full max-w-[1400px] px-(--gutter) pt-3 lg:pt-6">
      <PaperStyles />
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-[minmax(0,1fr)_24rem] lg:grid-rows-[auto_1fr] lg:gap-x-8 lg:gap-y-6">
        <div className="flex items-end justify-between gap-4 lg:col-start-2 lg:row-start-1 lg:flex-col lg:items-start">
          <div className="min-w-0">
            <h1 className="font-display text-[min(var(--step-head),9vw)] font-bold uppercase leading-[0.9] tracking-[-0.015em] lg:text-[3.25rem]">
              {tour.name}
            </h1>
            <p className="mt-2 text-small text-ink-soft">
              {tour.region} · {DIFFICULTY_LABEL[tour.difficulty]}
            </p>
          </div>
          <p className="flex shrink-0 flex-col items-end lg:items-start">
            <span className="tabular font-display text-[2.5rem] font-bold leading-none lg:text-[3rem]">{formatUsd(tour.priceUsd)}</span>
            <span className="text-small">por persona</span>
          </p>
          <a href="#salidas" className={buttonClass("primary", "lg", "hidden w-full justify-between lg:inline-flex")}>
            Ver fechas y cupos
            <ArrowDown aria-hidden className="size-5" strokeWidth={2.25} />
          </a>
        </div>

        <div className="lg:col-start-1 lg:row-span-2 lg:row-start-1">
          <RouteMap tour={tour} flyover className="h-[68svh] min-h-[520px] w-full lg:h-[min(78svh,780px)]" />
        </div>

        <div className="paper flex flex-col gap-6 rounded-ticket p-5 lg:col-start-2 lg:row-start-2 lg:self-start">
          <figure className="flex flex-col gap-2">
            <div className="relative aspect-[16/9] overflow-hidden rounded-field bg-sand-300">
              <Image
                src={photo.src}
                alt={photo.alt}
                fill
                priority
                sizes="(min-width: 1024px) 24rem, 100vw"
                className="object-cover"
                style={{ objectPosition: photo.height > photo.width ? "50% 62%" : "50% 50%" }}
              />
            </div>
            <figcaption>
              <PhotoCreditLine photo={photo} className="text-ink-soft" />
            </figcaption>
          </figure>
          <dl className="grid grid-cols-2 gap-x-6 gap-y-4">
            <Field label="Dificultad" className="col-span-2">
              <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <DifficultyMeter level={tour.difficulty} />
                <span>{DIFFICULTY_LABEL[tour.difficulty]}</span>
                <span className="font-normal">{DIFFICULTY_NOTE[tour.difficulty]}</span>
              </span>
            </Field>
            <Field label="Duración">
              <span className="tabular">{formatDuration(tour.durationHours)}</span>
            </Field>
            <Field label="Distancia">
              <span className="tabular">{formatKm(tour.distanceKm)}</span>
            </Field>
            <Field label="Desnivel">
              <span className="tabular">{formatMeters(tour.elevationGainM)}</span>
            </Field>
            <Field label="Altitud máxima">
              <span className="tabular">{formatMeters(tour.maxAltitudeM)}</span>
            </Field>
            <Field label="Edad mínima">
              <span className="tabular">{tour.minAge} años</span>
            </Field>
            <Field label="Salida">
              <span className="tabular">{formatTime(svISO("2026-01-01", tour.departureTime))}</span>
            </Field>
          </dl>
          <a href="#salidas" className={buttonClass("primary", "lg", "w-full justify-between lg:hidden")}>
            Ver fechas y cupos
            <ArrowDown aria-hidden className="size-5" strokeWidth={2.25} />
          </a>
        </div>
      </div>
    </header>
  );
}

export function RouteSection({ tour }: { tour: Tour }) {
  return (
    <Reveal as="section" aria-labelledby="ruta" className="mx-auto w-full max-w-[1040px] px-(--gutter)">
      <h2 id="ruta" className="font-display text-head font-bold uppercase">
        Ruta
      </h2>
      <p className="mt-5 max-w-[62ch] text-body leading-relaxed">{tour.description}</p>
      <dl className="mt-8 flex flex-wrap gap-x-10 gap-y-4">
        <Field label="Inicio">{tour.route.waypoints[0]?.name}</Field>
        {tour.route.waypoints.length > 1 ? <Field label="Punto más alto">{highest(tour)}</Field> : null}
      </dl>
      <RoutePlates tour={tour} />
    </Reveal>
  );
}

// Places on the itinerary that have their own photograph in the catalog.
// A plate appears only where the stop really is that place, never as decoration.
const PLACE_PHOTOS: [RegExp, string][] = [
  [/cerro verde/i, "cerro-verde"],
  [/coatepeque/i, "coatepeque"],
  [/izalco/i, "izalco"],
  [/suchitoto|suchitl[aá]n/i, "suchitoto"],
  [/juay[uú]a|calera/i, "juayua"],
  [/ataco/i, "ataco"],
  [/tercios/i, "los-tercios"],
  [/boquer[oó]n/i, "boqueron"],
  [/pital/i, "el-pital"],
  [/tunco/i, "el-tunco"],
  [/jiquilisco/i, "jiquilisco"],
  [/montecristo/i, "montecristo"],
];

function stopsWithPhotos(tour: Tour) {
  const stops = [
    ...tour.itinerary.map((s) => ({ caption: `${s.time} · ${s.label}`, text: s.label })),
    ...tour.route.waypoints.map((w) => ({ caption: w.altitude ? `${w.name} · ${formatMeters(w.altitude)}` : w.name, text: w.name })),
  ];
  const seen = new Set([tour.photo]);
  const out: { caption: string; photo: PhotoCredit }[] = [];
  for (const stop of stops) {
    const hit = PLACE_PHOTOS.find(([re, slug]) => re.test(stop.text) && !seen.has(slug));
    const photo = hit ? PHOTO_CREDITS[hit[1]] : undefined;
    if (!hit || !photo) continue;
    seen.add(hit[1]);
    out.push({ caption: stop.caption, photo });
  }
  return out.slice(0, 3);
}

function RoutePlates({ tour }: { tour: Tour }) {
  const plates = stopsWithPhotos(tour);
  if (!plates.length) return null;
  return (
    <div className="mt-10">
      <ul className="grid grid-cols-3 gap-3">
        {plates.map(({ caption, photo }) => (
          <li key={photo.slug} className="min-w-0">
            <figure className="flex flex-col gap-2">
              <div className="relative aspect-[4/5] overflow-hidden rounded-field bg-sand-300">
                <Image src={photo.srcSmall} alt={photo.alt} fill sizes="(min-width: 1024px) 150px, 30vw" className="object-cover" />
              </div>
              <figcaption className="flex flex-col gap-0.5">
                <span className="text-small font-semibold leading-snug">{caption}</span>
                <a
                  href={photo.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="w-fit text-small text-ink-soft underline decoration-1 underline-offset-2 hover:decoration-2"
                >
                  Foto: {photo.author}, {photo.licence}
                </a>
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </div>
  );
}

function highest(tour: Tour) {
  const top = [...tour.route.waypoints].filter((w) => w.altitude !== undefined).sort((a, b) => (b.altitude ?? 0) - (a.altitude ?? 0))[0];
  return top ? `${top.name}, ${formatMeters(top.altitude ?? 0)}` : formatMeters(tour.maxAltitudeM);
}

export function ItinerarySection({ tour }: { tour: Tour }) {
  return (
    <section aria-labelledby="itinerario" className="mx-auto grid w-full max-w-[1240px] grid-cols-[minmax(0,1fr)] items-start gap-10 px-(--gutter) lg:grid-cols-12">
      <Reveal className="lg:col-span-6 xl:col-span-5">
        <h2 id="itinerario" className="font-display text-head font-bold uppercase">
          Itinerario
        </h2>
        <div className="paper edge-zigzag-b mt-6 px-6 pb-12 pt-7 sm:px-9">
          <ol className="flex flex-col gap-3.5">
            {tour.itinerary.map((step) => (
              <li key={`${step.time}-${step.label}`} className="flex items-baseline text-body">
                <span className="min-w-0">{step.label}</span>
                <span aria-hidden className="dot-leader" />
                <span className="tabular shrink-0 font-semibold">{step.time}</span>
              </li>
            ))}
          </ol>
          <p className="field-ink mt-7 flex h-12 items-center justify-between rounded-field px-4 text-body font-semibold sm:px-5">
            <span>Duración total</span>
            <span className="tabular">{formatDuration(tour.durationHours)}</span>
          </p>
        </div>
      </Reveal>

      <div className="grid gap-16 sm:grid-cols-2 sm:gap-10 lg:col-span-6 lg:col-start-7 lg:grid-cols-1 xl:col-span-6 xl:col-start-7 xl:grid-cols-2 xl:gap-6">
        <Reveal>
          <h2 id="que-llevar" className="font-display text-head font-bold uppercase">
            Qué llevar
          </h2>
          <div className="bk-tag paper mt-6 px-6 pb-7 pt-14 sm:px-8">
            <ul className="flex flex-col gap-3">
              {tour.bring.map((item) => (
                <li key={item} className="flex gap-3 text-body leading-snug">
                  <span aria-hidden className="mt-[0.45em] inline-block size-2.5 shrink-0 rounded-full bg-cobalt-800" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
        <Reveal>
          <h2 id="incluye" className="font-display text-head font-bold uppercase">
            Incluye
          </h2>
          <div className="field-ink mt-6 rounded-ticket px-6 py-7 sm:px-8">
            <ul className="flex flex-col gap-3">
              {tour.includes.map((item) => (
                <li key={item} className="flex gap-3 text-body leading-snug">
                  <svg aria-hidden viewBox="0 0 24 24" className="mt-[0.2em] size-[1.05em] shrink-0" fill="none">
                    <path d="M5 12.5l4.5 4.5L19 7.5" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export function MeetingSection({ tour, point }: { tour: Tour; point: MeetingPoint }) {
  return (
    <Reveal as="section" aria-labelledby="encuentro" className="mx-auto w-full max-w-[1240px] px-(--gutter)">
      <h2 id="encuentro" className="font-display text-head font-bold uppercase">
        Punto de encuentro
      </h2>
      <div className="relative mt-6">
        <MeetingPointMap point={point} className="h-[48svh] min-h-72 w-full overflow-hidden rounded-ticket lg:h-[560px]" />
        <div className="paper relative z-10 mx-3 -mt-12 px-6 py-7 sm:mx-6 sm:px-8 lg:absolute lg:right-8 lg:top-8 lg:m-0 lg:w-[380px]">
          <p className="text-lead font-semibold leading-tight">{point.name}</p>
          <p className="mt-2 text-body leading-snug">
            {point.address}
            <br />
            {point.city}
          </p>
          <p className="mt-4 text-body leading-snug">{point.instructions}</p>
          <dl className="mt-6 flex gap-10">
            <Field label="Salida">
              <span className="tabular">{formatTime(Date.parse(svISO("2026-01-01", tour.departureTime)))}</span>
            </Field>
            <Field label="Llegar a las">
              <span className="tabular">{arrivalFor(tour)}</span>
            </Field>
          </dl>
          <a href={point.mapsUrl} target="_blank" rel="noreferrer" className={buttonClass("primary", "md", "mt-7 w-full")}>
            Cómo llegar
          </a>
        </div>
      </div>
    </Reveal>
  );
}
