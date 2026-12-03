import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, Clock, Moon } from "@phosphor-icons/react";
import { RangeCalendar } from "../booking/RangeCalendar";
import { SectionHeading } from "../page/SectionHeading";
import { useMediaQuery } from "../../lib/useMediaQuery";
import { useBooking } from "../../lib/booking";
import { CHECK_IN, CHECK_OUT, MAX_NIGHTS, MIN_NIGHTS, nextFreePeriods } from "../../lib/availability";

const ease = [0.16, 1, 0.3, 1] as const;
const dayFmt = new Intl.DateTimeFormat("nl-NL", { weekday: "short", day: "numeric", month: "short" });
const nightsLabel = (n: number) => `${n} ${n === 1 ? "nacht" : "nachten"}`;

// Beschikbaarheid op de homepage: alleen een voorproefje, geen boekingsformulier. De kalender laat zien welke
// dagen vrij zijn; wie data kiest neemt ze mee naar /accommodatie, waar je het verblijf kiest en boekt.
// Dezelfde agenda als de boekingssectie (één huis, één agenda).
export function AvailabilityPreview() {
  const mobile = useMediaQuery("(max-width: 767.98px)");
  const reduce = useReducedMotion() || mobile;
  const { arrive, leave, setArrive, setLeave, goToBooking } = useBooking();
  const periods = nextFreePeriods(3);
  const nights = arrive && leave ? Math.round((leave.getTime() - arrive.getTime()) / 86_400_000) : 0;

  const fadeUp = (delay = 0) =>
    reduce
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
        <SectionHeading
          align="center"
          id="beschikbaarheid-titel"
          eyebrow="Beschikbaarheid"
          title="Wanneer is het huis vrij?"
          text="Bekijk welke dagen nog vrij zijn. Kies je data en neem ze mee naar het boeken."
        />

        <div className="mt-10 grid grid-cols-1 gap-4 md:mt-12 lg:grid-cols-[minmax(0,1fr)_23rem] lg:items-start lg:gap-6">
          <motion.div {...fadeUp(0.05)} className="rounded-[20px] border border-forest-950/8 bg-[var(--panel)] p-5 md:p-7">
            <RangeCalendar
              arrive={arrive}
              leave={leave}
              onChange={(a, l) => {
                setArrive(a);
                setLeave(l);
              }}
            />
            <p className="mt-4 border-t border-forest-950/8 pt-4 text-[0.8125rem] text-forest-950/55">Gestreepte dagen zijn bezet.</p>
          </motion.div>

          <motion.aside {...fadeUp(0.12)} aria-label="Eerstvolgende vrije periodes" className="rounded-[20px] border border-forest-950/8 bg-[var(--panel)] p-5 md:p-6">
            <h3 className="font-display text-lg font-medium tracking-[-0.03em]">Eerst vrij</h3>
            <ul className="mt-3 flex flex-col">
              {periods.map((p) => {
                // Lange vrije periodes: alleen de aankomst invullen, het vertrek kies je zelf
                const fits = p.nights <= MAX_NIGHTS;
                return (
                  <li key={p.start.getTime()} className="border-t border-forest-950/8 first:border-t-0">
                    <button
                      type="button"
                      onClick={() => {
                        setArrive(p.start);
                        setLeave(fits ? p.end : null);
                      }}
                      className="group flex w-full cursor-pointer items-center justify-between gap-3 py-3 text-left text-sm"
                    >
                      <span>
                        <span className="block font-medium">
                          {dayFmt.format(p.start)} tot {dayFmt.format(p.end)}
                        </span>
                        <span className="mt-0.5 block text-[0.8125rem] text-forest-950/55">{nightsLabel(p.nights)} vrij</span>
                      </span>
                      <ArrowRight
                        size={16}
                        aria-hidden
                        className="shrink-0 text-forest-950/35 transition-[transform,color] duration-300 ease-(--ease-out-soft) group-hover:translate-x-0.5 group-hover:text-forest-950"
                      />
                    </button>
                  </li>
                );
              })}
            </ul>

            <dl className="mt-2 flex flex-col gap-2.5 border-t border-forest-950/8 pt-4 text-[0.8125rem] text-forest-950/70">
              <div className="flex items-center gap-2.5">
                <Clock size={16} aria-hidden className="shrink-0 text-forest-700" />
                <dt className="sr-only">Tijden</dt>
                <dd>
                  Aankomst vanaf {CHECK_IN}, vertrek voor {CHECK_OUT}
                </dd>
              </div>
              <div className="flex items-center gap-2.5">
                <Moon size={16} aria-hidden className="shrink-0 text-forest-700" />
                <dt className="sr-only">Minimaal verblijf</dt>
                <dd>Minimaal {nightsLabel(MIN_NIGHTS)}</dd>
              </div>
            </dl>

            <div className="mt-5 border-t border-forest-950/8 pt-5">
              <p aria-live="polite" className="text-sm">
                {arrive && leave ? (
                  <>
                    <span className="font-medium">
                      {dayFmt.format(arrive)} tot {dayFmt.format(leave)}
                    </span>
                    <span className="text-forest-950/60">, {nightsLabel(nights)}</span>
                  </>
                ) : (
                  <span className="text-forest-950/60">{arrive ? "Kies ook je vertrekdag." : "Nog geen data gekozen."}</span>
                )}
              </p>
              <button
                type="button"
                onClick={() => goToBooking(arrive && leave ? 2 : 1)}
                className="mt-4 inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-forest-950 px-6 text-sm font-medium whitespace-nowrap text-bone transition-[transform,background-color] duration-200 ease-(--ease-out-soft) hover:bg-forest-900 active:scale-[0.97]"
              >
                {arrive && leave ? "Boek deze data" : "Bekijk de accommodatie"}
                <ArrowRight size={16} aria-hidden />
              </button>
            </div>
          </motion.aside>
        </div>
      </div>
    </section>
  );
}
