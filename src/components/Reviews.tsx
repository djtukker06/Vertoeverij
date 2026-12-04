import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, ArrowUpRight, Pause, Play } from "@phosphor-icons/react";
import { REVIEWS, type Review } from "../lib/reviews";
import { REVIEW_SCORE } from "../lib/site";
import { useBooking } from "../lib/booking";
import { formatEuro, lowestRate } from "../lib/pricing";
import { useMediaQuery } from "../lib/useMediaQuery";

// TODO: klantdata. Link naar de Booking.com-pagina (nieuwe naam bevestigen).
const BOOKING_URL = "https://www.booking.com/hotel/nl/peerd-van-ome-luuks-appartement-met-een-of-twee-slaapkamers.nl.html";

const penEase = [0.65, 0, 0.35, 1] as const;

const ease = [0.16, 1, 0.3, 1] as const;

const stayLine = (r: Review) => `${r.party}, ${r.nights} ${r.nights === 1 ? "nacht" : "nachten"}`;

// Cijfer zoals Booking.com het toont: 9 wordt "9,0", een 10 blijft "10"
const scoreLabel = (score: number) => (score === 10 ? "10" : score.toFixed(1).replace(".", ","));

// Korte reviews krijgen een grotere letter, zodat de rij vanzelf ritme heeft
const SHORT_QUOTE = 75;

/**
 * Reviews. Kop links, rechts het cijfer van Booking.com groot, met een pencirkel eromheen (zelfde hand als de streep
 * onder "vertoeven" in de hero: de pagina opent en sluit met de pen). Daaronder alle reviews als doorlopende rij
 * (klantwens) zonder kaarten: kolommen tekst direct op het groen, de quote in Zodiak, met haarlijnen ertussen en een
 * haarlijn boven en onder de band. Geen glas, geen doorschijnende en geen beige kaarten (geprobeerd, wilde Bram
 * niet). De rij schuift langzaam en eindeloos, met twee kopieën van de lijst die
 * samen 50% opschuiven. Pauzeert bij hover en focus, met een knop om te stoppen (WCAG 2.2.2). Bij reduced motion
 * staat de rij stil en kun je zelf scrollen. Als voet de pauzeknop, de vanaf-prijs en de hoofdknop naar boeken.
 */
export function Reviews() {
  // Mobiel: alleen de kop animeert, de inhoud staat direct stil zodat scrollen rustig oogt
  const mobile = useMediaQuery("(max-width: 767.98px)");
  const still = Boolean(useReducedMotion());
  const reduce = still || mobile;
  const [paused, setPaused] = useState(false);
  const { arrive, leave, goToBooking } = useBooking();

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
    <section id="reviews" aria-labelledby="reviews-titel" className="scroll-mt-0 p-2.5 md:p-2">
      <div className="card-depth relative isolate overflow-hidden rounded-[28px] py-14 text-bone md:py-20">
        <div className="px-5 md:px-10">
          <div className="hl-wrap">
            <motion.div {...fadeUp(0, still)} className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end lg:gap-16">
              <div>
                <p className="text-[0.8125rem] font-medium text-pen">Ervaringen</p>
                <h2
                  id="reviews-titel"
                  className="mt-3 font-display text-[clamp(2.5rem,5vw,4.25rem)] leading-[1.04] font-medium tracking-[-0.035em] text-balance"
                >
                  Zij waren je al voor
                </h2>
                <p className="mt-5 max-w-[46ch] text-sm leading-[1.65] text-bone/75">
                  Wat gasten schreven na hun verblijf, in hun eigen woorden.
                </p>
              </div>
              <a
                href={BOOKING_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center gap-6 self-start lg:gap-8 lg:self-auto lg:pr-4"
              >
                <span className="relative inline-block px-[0.16em] py-[0.1em] font-display text-[clamp(3.75rem,7.6vw,6.75rem)] leading-[0.9] tabular-nums">
                  {REVIEW_SCORE.score}
                  <ScoreCircle still={still} />
                </span>
                <span className="text-[0.8125rem] leading-snug">
                  <span className="block font-display text-2xl">{REVIEW_SCORE.label}</span>
                  <span className="mt-1.5 block text-bone/75">
                    <span className="underline decoration-bone/25 underline-offset-4 transition-colors group-hover:text-bone group-hover:decoration-bone/60">
                      {REVIEW_SCORE.count} beoordelingen op Booking.com
                    </span>
                    <ArrowUpRight size={14} aria-hidden className="ml-1.5 inline-block align-[-2px]" />
                  </span>
                  <span className="sr-only"> (opent in een nieuw tabblad)</span>
                </span>
              </a>
            </motion.div>

          </div>
        </div>

        <div
          className={`mt-12 border-y border-bone/15 md:[mask-image:linear-gradient(90deg,transparent_0,#000_9%,#000_91%,transparent_100%)] lg:mt-16 ${still ? "overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" : "overflow-hidden"}`}
        >
          <div
            className={`flex w-max ${still ? "" : "reviews-marquee"} hover:[animation-play-state:paused] focus-within:[animation-play-state:paused]`}
            // Pauzeren zet de animatie stil op de huidige plek (niet weghalen: dan springt de rij terug)
            style={{ ["--reviews-duration" as string]: `${REVIEWS.length * 8}s`, animationPlayState: paused ? "paused" : undefined }}
          >
            <ReviewList reviews={REVIEWS} label="Reviews van gasten" />
            {/* Tweede kopie voor de naadloze lus; voor schermlezers en toetsenbord onzichtbaar */}
            {!still && <ReviewList reviews={REVIEWS} hidden />}
          </div>
        </div>

        <div className="px-5 md:px-10">
          <div className="hl-wrap">
            <div className="mt-6 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between lg:mt-8">
              {!still && (
                <button
                  type="button"
                  onClick={() => setPaused((p) => !p)}
                  aria-pressed={paused}
                  className="-ml-3 inline-flex h-11 cursor-pointer items-center gap-2 self-start rounded-full px-3 text-[0.8125rem] text-bone/75 transition-colors duration-200 hover:bg-bone/10 hover:text-bone sm:self-auto"
                >
                  {paused ? <Play size={16} aria-hidden /> : <Pause size={16} aria-hidden />}
                  {paused ? "Reviews afspelen" : "Reviews pauzeren"}
                </button>
              )}
              <div className="flex flex-col gap-4 sm:ml-auto sm:flex-row sm:items-center sm:gap-6">
                <p className="text-[0.8125rem] text-bone/75">
                  {/* TODO: klantdata (voorbeeldtarief uit pricing.ts) */}
                  Vanaf <span className="font-medium text-bone">{formatEuro(lowestRate)}</span> per nacht
                </p>
                <button
                  type="button"
                  onClick={() => goToBooking(arrive && leave ? 2 : 1)}
                  className="group inline-flex min-h-13 cursor-pointer items-center justify-between gap-4 rounded-xl bg-bone py-2 pr-2 pl-5 text-sm font-medium whitespace-nowrap text-forest-950 transition-[transform,background-color] duration-200 ease-(--ease-out-soft) hover:bg-white focus-visible:outline-bone active:scale-[0.97] md:pl-6"
                >
                  Boek je verblijf
                  <span className="inline-flex size-9 items-center justify-center rounded-full bg-forest-950 text-bone" aria-hidden>
                    <ArrowRight size={16} className="transition-transform duration-300 ease-(--ease-out-soft) group-hover:translate-x-0.5" />
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function ReviewList({ reviews, label, hidden = false }: { reviews: Review[]; label?: string; hidden?: boolean }) {
  return (
    <ul aria-label={label} aria-hidden={hidden || undefined} inert={hidden || undefined} className="flex shrink-0">
      {reviews.map((r) => (
        // Geen kaart: een kolom tekst op het groen, met een haarlijn tussen de reviews
        <li key={r.name + r.date} className="flex w-[80vw] shrink-0 border-l border-bone/15 sm:w-[24rem]">
          <figure className="flex min-h-[19rem] w-full flex-col px-6 py-8 md:px-8 md:py-10">
            <div className="flex items-baseline justify-between gap-4 text-[0.8125rem]">
              <span className="font-display text-2xl leading-none text-pen tabular-nums">
                {scoreLabel(r.score)}
                <span className="sr-only"> op Booking.com</span>
              </span>
              <span className="text-bone/60">{r.date}</span>
            </div>
            <blockquote
              className={`mt-6 flex-1 font-display text-pretty ${
                r.quote.length <= SHORT_QUOTE ? "text-[1.75rem] leading-[1.18]" : "text-[1.25rem] leading-[1.4]"
              }`}
            >
              <p>&ldquo;{r.quote}&rdquo;</p>
            </blockquote>
            <figcaption className="mt-8 text-[0.8125rem] leading-snug">
              <span className="block font-medium">
                {r.name}, {r.country}
              </span>
              <span className="block text-bone/60">{stayLine(r)}</span>
            </figcaption>
          </figure>
        </li>
      ))}
    </ul>
  );
}

/**
 * Pencirkel om het cijfer: één haal die zichzelf net kruist, getekend zodra het cijfer in beeld komt.
 */
function ScoreCircle({ still }: { still: boolean }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 300 170"
      preserveAspectRatio="none"
      fill="none"
      className="pointer-events-none absolute -inset-x-[7%] -inset-y-[9%] h-[118%] w-[114%] overflow-visible text-pen"
    >
      <motion.path
        d="M 96 22 C 168 2 262 20 284 76 C 302 128 228 162 142 160 C 62 158 8 126 16 78 C 24 34 98 10 196 16"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
        {...(still
          ? {}
          : {
              initial: { pathLength: 0, opacity: 0 },
              whileInView: { pathLength: 1, opacity: 1 },
              viewport: { once: true, amount: 0.6 },
              transition: { pathLength: { duration: 1.1, ease: penEase, delay: 0.5 }, opacity: { duration: 0.01, delay: 0.5 } },
            })}
      />
    </svg>
  );
}
