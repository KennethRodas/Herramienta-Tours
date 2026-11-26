import { ButtonLink } from "@/components/ui/button";
import { HeroDepartures } from "./hero-departures";

/** Home: the next departures that still take bookings, with their free seats. */
export function NextDepartures() {
  return (
    <section aria-labelledby="salidas-titulo" className="mx-auto w-full max-w-[1040px] px-[var(--gutter)] pt-[var(--section-gap)]">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <h2 id="salidas-titulo" className="font-display text-head font-bold uppercase leading-[0.92]">
          Próximas salidas
        </h2>
        <ButtonLink href="/aventuras" variant="quiet">
          Todas las aventuras
        </ButtonLink>
      </div>
      <div className="paper mt-6 rounded-ticket px-1 py-1 sm:px-3 sm:py-2">
        <HeroDepartures />
      </div>
    </section>
  );
}
