import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, Pause, Play } from "@phosphor-icons/react";
import { WELLNESS } from "../../lib/house";
import { WellnessBooking } from "./WellnessBooking";
import { formatEuro, RATES } from "../../lib/pricing";

const ease = [0.16, 1, 0.3, 1] as const;
const INTERVAL = 8000; // 8 s per foto, rustig tempo

/**
 * Wellness De Zandloper: één grote fotokaart, bewust rustig. De foto vult de kaart en vloeit langzaam over naar
 * de volgende (sauna, Turks stoombad, jacuzzi). Linksboven de kop, linksonder één regel en één knop
 * ("Wellness boeken", opent het boekingspaneel in een dialoog), rechtsonder de drie namen als kleine keuze met
 * een pauzeknop. Verder geen tekst, lijnen of animaties.
 */
export function OwnersSection() {
  const reduce = useReducedMotion();
  const items = WELLNESS.facts;
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [booking, setBooking] = useState(false);
  const running = !reduce && !paused && !booking;

  useEffect(() => {
    if (!running) return;
    const t = window.setTimeout(() => {
      if (document.visibilityState === "visible") setIndex((i) => (i + 1) % items.length);
    }, INTERVAL);
    return () => window.clearTimeout(t);
  }, [running, index, items.length]);

  const reveal = (delay = 0) =>
    reduce
      ? {}
      : { initial: { opacity: 0, y: 24 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, amount: 0.4 }, transition: { duration: 0.9, ease, delay } };

  return (
    <section id="wellness" aria-labelledby="wellness-titel" className="scroll-mt-0 p-2.5 md:p-2">
      <div className="relative isolate flex min-h-[38rem] flex-col overflow-hidden rounded-[28px] bg-forest-950 px-5 pt-10 pb-6 text-bone md:min-h-[min(88svh,52rem)] md:px-10 md:pt-16 md:pb-12">
        {items.map((f, i) => (
          <img
            key={f.value}
            src={f.image}
            alt={i === index ? f.alt : ""}
            aria-hidden={i !== index}
            loading="lazy"
            decoding="async"
            style={{ objectPosition: f.position }}
            className={`absolute inset-0 -z-20 size-full object-cover transition-opacity duration-[1600ms] ease-in-out motion-reduce:transition-none ${i === index ? "opacity-100" : "opacity-0"}`}
          />
        ))}
        <div
          aria-hidden
          className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgb(12_20_15/0.72)_0%,rgb(12_20_15/0.2)_40%,rgb(12_20_15/0.3)_60%,rgb(12_20_15/0.88)_100%)] lg:bg-[linear-gradient(90deg,rgb(12_20_15/0.75)_0%,rgb(12_20_15/0.25)_50%,rgb(12_20_15/0.05)_100%),linear-gradient(180deg,rgb(12_20_15/0)_55%,rgb(12_20_15/0.75)_100%)]"
        />

        <div className="hl-wrap flex flex-1 flex-col justify-between gap-16">
          <motion.div {...reveal()}>
            <p className="text-[0.8125rem] font-medium text-bone/75">Wellness De Zandloper</p>
            <h2 id="wellness-titel" className="mt-3 max-w-[11ch] font-display text-[clamp(2.75rem,6.6vw,6rem)] leading-[0.98] font-medium tracking-[-0.035em] text-balance">
              {WELLNESS.title}
            </h2>
          </motion.div>

          <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
            <motion.div {...reveal(0.1)}>
              <p className="max-w-[36ch] text-sm leading-[1.65] text-bone/85">
                Sauna, Turks stoombad en jacuzzi, 2,5 uur helemaal voor jullie alleen. Vanaf {formatEuro(RATES.wellnessBase)} voor twee personen.
              </p>
              <button
                type="button"
                onClick={() => setBooking(true)}
                className="group mt-5 inline-flex h-12 cursor-pointer items-center gap-2 rounded-xl bg-bone px-6 text-sm font-medium whitespace-nowrap text-forest-950 transition-[transform,background-color] duration-200 ease-(--ease-out-soft) hover:bg-white active:scale-[0.97]"
              >
                Wellness boeken
                <ArrowRight size={16} aria-hidden className="transition-transform duration-300 ease-(--ease-out-soft) motion-safe:group-hover:translate-x-0.5" />
              </button>
            </motion.div>

            {/* Welke foto je ziet: drie namen, de actieve licht op. Kiezen zet het doorlopen stil. */}
            <div className="flex items-center gap-1">
              <div role="group" aria-label="Foto kiezen" className="glass flex items-center rounded-full p-1">
                {items.map((f, i) => (
                  <button
                    key={f.value}
                    type="button"
                    aria-pressed={i === index}
                    onClick={() => {
                      setIndex(i);
                      setPaused(true);
                    }}
                    className={`h-9 cursor-pointer rounded-full px-2.5 text-[0.8125rem] sm:px-3.5 font-medium whitespace-nowrap transition-colors duration-500 md:px-4 ${
                      i === index ? "bg-bone text-forest-950" : "text-bone/85 hover:text-bone"
                    }`}
                  >
                    {f.value}
                  </button>
                ))}
              </div>
              {!reduce && (
                <button
                  type="button"
                  aria-label={paused ? "Foto's afspelen" : "Foto's pauzeren"}
                  aria-pressed={paused}
                  onClick={() => setPaused((p) => !p)}
                  className="glass grid size-10 shrink-0 cursor-pointer place-items-center rounded-full transition-transform duration-200 active:scale-95"
                >
                  {paused ? <Play size={13} weight="fill" aria-hidden /> : <Pause size={13} weight="fill" aria-hidden />}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {booking && <WellnessDialog onClose={() => setBooking(false)} />}
    </section>
  );
}

/** Het boekingspaneel in een dialoog (native <dialog>: focus blijft binnen, Escape sluit, klik ernaast sluit). */
function WellnessDialog({ onClose }: { onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
    // De pagina erachter scrolt niet mee
    const root = document.documentElement;
    const prev = root.style.overflow;
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = prev;
    };
  }, []);

  return (
    <dialog
      ref={ref}
      aria-label="Wellness boeken"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) ref.current?.close();
      }}
      className="hl-dialog m-auto max-h-[calc(100svh-1.25rem)] w-[min(31rem,calc(100vw-1.25rem))] max-w-none overflow-y-auto rounded-[20px] bg-transparent p-0"
    >
      <WellnessBooking onClose={() => ref.current?.close()} />
    </dialog>
  );
}
