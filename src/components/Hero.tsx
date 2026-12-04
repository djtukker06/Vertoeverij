import { useState } from "react";
import { motion, useReducedMotion, type Variants } from "motion/react";
import { Pause, Play } from "@phosphor-icons/react";
import { SiteHeader } from "./SiteHeader";
import { HeroBackground } from "./HeroBackground";
import { BookingBar } from "./BookingBar";
import { InkButton } from "./InkButton";
import { DrawnUnderline } from "./DrawnUnderline";
import { HERO_VIDEO } from "../lib/content";

// Homepage noemt de twee boekvormen (appartement voor 2 of 4) bewust niet; die keuze staat op /accommodatie.
const FACTS = [
  { value: "Max 4", label: "personen" },
  { value: "Eigen", label: "terras" },
  { value: "Privé", label: "wellness" },
];

const ease = [0.16, 1, 0.3, 1] as const;

// De kop is na ca. 1,9 s binnen; daarna zet de pen de streep onder "vertoeven".
const UNDERLINE_DELAY = 1.75;

export function Hero() {
  const reduce = useReducedMotion();
  const [paused, setPaused] = useState(false);
  const hasVideo = Boolean(HERO_VIDEO) && !reduce;

  // Volgorde: eerst het beeld, dan de kop, de streep eronder, en als laatste feiten en boeken.
  const rise: Variants = {
    hidden: reduce ? { opacity: 1 } : { opacity: 0, y: 16 },
    show: (delay: number) => ({ opacity: 1, y: 0, transition: { duration: 0.9, ease, delay } }),
  };
  const line: Variants = {
    hidden: reduce ? { y: 0 } : { y: "105%" },
    show: (i: number) => ({ y: 0, transition: { duration: 1.1, ease, delay: 0.6 + i * 0.12 } }),
  };

  const headline = [
    { key: "plek", content: "Een fijne plek" },
    { key: "heerlijk", content: "om heerlijk" },
    {
      key: "vertoeven",
      content: (
        <>
          te{" "}
          <span className="relative inline-block">
            vertoeven
            <DrawnUnderline delay={UNDERLINE_DELAY} />
          </span>
          .
        </>
      ),
      underlined: true,
    },
  ];

  return (
    <section className="relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-forest-950 text-bone">
      <HeroBackground paused={paused} />
      <motion.header
        initial="hidden"
        animate="show"
        custom={0.3}
        variants={rise}
        className="relative z-20 px-[1.875rem] pt-[1.875rem] md:px-12 md:pt-9"
      >
        <div className="hl-wrap">
          <SiteHeader />
        </div>
      </motion.header>

      {/* Zelfde breedte als de secties eronder (hl-wrap), zodat de hero-inhoud op dezelfde lijn start */}
      <div className="relative z-10 flex flex-1 flex-col px-[1.875rem] pb-[1.875rem] md:px-12 md:pb-12">
        <div className="hl-wrap flex flex-1 flex-col">
          <div className="grid flex-1 items-center gap-7 pt-8 pb-7 md:grid-cols-[1fr_auto] md:gap-16 md:pb-10">
            <div>
              <h1 className="font-display text-[clamp(2.5rem,5.4vw,4.75rem)] leading-[1] font-medium tracking-[-0.035em]">
                {headline.map((part, i) => (
                  // De laatste regel krijgt onder de tekst ruimte voor de getekende streep
                  <span
                    key={part.key}
                    className={`block overflow-hidden ${part.underlined ? "-mb-[0.22em] pb-[0.3em]" : "pb-[0.08em]"}`}
                  >
                    <motion.span className="block" initial="hidden" animate="show" custom={i} variants={line}>
                      {part.content}
                    </motion.span>
                  </span>
                ))}
              </h1>
              <motion.p
                initial="hidden"
                animate="show"
                custom={1.05}
                variants={rise}
                className="mt-5 max-w-[44ch] text-sm leading-[1.65] text-bone/80 md:mt-7"
              >
                Een comfortabel appartement in het buitengebied van Kloosterhaar, met vrij uitzicht over de weilanden en
                een privé wellness.
              </motion.p>
              <motion.div
                initial="hidden"
                animate="show"
                custom={1.2}
                variants={rise}
                className="mt-6 flex items-center justify-between gap-4 md:mt-8 md:justify-start"
              >
                <InkButton href="/#het-appartement">Bekijk het appartement</InkButton>
                {hasVideo && (
                  <button
                    type="button"
                    onClick={() => setPaused((p) => !p)}
                    aria-label={paused ? "Video afspelen" : "Video pauzeren"}
                    className="inline-flex size-10 cursor-pointer items-center justify-center rounded-full text-bone/70 transition-colors duration-200 hover:bg-bone/10 hover:text-bone"
                  >
                    {paused ? <Play size={16} aria-hidden /> : <Pause size={16} aria-hidden />}
                  </button>
                )}
              </motion.div>
            </div>

            <motion.dl
              initial="hidden"
              animate="show"
              custom={1.35}
              variants={rise}
              className="grid grid-cols-3 gap-4 border-t border-bone/20 pt-5 md:grid-cols-1 md:gap-7 md:border-t-0 md:border-l md:pt-0 md:pl-8"
            >
              {FACTS.map((f) => (
                <div key={f.label} className="flex flex-col-reverse gap-1">
                  <dt className="text-[0.8125rem] text-bone/75">{f.label}</dt>
                  <dd className="text-[clamp(1.75rem,3vw,2.5rem)] leading-none font-light tracking-[-0.02em] tabular-nums">
                    {f.value}
                  </dd>
                </div>
              ))}
            </motion.dl>
          </div>

          <motion.div initial="hidden" animate="show" custom={1.5} variants={rise}>
            <BookingBar />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
