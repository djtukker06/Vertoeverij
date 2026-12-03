import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, Drop, SunHorizon, UsersThree, type Icon } from "@phosphor-icons/react";
import { HOUSE_FACTS, ROOMS } from "../../lib/house";
import { RoomsRow } from "./RoomsRow";
import { Link, ROUTES } from "../../lib/router";

const ease = [0.16, 1, 0.3, 1] as const;

const FACT_ICONS: Record<string, Icon> = {
  personen: UsersThree,
  terras: SunHorizon,
  wellness: Drop,
};

// Eerste sectie na de hero: gecentreerde kop met een vaag woord erachter (zelfde als Reviews), kerncijfers op
// één regel eronder, daaronder de ruimtes (RoomsRow). Hier staan alleen foto's van het huis voor 2, en de twee
// boekvormen worden op de homepage bewust niet genoemd: die keuze staat op /accommodatie.
export function HouseSection() {
  const reduce = useReducedMotion();

  const fadeUp = (delay = 0) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 28 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, amount: 0.2 },
          transition: { duration: 0.9, ease, delay },
        };

  return (
    <section id="het-huis" aria-labelledby="het-huis-titel" className="relative isolate overflow-hidden px-[1.875rem] hl-sy md:px-12">
      {/* Statisch woord achter de titel, zelfde opbouw als bij Reviews. Geen scroll-animatie. */}
      <p
        aria-hidden
        className="pointer-events-none absolute top-8 left-1/2 -z-10 -translate-x-1/2 font-display text-[18vw] leading-[0.8] md:text-[clamp(6rem,19vw,17rem)] font-semibold tracking-[-0.05em] whitespace-nowrap text-forest-950/[0.04] select-none md:top-12"
      >
        Vertoeverij
      </p>
      <div className="hl-wrap">
      <motion.div {...fadeUp()} className="mx-auto max-w-3xl text-center">
        <p className="text-[0.8125rem] font-medium text-forest-700">Het huis</p>
        <h2
          id="het-huis-titel"
          className="mt-3 font-display text-[clamp(2.5rem,5vw,4.25rem)] leading-[1.04] font-medium tracking-[-0.035em] text-balance text-forest-950"
        >
          Comfortabel verblijven in het buitengebied
        </h2>
        <p className="mx-auto mt-4 max-w-[46ch] text-sm leading-[1.65] text-forest-950/65">
          Een comfortabel huis met eigen terras en vrij uitzicht over de weilanden, voor maximaal vier personen.
        </p>
        <dl className="mt-8 flex flex-wrap justify-center gap-x-5 gap-y-2.5 border-t border-forest-950/10 pt-5 text-[0.8125rem] text-forest-950 md:gap-x-8">
          {HOUSE_FACTS.map((f) => {
            const FactIcon = FACT_ICONS[f.label];
            return (
              <div key={f.label} className="flex items-center gap-2">
                {FactIcon && <FactIcon size={18} aria-hidden className="text-forest-700" />}
                <dt className="sr-only">{f.label}</dt>
                <dd>
                  <span className="font-medium">{f.value}</span> {f.label}
                  {f.note && <span className="text-forest-950/55"> {f.note}</span>}
                </dd>
              </div>
            );
          })}
        </dl>
      </motion.div>

      <RoomsRow rooms={ROOMS} />
      <div className="mt-10 flex justify-center md:mt-14">
        <Link
          href={ROUTES.accommodation}
          className="inline-flex h-12 items-center gap-2 rounded-xl bg-forest-950 px-6 text-sm font-medium whitespace-nowrap text-bone transition-[transform,background-color] duration-200 ease-(--ease-out-soft) hover:bg-forest-900 active:scale-[0.97]"
        >
          Bekijk de accommodatie
          <ArrowRight size={16} aria-hidden />
        </Link>
      </div>
      </div>
    </section>
  );
}
