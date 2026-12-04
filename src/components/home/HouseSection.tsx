import { motion, useReducedMotion } from "motion/react";
import { Drop, SunHorizon, UsersThree, type Icon } from "@phosphor-icons/react";
import { HOUSE_FACTS, ROOMS } from "../../lib/house";
import { RoomsRow } from "./RoomsRow";
import { InkButton } from "../InkButton";
import { ROUTES } from "../../lib/router";

const ease = [0.16, 1, 0.3, 1] as const;

const FACT_ICONS: Record<string, Icon> = {
  personen: UsersThree,
  terras: SunHorizon,
  wellness: Drop,
};

// Eerste sectie na de hero, in dezelfde opbouw: kop links op de lijn van de hero, de knop rechts op de voet
// van de kop, daaronder één strook met de ruimtes (RoomsRow) en als voet de kerncijfers op één regel.
// Hier staan alleen foto's van het appartement voor 2, en de twee boekvormen worden op de homepage bewust niet
// genoemd: die keuze staat op /accommodatie.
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
    <section id="het-appartement" aria-labelledby="het-appartement-titel" className="px-[1.875rem] hl-sy md:px-12">
      <div className="hl-wrap">
        <div className="grid gap-7 lg:grid-cols-[1fr_auto] lg:items-end lg:gap-16">
          <motion.div {...fadeUp()}>
            <p className="text-[0.8125rem] font-medium text-forest-700">Het appartement</p>
            <h2
              id="het-appartement-titel"
              className="mt-3 font-display text-[clamp(2.5rem,5vw,4.25rem)] leading-[1.04] font-medium tracking-[-0.035em] text-balance text-forest-950"
            >
              Comfortabel verblijven in het buitengebied
            </h2>
            <p className="mt-5 max-w-[46ch] text-sm leading-[1.65] text-forest-950/65">
              Een woonkamer met tuindeuren naar je eigen terras, een ruim tweepersoonsbed en een badkamer met
              inloopdouche.
            </p>
          </motion.div>
          <motion.div {...fadeUp(0.08)} className="lg:pb-1">
            <InkButton tone="light" href={ROUTES.accommodation}>
              Bekijk de accommodatie
            </InkButton>
          </motion.div>
        </div>

        <RoomsRow rooms={ROOMS} />

        <motion.dl
          {...fadeUp(0.1)}
          className="mt-8 flex flex-wrap gap-x-5 gap-y-2.5 border-t border-forest-950/10 pt-5 text-[0.8125rem] text-forest-950 md:gap-x-8 lg:mt-6"
        >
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
        </motion.dl>
      </div>
    </section>
  );
}
