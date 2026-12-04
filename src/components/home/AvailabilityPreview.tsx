import type { ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, CalendarBlank, CalendarCheck, Clock, Moon, Receipt, type Icon } from "@phosphor-icons/react";
import { RangeCalendar } from "../booking/RangeCalendar";
import { useMediaQuery } from "../../lib/useMediaQuery";
import { STAY2_MAX, useBooking } from "../../lib/booking";
import { CHECK_IN, CHECK_OUT, MAX_NIGHTS, MIN_NIGHTS, nextFreePeriods } from "../../lib/availability";
import { formatEuro, lowestRate, quote } from "../../lib/pricing";

const ease = [0.16, 1, 0.3, 1] as const;
const dayFmt = new Intl.DateTimeFormat("nl-NL", { weekday: "short", day: "numeric", month: "short" });
const nightsLabel = (n: number) => `${n} ${n === 1 ? "nacht" : "nachten"}`;
const personsLabel = (n: number) => `${n} ${n === 1 ? "persoon" : "personen"}`;

/**
 * Beschikbaarheid op de homepage: in zo min mogelijk stappen van "is het vrij" naar boeken. Geen formulier.
 * Boven: links de kalender, rechts de eerstvolgende vrije periodes met hun totaalprijs voor het gezelschap uit de
 * hero (één tik vult de data in). Eronder één
 * donkere strook in de opbouw van de boekingsbalk in de hero: aankomst, vertrek, wat het kost en de beige
 * hoofdknop. De prijs rekent mee met het gezelschap uit de hero (standaard twee personen). Gekozen data gaan mee
 * naar /accommodatie, waar je het verblijf kiest en boekt. Dezelfde agenda als de boekingssectie.
 */
export function AvailabilityPreview() {
  // Mobiel: alleen de kop animeert, de inhoud staat direct stil zodat scrollen rustig oogt
  const mobile = useMediaQuery("(max-width: 767.98px)");
  const still = Boolean(useReducedMotion());
  const reduce = still || mobile;
  const { arrive, leave, adults, children, pets, setArrive, setLeave, goToBooking } = useBooking();
  const periods = nextFreePeriods(6);
  const guests = adults + children;
  const stay = guests > STAY2_MAX ? 4 : 2;
  // Voorbeeldtarieven uit pricing.ts. TODO: klantdata
  const price = arrive && leave ? quote(arrive, leave, stay, guests, pets) : null;

  const fadeUp = (delay = 0, off = reduce) =>
    off
      ? {}
      : {
          initial: { opacity: 0, y: 28 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, amount: 0.15 },
          transition: { duration: 0.9, ease, delay },
        };

  return (
    <section id="beschikbaarheid" aria-labelledby="beschikbaarheid-titel" className="scroll-mt-0 px-[1.875rem] hl-sy text-forest-950 md:px-12">
      <div className="hl-wrap">
        <motion.div {...fadeUp(0, still)} className="grid gap-6 lg:grid-cols-[1fr_auto] lg:items-end lg:gap-16">
          <div>
            <p className="text-[0.8125rem] font-medium text-forest-700">Beschikbaarheid</p>
            <h2
              id="beschikbaarheid-titel"
              className="mt-3 max-w-[14ch] font-display text-[clamp(2.5rem,5vw,4.25rem)] leading-[1.04] font-medium tracking-[-0.035em] text-balance"
            >
              Wanneer is het appartement vrij?
            </h2>
          </div>
          <div className="lg:max-w-[40ch] lg:pb-2">
            <p className="max-w-[46ch] text-sm leading-[1.65] text-forest-950/65">
              Kies je aankomst en vertrek in de kalender, of tik op een vrije periode. Je ziet meteen wat het kost.
            </p>
            <dl className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-[0.8125rem] text-forest-950/75">
              <div className="flex items-center gap-2">
                <Clock size={16} aria-hidden className="shrink-0 text-forest-700" />
                <dt className="sr-only">Tijden</dt>
                <dd>
                  Aankomst vanaf {CHECK_IN}, vertrek voor {CHECK_OUT}
                </dd>
              </div>
              <div className="flex items-center gap-2">
                <Moon size={16} aria-hidden className="shrink-0 text-forest-700" />
                <dt className="sr-only">Minimaal verblijf</dt>
                <dd>Minimaal {nightsLabel(MIN_NIGHTS)}</dd>
              </div>
            </dl>
          </div>
        </motion.div>

        {/* Naast elkaar pas vanaf xl: op smallere schermen heeft de kalender de volle breedte nodig voor ronde dagen */}
        <div className="mt-10 grid grid-cols-1 gap-3 lg:mt-14 xl:grid-cols-[minmax(0,1fr)_21rem]">
          <motion.div {...fadeUp(0.05)} className="rounded-[20px] border border-forest-950/8 bg-[var(--panel)] p-5 md:p-7">
            <RangeCalendar
              roomy
              arrive={arrive}
              leave={leave}
              onChange={(a, l) => {
                setArrive(a);
                setLeave(l);
              }}
            />
            <p className="mt-4 border-t border-forest-950/8 pt-4 text-[0.8125rem] text-forest-950/55">Gestreepte dagen zijn bezet.</p>
          </motion.div>

          <motion.aside
            {...fadeUp(0.1)}
            aria-label="Eerstvolgende vrije periodes"
            className="flex flex-col rounded-[20px] border border-forest-950/8 bg-[var(--panel)] p-2"
          >
            <div className="flex items-baseline justify-between gap-3 px-3 pt-4 pb-2 md:px-4">
              <h3 className="font-display text-2xl leading-tight">Eerst vrij</h3>
              <p className="text-[0.8125rem] text-forest-950/60">{personsLabel(guests)}</p>
            </div>
            {/* Telefoon: vier periodes onder elkaar. Tablet: zes in een raster. Vanaf xl: vijf naast de kalender. */}
            <ul className="grid flex-1 grid-cols-1 gap-1 md:grid-cols-2 lg:grid-cols-3 xl:flex xl:flex-col">
              {periods.map((p, i) => {
                // Lange vrije periodes: alleen de aankomst invullen, het vertrek kies je zelf
                const fits = p.nights <= MAX_NIGHTS;
                const chosen = !!arrive && arrive.getTime() === p.start.getTime() && (fits ? leave?.getTime() === p.end.getTime() : true);
                // Voorbeeldtarieven uit pricing.ts. TODO: klantdata
                const total = fits ? quote(p.start, p.end, stay, guests, pets).total : null;
                return (
                  <li key={p.start.getTime()} className={`flex xl:flex-1 ${i >= 4 ? "max-md:hidden" : ""} ${i >= 5 ? "xl:hidden" : ""}`}>
                    <button
                      type="button"
                      aria-pressed={chosen}
                      onClick={() => {
                        setArrive(p.start);
                        setLeave(fits ? p.end : null);
                      }}
                      className={`group flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition-colors duration-200 md:px-4 ${
                        chosen ? "bg-forest-950 text-bone" : "hover:bg-forest-950/[0.06]"
                      }`}
                    >
                      <span>
                        <span className="block font-medium">
                          {dayFmt.format(p.start)} tot {dayFmt.format(p.end)}
                        </span>
                        <span className={`mt-0.5 block text-[0.8125rem] ${chosen ? "text-bone/75" : "text-forest-950/60"}`}>
                          {fits ? nightsLabel(p.nights) : `${nightsLabel(p.nights)} vrij, kies zelf je vertrek`}
                        </span>
                      </span>
                      <span className="flex shrink-0 items-center gap-2.5">
                        {total !== null && <span className="font-medium tabular-nums">{formatEuro(total)}</span>}
                        <ArrowRight
                          size={16}
                          aria-hidden
                          className={`transition-[transform,color] duration-300 ease-(--ease-out-soft) group-hover:translate-x-0.5 ${
                            chosen ? "text-bone" : "text-forest-950/40 group-hover:text-forest-950"
                          }`}
                        />
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
            <p className="mx-3 mt-2 border-t border-forest-950/8 pt-4 pb-3 text-[0.8125rem] text-forest-950/55 md:mx-4 md:pb-5">
              Incl. schoonmaak en toeristenbelasting.
            </p>
          </motion.aside>
        </div>

        {/* Zelfde opbouw als de boekingsbalk in de hero: velden met een haarlijn ertussen, rechts de hoofdknop */}
        <motion.div
          {...fadeUp(0.14)}
          aria-live="polite"
          className="card-depth relative isolate mt-3 overflow-hidden rounded-[20px] p-2 text-bone"
        >
          <div className="grid grid-cols-2 gap-x-2 gap-y-1 md:grid-cols-[1fr_1fr_1.35fr_auto] md:items-stretch md:gap-2">
            <Cell icon={CalendarBlank} label="Aankomst">
              {arrive ? <Value>{dayFmt.format(arrive)}</Value> : <Hint>Kies een dag</Hint>}
            </Cell>
            <Cell icon={CalendarCheck} label="Vertrek" className="border-l border-bone/15 pl-2">
              {leave ? <Value>{dayFmt.format(leave)}</Value> : <Hint>{arrive ? "Kies je vertrekdag" : "Kies een dag"}</Hint>}
            </Cell>
            <Cell
              icon={Receipt}
              label={price ? `${nightsLabel(price.nights)}, ${personsLabel(guests)}` : "Prijs"}
              className="col-span-2 border-t border-bone/15 md:col-span-1 md:border-t-0 md:border-l md:pl-2"
            >
              {price ? (
                <Value>
                  {formatEuro(price.total)}{" "}
                  <span className="font-normal text-bone/70">incl. schoonmaak en toeristenbelasting</span>
                </Value>
              ) : (
                <Value>
                  Vanaf {formatEuro(lowestRate)} <span className="font-normal text-bone/70">per nacht</span>
                </Value>
              )}
            </Cell>
            <button
              type="button"
              onClick={() => goToBooking(arrive && leave ? 2 : 1)}
              className="group col-span-2 mt-1 inline-flex min-h-13 cursor-pointer items-center justify-between gap-4 rounded-xl bg-bone py-2 pr-2 pl-5 text-sm font-medium whitespace-nowrap text-forest-950 transition-[transform,background-color] duration-200 ease-(--ease-out-soft) hover:bg-white focus-visible:outline-bone active:scale-[0.97] md:col-span-1 md:mt-0 md:pl-6"
            >
              {arrive && leave ? "Boek deze data" : "Bekijk de accommodatie"}
              <span className="inline-flex size-9 items-center justify-center rounded-full bg-forest-950 text-bone" aria-hidden>
                <ArrowRight size={16} className="transition-transform duration-300 ease-(--ease-out-soft) group-hover:translate-x-0.5" />
              </span>
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

/** Eén vak in de strook: label met icoon, daaronder de waarde (zelfde maat als de velden in de hero-balk). */
function Cell({ icon: CellIcon, label, className = "", children }: { icon: Icon; label: string; className?: string; children: ReactNode }) {
  return (
    <div className={className}>
      <div className="flex min-h-16 flex-col justify-center gap-1.5 px-3 py-2.5 sm:px-4">
        <span className="flex items-center gap-1.5 text-[0.8125rem] text-bone/70">
          <CellIcon size={16} aria-hidden className="shrink-0 text-pen" />
          {label}
        </span>
        {children}
      </div>
    </div>
  );
}

const Value = ({ children }: { children: ReactNode }) => <span className="text-sm leading-tight font-medium">{children}</span>;
const Hint = ({ children }: { children: ReactNode }) => <span className="text-sm leading-tight text-bone/75">{children}</span>;
