"use client";

import { useRef, useState, type ReactNode } from "react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/motion/collapsible";
import { ButtonLink } from "@/components/ui/button";
import { BUSINESS } from "@/content/catalog";
import { CANCEL_CUTOFF_HOURS } from "@/lib/domain/cancel";
import { formatUsd, waLink } from "@/lib/domain/format";
import type { Tour } from "@/lib/domain/types";
import { useTours } from "@/lib/sim/hooks";
import { useReveal } from "../reveal";

// Preguntas: a plain list of questions; one answer open at a time.

const LIST = new Intl.ListFormat("es", { style: "long", type: "conjunction" });

type Item = { id: string; tab: string; q: string; a: (button: "primary") => ReactNode };

function buildItems(tours: Tour[]): Item[] {
  const deposits = tours.map((t) => t.depositUsd);
  const minDeposit = deposits.length ? Math.min(...deposits) : 0;
  const maxDeposit = deposits.length ? Math.max(...deposits) : 0;
  const ages = Array.from(new Set(tours.map((t) => t.minAge))).sort((a, b) => a - b);
  const fromTown = tours.filter((t) => t.meetingPointId !== "masferrer").map((t) => t.shortName);

  return [
    {
      id: "pago",
      tab: "Pago",
      q: "¿Cómo se paga?",
      a: () => (
        <p>
          En efectivo el día de la salida, o con un anticipo en línea al reservar
          {deposits.length ? `: de ${formatUsd(minDeposit)} a ${formatUsd(maxDeposit)} por persona según la aventura` : ""}. El resto se
          paga el día de la salida.
        </p>
      ),
    },
    {
      id: "cancelacion",
      tab: "Cancelación",
      q: "¿Puedo cancelar?",
      a: (button) => (
        <>
          <p>
            Sí, desde tu boleto con «Cancelar reserva», hasta {CANCEL_CUTOFF_HOURS} horas antes de la salida: tus cupos quedan libres y te llega la
            confirmación por WhatsApp. Con menos tiempo, o si pagaste anticipo y querés la devolución, escribile a Wilber con tu código.
          </p>
          <ButtonLink href="/reserva" variant={button} className="mt-5">
            Buscar mi boleto
          </ButtonLink>
        </>
      ),
    },
    {
      id: "clima",
      tab: "Clima",
      q: "¿Y si llueve?",
      a: () => <p>Si hay alerta, Wilber avisa por WhatsApp la víspera antes de las 6 p. m. y la salida se cambia de fecha sin costo.</p>,
    },
    {
      id: "edad",
      tab: "Edad mínima",
      q: "¿Desde qué edad?",
      a: () =>
        ages.length ? (
          <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2">
            {ages.map((age) => (
              <div key={age} className="contents">
                <dt className="font-semibold tabular">{age} años</dt>
                <dd>{LIST.format(tours.filter((t) => t.minAge === age).map((t) => t.shortName))}</dd>
              </div>
            ))}
          </dl>
        ) : (
          <p>Cada aventura tiene su edad mínima. Ahora no hay aventuras disponibles.</p>
        ),
    },
    {
      id: "incluye",
      tab: "Qué incluye",
      q: "¿Qué incluye el precio?",
      a: () => (
        <p>
          Transporte desde San Salvador, guía y entradas.
          {fromTown.length
            ? ` ${LIST.format(fromTown)} empiezan en el pueblo: el viaje hasta el punto de encuentro va por tu cuenta.`
            : ""}{" "}
          Cada aventura detalla lo que incluye.
        </p>
      ),
    },
    {
      id: "grupos",
      tab: "Grupos grandes",
      q: "¿Son más de 14?",
      a: (button) => (
        <>
          <p>Escribile a Wilber por WhatsApp con la fecha y el número de personas.</p>
          <ButtonLink
            href={waLink(BUSINESS.whatsapp, "Hola Wilber, somos un grupo de más de 14 personas. Fecha: ")}
            variant={button}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5"
          >
            Escribir a Wilber
          </ButtonLink>
        </>
      ),
    },
  ];
}

export function Faq() {
  const tours = useTours();
  const items = buildItems(tours);
  const [openId, setOpenId] = useState<string | null>(items[0].id);
  const ref = useRef<HTMLElement>(null);
  useReveal(ref);

  return (
    <section id="preguntas" ref={ref} aria-labelledby="preguntas-titulo" className="text-ink">
      <style>{FAQ_CSS}</style>
      <div className="mx-auto max-w-[1040px] px-[var(--gutter)] py-[var(--section-gap)]">
        <h2 id="preguntas-titulo" data-reveal className="font-display text-head font-bold uppercase leading-[0.92]">
          Preguntas
        </h2>
        <div className="faq-list">
          {items.map((item) => (
            <div key={item.id} data-reveal="card">
              <Collapsible open={openId === item.id} onOpenChange={(next) => setOpenId(next ? item.id : null)} className="faq-card">
                <CollapsibleTrigger render={<button type="button" className="faq-trigger" />}>
                  <span className="faq-q">{item.q}</span>
                  <span aria-hidden className="faq-sign" />
                </CollapsibleTrigger>
                <CollapsibleContent className="data-[state=closed]:invisible" contentClassName="faq-answer">
                  {item.a("primary")}
                </CollapsibleContent>
              </Collapsible>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

const FAQ_CSS = `
.faq-list { display: flex; flex-direction: column; gap: 8px; margin-top: 28px; }
@media (min-width: 768px) { .faq-list { margin-top: 36px; } }
.faq-card { background: var(--sand-50); color: var(--cobalt-800); border-radius: var(--radius-field); }
.faq-trigger {
  display: flex; width: 100%; min-height: 64px; align-items: center; gap: 16px;
  padding: 14px 20px; text-align: left; cursor: pointer; color: inherit; border-radius: var(--radius-field);
  transition: transform var(--dur-press) var(--ease-out);
}
@media (min-width: 768px) { .faq-trigger { padding: 16px 28px; } }
.faq-trigger:active { transform: scale(0.992); }
.faq-trigger:focus-visible { outline: 2px solid currentColor; outline-offset: -4px; }
.faq-q { flex: 1; font-size: var(--step-lead); font-weight: 600; line-height: 1.2; }
.faq-sign { position: relative; width: 18px; height: 18px; flex: none; }
.faq-sign::before, .faq-sign::after { content: ""; position: absolute; left: 0; top: 7.75px; width: 18px; height: 2.5px; border-radius: 2px; background: currentColor; transition: transform var(--dur-base) var(--ease-out); }
.faq-sign::after { transform: rotate(90deg); }
.faq-trigger[data-state="open"] .faq-sign::after { transform: rotate(0deg); }
.faq-answer { padding: 0 20px 18px; max-width: 62ch; font-size: var(--step-body); line-height: 1.45; }
@media (min-width: 768px) { .faq-answer { padding: 0 28px 22px; } }
`;
