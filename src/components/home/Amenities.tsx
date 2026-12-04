import { motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  Baby,
  Bed,
  CalendarCheck,
  Car,
  Check,
  CigaretteSlash,
  CookingPot,
  Drop,
  Fire,
  Leaf,
  LockSimple,
  Shower,
  SunHorizon,
  Television,
  Tree,
  UsersThree,
  WifiHigh,
  type Icon,
} from "@phosphor-icons/react";
import { useMediaQuery } from "../../lib/useMediaQuery";
import { Link } from "../../lib/router";
import { AMENITIES } from "../../lib/house";
import { CHECK_IN, CHECK_OUT } from "../../lib/availability";
import { formatEuro, lowestRate } from "../../lib/pricing";
import { HERO_VIDEO_POSTER } from "../../lib/content";
import { REVIEW_SCORE } from "../../lib/site";

const ease = [0.16, 1, 0.3, 1] as const;

// Icoon per voorziening (tekst uit AMENITIES in house.ts); staat er iets nieuws, dan een vinkje
const ITEM_ICONS: Record<string, Icon> = {
  "Ruime woonkamer met televisie": Television,
  "Volledig uitgeruste keuken": CookingPot,
  "Gratis wifi": WifiHigh,
  Rookvrij: CigaretteSlash,
  "Ruime slaapkamers": Bed,
  "Elke slaapkamer een eigen badkamer": Shower,
  "Geschikt voor maximaal 4 personen": UsersThree,
  "Kinderbedje op verzoek (0 tot 3 jaar)": Baby,
  "Eigen terras": SunHorizon,
  "Tuin met uitzicht over de weilanden": Tree,
  "Buitenhaard en barbecue": Fire,
  "Gratis parkeren": Car,
  "Privé wellness, volledig voor jullie alleen": LockSimple,
  "Sauna, jacuzzi en Turks stoombad": Drop,
  "Bij je verblijf of los te boeken": CalendarCheck,
  "Onbemand: alle rust en privacy": Leaf,
};

// Wat je wilt weten vlak voor je op de knop drukt. Betalen: besluit eigenaar (staat in de huisregels).
const ASSURANCES = [
  "Het hele appartement voor jullie alleen",
  `Aankomst vanaf ${CHECK_IN}, vertrek voor ${CHECK_OUT}`,
  "25% aanbetaling, de rest een week voor aankomst",
];

/**
 * Voorzieningen, gericht op boeken: links de kop en alle voorzieningen in vier groepen, direct zichtbaar en met
 * een icoon per regel (niets achter een klik: je scant het in één keer). Rechts de boekkaart over de volle hoogte:
 * foto van het appartement, vanaf-prijs, reviewscore, drie geruststellingen en één knop naar de beschikbaarheid op
 * deze pagina. Die knop is dezelfde beige hoofdknop als in de boekingsbalk van de hero. Op mobiel staat de
 * kaart onder de lijst.
 */
export function Amenities() {
  // Mobiel: alleen de kop animeert, de inhoud staat direct stil zodat scrollen rustig oogt
  const mobile = useMediaQuery("(max-width: 767.98px)");
  const still = Boolean(useReducedMotion());
  const reduce = still || mobile;

  const fadeUp = (delay = 0, off = reduce) =>
    off
      ? {}
      : {
          initial: { opacity: 0, y: 28 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, amount: 0.2 },
          transition: { duration: 0.9, ease, delay },
        };

  return (
    <section id="voorzieningen" aria-labelledby="voorzieningen-titel" className="px-[1.875rem] hl-sy md:px-12">
      <div className="hl-wrap grid gap-12 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-16">
        <div>
          <motion.div {...fadeUp(0, still)}>
            <p className="text-[0.8125rem] font-medium text-forest-700">Voorzieningen</p>
            <h2
              id="voorzieningen-titel"
              className="mt-3 max-w-[13ch] font-display text-[clamp(2.5rem,5vw,4.25rem)] leading-[1.04] font-medium tracking-[-0.035em] text-balance text-forest-950"
            >
              Dit vind je bij De Zandloper
            </h2>
            <p className="mt-5 max-w-[46ch] text-sm leading-[1.65] text-forest-950/65">
              Of je nu een paar dagen wilt wandelen en fietsen of even weg wilt uit de drukte: hier heb je de ruimte.
            </p>
          </motion.div>

          <motion.div {...fadeUp(0.08)} className="mt-10 grid gap-x-10 gap-y-9 sm:grid-cols-2 lg:mt-12">
            {AMENITIES.map((group) => (
              <div key={group.title} className="border-t border-forest-950/10 pt-5">
                <h3 className="font-display text-2xl leading-tight text-forest-950">{group.title}</h3>
                <ul className="mt-4 space-y-3">
                  {group.items.map((item) => {
                    const ItemIcon = ITEM_ICONS[item] ?? Check;
                    return (
                      <li key={item} className="flex gap-3 text-sm leading-[1.5] text-forest-950/80">
                        <ItemIcon size={18} aria-hidden className="mt-px shrink-0 text-forest-700" />
                        {item}
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </motion.div>
        </div>

        <motion.aside
          {...fadeUp(0.14)}
          aria-label="Boeken"
          className="card-depth relative isolate flex flex-col overflow-hidden rounded-[28px] p-2.5 text-bone"
        >
          <img
            src={HERO_VIDEO_POSTER}
            alt="De Zandloper in de avond, met licht achter de ramen"
            loading="lazy"
            decoding="async"
            className="aspect-[16/10] w-full rounded-[18px] object-cover lg:aspect-auto lg:min-h-48 lg:flex-1"
          />
          <div className="px-4 pt-6 pb-3 md:px-5">
            <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
              <p>
                <span className="block text-[0.8125rem] text-bone/75">Vanaf</span>
                {/* Voorbeeldtarief uit pricing.ts. TODO: klantdata */}
                <span className="text-[clamp(2rem,3vw,2.5rem)] leading-none font-light tracking-[-0.02em] tabular-nums">
                  {formatEuro(lowestRate)}
                </span>{" "}
                <span className="text-[0.8125rem] text-bone/75">per nacht</span>
              </p>
              <Link
                href="/#reviews"
                className="flex items-center gap-2.5 rounded-xl py-1 text-[0.8125rem] text-bone/85 transition-colors duration-200 hover:text-bone focus-visible:outline-bone"
              >
                <span className="rounded-lg bg-bone px-2.5 py-1 text-sm leading-none font-medium text-forest-950 tabular-nums">
                  {REVIEW_SCORE.score}
                </span>
                <span>
                  {REVIEW_SCORE.label}, {REVIEW_SCORE.count} beoordelingen
                </span>
              </Link>
            </div>

            <ul className="mt-6 space-y-2.5 border-t border-bone/15 pt-5">
              {ASSURANCES.map((line) => (
                <li key={line} className="flex gap-3 text-sm leading-[1.5] text-bone/85">
                  <Check size={18} aria-hidden className="mt-px shrink-0 text-pen" />
                  {line}
                </li>
              ))}
            </ul>
          </div>

          {/* Hoofdactie: zelfde knop als in de boekingsbalk van de hero. Hoek 18px = kaart 28px min de marge van 10px,
              zodat foto en knop de ronding van de kaart volgen. */}
          <Link
            href="/#beschikbaarheid"
            className="group mt-3 flex min-h-13 items-center justify-between gap-4 rounded-[18px] bg-bone py-2 pr-2 pl-5 text-sm font-medium whitespace-nowrap text-forest-950 transition-[transform,background-color] duration-200 ease-(--ease-out-soft) hover:bg-white focus-visible:outline-bone active:scale-[0.97] md:pl-6"
          >
            Bekijk beschikbaarheid
            <span className="inline-flex size-9 items-center justify-center rounded-full bg-forest-950 text-bone" aria-hidden>
              <ArrowRight size={16} className="transition-transform duration-300 ease-(--ease-out-soft) group-hover:translate-x-0.5" />
            </span>
          </Link>
        </motion.aside>
      </div>
    </section>
  );
}
