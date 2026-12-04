import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, Baby, Car, CigaretteSlash, Clock, Dog, LockSimple, Moon, SignOut, UsersThree, WifiHigh } from "@phosphor-icons/react";
import { SiteHeader } from "../components/SiteHeader";
import { SectionHeading } from "../components/page/SectionHeading";
import { BookingSection } from "../components/BookingSection";
import { STAYS, WELLNESS, type StayOption, type StayRoom } from "../lib/house";
import { BOOKING_SECTION_ID, useBooking } from "../lib/booking";
import { Link, ROUTES } from "../lib/router";
import { formatEuro, lowestRate, RATES, type Stay } from "../lib/pricing";
import { CHECK_IN, CHECK_OUT, MIN_NIGHTS } from "../lib/availability";

const ease = [0.16, 1, 0.3, 1] as const;
const STAY_ROUTE: Record<Stay, string> = { 2: ROUTES.stay2, 4: ROUTES.stay4 };
const ORDER: Stay[] = [2, 4];

// Beide keuzes krijgen dezelfde knop: een rustige omlijning (geen backdrop-filter: die zou het klikvlak van de
// link tot de knop beperken), die vult zodra je op die helft staat. Zonder muis (telefoon)
// zijn beide knoppen gevuld.
const CHOICE_BUTTON =
  "border border-bone/40 bg-forest-950/35 text-bone group-hover:border-bone group-hover:bg-bone group-hover:text-forest-950 group-focus-within:border-bone group-focus-within:bg-bone group-focus-within:text-forest-950 [@media(hover:none)]:border-bone [@media(hover:none)]:bg-bone [@media(hover:none)]:text-forest-950";

// Lijntjes in de strook van het keuzevlak: vier naast elkaar, op tablet (smalle helften) twee keer twee
const STRIP_BORDERS = ["", "border-l border-bone/15", "border-l border-bone/15 md:max-lg:border-t md:max-lg:border-l-0", "border-l border-bone/15 md:max-lg:border-t"];
/** Vanaf-prijs per nacht voor dit verblijf */
const fromRate = (stay: Stay) => (stay === 2 ? lowestRate : Math.round(lowestRate * RATES.stay4Factor));

type PanelMode = "choice" | "active" | "hidden";

/**
 * Accommodatie. Zonder keuze (/accommodatie): een schermvullend split-screen, links het appartement voor 2, rechts het
 * appartement voor 4, elk een foto tot aan de rand met de naam, de kerncijfers en een knop. De helft waar je op staat
 * wordt iets breder en de andere dimt. Na de keuze (/accommodatie/appartement-voor-2 of -4) blijft dezelfde pagina
 * staan: de gekozen helft schuift open tot paginakop (zoals de home-hero), de andere klapt dicht, en eronder
 * verschijnen de ruimtes, wat erbij zit, de boekingssectie van dat verblijf en als laatste het andere verblijf.
 * Het is één appartement met één agenda; bij het appartement voor 2 zijn de tweede slaapkamer en badkamer op slot.
 */
export function AccommodationPage({ stay }: { stay?: Stay }) {
  const { setStay, arrive, leave } = useBooking();
  const [hover, setHover] = useState<Stay | null>(null);
  const chosen = stay !== undefined;

  // De boekingssectie op deze pagina rekent met het verblijf van de pagina
  useEffect(() => {
    if (stay) setStay(stay);
    setHover(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stay]);

  // Eén h1 per pagina: op het keuzescherm deze kop, na de keuze de naam van het verblijf
  const Heading = chosen ? "p" : "h1";

  // Zijn de data al gekozen (via home), dan na de keuze direct door naar de boekingssectie
  const hash = arrive && leave ? `#${BOOKING_SECTION_ID}` : "";

  return (
    <>
      <section
        className={`relative isolate flex flex-col bg-forest-950 text-bone transition-[height] duration-700 ease-(--ease-out-soft) motion-reduce:transition-none ${
          chosen ? "h-[80svh] min-h-[34rem]" : "h-[100svh] min-h-[44rem]"
        }`}
      >
        {/* Navigatie en paginakop liggen over de foto's heen */}
        <div className="pointer-events-none absolute inset-x-0 top-0 z-20">
          <header className="pointer-events-auto relative px-[1.875rem] pt-[1.875rem] md:px-12 md:pt-9">
            <div className="hl-wrap">
              <SiteHeader />
            </div>
          </header>
          <div
            aria-hidden={chosen || undefined}
            className={`px-[1.875rem] pt-5 text-center transition-opacity duration-500 motion-reduce:transition-none md:pt-6 ${chosen ? "opacity-0" : ""}`}
          >
            <Heading className="font-display text-[clamp(1.625rem,2.8vw,2.375rem)] leading-[1.1] font-medium tracking-[-0.035em]">Kies je verblijf</Heading>
            <p className="mt-1.5 hidden text-sm text-bone/75 md:block">Eén appartement, twee manieren om te verblijven.</p>
          </div>
        </div>

        <div className="flex min-h-0 flex-1 flex-col md:flex-row">
          {ORDER.map((s) => (
            <StayPanel
              key={s}
              option={STAYS[s]}
              mode={!chosen ? "choice" : stay === s ? "active" : "hidden"}
              href={STAY_ROUTE[s] + hash}
              focus={hover === null ? "none" : hover === s ? "self" : "other"}
              onHover={(on) => setHover(on ? s : null)}
            />
          ))}
        </div>
      </section>

      {stay && (
        <StayDetail key={stay} option={STAYS[stay]} />
      )}
    </>
  );
}

function StayPanel({
  option,
  mode,
  href,
  focus,
  onHover,
}: {
  option: StayOption;
  mode: PanelMode;
  href: string;
  /** Keuzescherm: staat de muis op deze helft, op de andere, of nergens */
  focus: "none" | "self" | "other";
  onHover: (on: boolean) => void;
}) {
  const reduce = useReducedMotion();
  const { step, goToBooking } = useBooking();
  const first = option.stay === 2;
  const NoteIcon = first ? LockSimple : UsersThree;
  const enter = reduce ? {} : { initial: { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.8, ease, delay: 0.2 } };
  const choice = mode === "choice";
  const rise = (i: number) => (reduce ? {} : { initial: { opacity: 0, y: 18 }, animate: { opacity: 1, y: 0 }, transition: { duration: 1, ease, delay: 0.25 + i * 0.1 + (first ? 0 : 0.08) } });
  // De helft waar je op staat wordt breder; alleen op het keuzescherm en alleen naast elkaar (vanaf md)
  const grow = mode === "hidden" ? 0 : choice && focus === "self" ? 1.14 : 1;

  return (
    <article
      inert={mode === "hidden"}
      aria-labelledby={`verblijf-${option.stay}`}
      onMouseEnter={choice ? () => onHover(true) : undefined}
      onMouseLeave={choice ? () => onHover(false) : undefined}
      style={{ flexGrow: grow }}
      className={`group relative isolate min-h-0 min-w-0 basis-0 transition-[flex-grow,opacity] duration-[1100ms] ease-(--ease-out-soft) motion-reduce:transition-none ${
        first ? "z-10" : ""
      } ${choice ? "" : "overflow-hidden"} ${mode === "hidden" ? "opacity-0" : ""}`}
    >
      {/* Foto tot aan de rand. Licht gehouden: alleen boven (navigatie) en onder (tekst) donkerder. */}
      <div className="absolute inset-0 -z-10 overflow-hidden bg-forest-900">
        {/* Bij binnenkomst zakt de foto rustig in; de helft waar je op staat zoomt daarna licht in */}
        <motion.div className="size-full" initial={reduce ? false : { scale: 1.08, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 1.8, ease }}>
          <img
            src={option.image}
            alt=""
            decoding="async"
            className={`size-full object-cover transition-transform duration-[2400ms] ease-(--ease-out-soft) motion-reduce:transition-none ${
              choice && focus === "self" ? "scale-[1.04]" : ""
            }`}
          />
        </motion.div>
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgb(12_20_15/0.78)_0%,rgb(12_20_15/0.5)_38%,rgb(12_20_15/0.9)_100%)] md:bg-[linear-gradient(180deg,rgb(12_20_15/0.72)_0%,rgb(12_20_15/0.18)_26%,rgb(12_20_15/0.1)_40%,rgb(12_20_15/0.92)_100%)]" />
        <div
          className={`absolute inset-0 bg-forest-950 transition-opacity duration-[900ms] ease-(--ease-out-soft) motion-reduce:transition-none ${
            choice && focus === "other" ? "opacity-30" : "opacity-0"
          }`}
        />
      </div>

      {/* Groot cijfer achter de inhoud (statisch, zoals het merkwoord achter de koppen elders): 2 of 4 */}
      <span
        aria-hidden
        className={`pointer-events-none absolute top-[14%] right-[4%] -z-10 font-display text-[clamp(9rem,26vw,25rem)] leading-[0.8] font-medium tracking-[-0.05em] text-bone select-none transition-opacity duration-[900ms] ease-(--ease-out-soft) motion-reduce:transition-none md:top-[17%] md:right-[7%] ${
          !choice ? "opacity-0" : focus === "self" ? "opacity-30" : "opacity-[0.16]"
        }`}
      >
        {option.stay}
      </span>

      {/* "of" op de naad tussen de twee helften: je kiest het ene of het andere */}
      {first && (
        <span
          aria-hidden
          className={`absolute bottom-0 left-1/2 z-10 grid size-12 -translate-x-1/2 translate-y-1/2 place-items-center rounded-full bg-bone font-display text-lg leading-none font-medium text-forest-950 shadow-[0_10px_30px_rgb(8_14_10/0.35)] transition-opacity duration-300 md:top-1/2 md:right-0 md:bottom-auto md:left-auto md:size-14 md:translate-x-1/2 md:-translate-y-1/2 md:text-xl ${
            choice ? "" : "opacity-0"
          }`}
        >
          of
        </span>
      )}

      {/* Vaste breedte op mobiel: de tekst loopt niet om terwijl de helft open- of dichtschuift */}
      <div
        className={`flex h-full w-screen flex-col justify-end overflow-hidden px-[1.875rem] pb-7 md:w-auto md:pb-12 lg:pb-14 ${
          mode === "active" ? "md:px-12" : first ? "md:pr-12 md:pl-[max(3rem,7.5vw)]" : "md:pr-12 md:pl-[max(3rem,5vw)]"
        }`}
      >
        {mode === "active" ? (
          <motion.div key="active" {...enter} className="hl-wrap flex flex-col gap-6 md:flex-row md:items-end md:justify-between md:gap-10">
            <div>
              <h1 id={`verblijf-${option.stay}`} className="font-display text-[clamp(2.75rem,6vw,5.25rem)] leading-[0.98] font-medium tracking-[-0.035em]">
                {option.title}
              </h1>
              <p className="mt-4 max-w-[46ch] text-sm leading-[1.65] text-bone/85">
                {option.lead}
              </p>
              <button
                type="button"
                onClick={() => goToBooking(step)}
                className="mt-6 inline-flex h-12 cursor-pointer items-center rounded-xl bg-bone px-6 text-sm font-medium whitespace-nowrap text-forest-950 transition-[transform,background-color] duration-200 ease-(--ease-out-soft) hover:bg-white active:scale-[0.97]"
              >
                Boek het {option.title.toLowerCase()}
              </button>
              <span className="mt-6 ml-4 inline-block align-middle text-[0.8125rem] text-bone/80">vanaf {formatEuro(fromRate(option.stay))} per nacht</span>
            </div>
            <div className="flex flex-col gap-6 md:items-end">
              {/* Dezelfde kerncijfers als in het keuzevlak, zodat de kop doorloopt uit de keuze */}
              <dl className="hidden gap-10 md:flex">
                {option.facts.map((f) => (
                  <div key={f.label} className="flex flex-col-reverse gap-1">
                    <dt className="text-[0.8125rem] text-bone/75">{f.label}</dt>
                    <dd className="text-[clamp(1.625rem,2.8vw,2.375rem)] leading-none font-light tracking-[-0.02em] tabular-nums">{f.value}</dd>
                  </div>
                ))}
              </dl>
              <StaySwitch current={option.stay} />
            </div>
          </motion.div>
        ) : (
          <div className="lg:min-w-[26rem]">
            <motion.p {...rise(0)} className="hidden text-[0.8125rem] font-medium text-bone/80 md:block">
              {option.audience}
            </motion.p>
            <motion.h2 {...rise(0)} id={`verblijf-${option.stay}`} className="mt-1.5 font-display text-[length:min(2.5rem,calc((100vw-3.75rem)/9.7))] leading-[0.98] font-medium tracking-[-0.035em] max-md:whitespace-nowrap md:mt-2 md:text-[clamp(2.5rem,5.6vw,5rem)]">
              {option.title}
            </motion.h2>
            <motion.p {...rise(1)} className="mt-3 hidden max-w-[44ch] text-sm leading-[1.65] text-bone/85 md:block lg:min-h-[3.3em]">
              {option.lead}
            </motion.p>

            {/* Alles wat je nodig hebt om te kiezen in één strook: kamers, personen en de prijs.
                Smal (telefoon en een halve pagina tot xl): krappe marges en het korte prijslabel, onder 360px ook een kleinere
                letter, anders loopt de prijs uit de strook.
                Geen transform op dit blok en het blok eronder: dat zou het klikvlak van de link (after) beperken. */}
            <motion.dl
              {...(reduce ? {} : { initial: { opacity: 0 }, animate: { opacity: 1 }, transition: { duration: 1, ease, delay: first ? 0.45 : 0.53 } })}
              className="mt-4 grid max-w-[34rem] grid-cols-[1fr_1fr_1fr_1.5fr] rounded-2xl md:max-lg:grid-cols-2 border border-bone/20 bg-forest-950/45 md:mt-7"
            >
              {[...option.facts, { value: formatEuro(fromRate(option.stay)), label: "vanaf, per nacht", short: "vanaf p.n." }].map((f, i) => (
                <div key={f.label} className={`flex flex-col-reverse gap-1 px-2 py-2.5 max-[359px]:px-1 md:px-4 md:py-4 lg:px-3 xl:px-5 ${STRIP_BORDERS[i] ?? ""}`}>
                  <dt className="text-[0.6875rem] leading-tight whitespace-nowrap text-bone/75 max-[359px]:text-[0.625rem] md:text-[0.8125rem]">
                    {"short" in f ? (
                      <>
                        <span className="xl:hidden">{f.short}</span>
                        <span className="hidden xl:inline">{f.label}</span>
                      </>
                    ) : (
                      f.label
                    )}
                  </dt>
                  <dd className="text-[clamp(1.25rem,2.4vw,2rem)] leading-none font-light tracking-[-0.02em] whitespace-nowrap tabular-nums max-[359px]:text-lg">{f.value}</dd>
                </div>
              ))}
            </motion.dl>

            <motion.div
              {...(reduce ? {} : { initial: { opacity: 0 }, animate: { opacity: 1 }, transition: { duration: 1, ease, delay: first ? 0.55 : 0.63 } })}
              className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3 md:mt-6"
            >
              {/* De link vult de hele helft (after), zodat je overal kunt klikken */}
              <Link
                href={href}
                className={`inline-flex h-12 items-center gap-2.5 rounded-xl px-6 text-sm font-medium whitespace-nowrap transition-[transform,background-color,color,border-color] duration-500 ease-(--ease-out-soft) after:absolute after:inset-0 active:scale-[0.97] ${CHOICE_BUTTON}`}
              >
                Bekijk het {option.title.toLowerCase()}
                <ArrowRight size={16} aria-hidden className="transition-transform duration-300 ease-(--ease-out-soft) motion-safe:group-hover:translate-x-1" />
              </Link>
              <p className="flex items-center gap-2 text-[0.8125rem] text-bone/80">
                <NoteIcon size={16} aria-hidden className="shrink-0" />
                {option.noteShort}
              </p>
            </motion.div>
          </div>
        )}
      </div>
    </article>
  );
}

/** Wisselen tussen de twee verblijven zonder terug te gaan naar het keuzescherm. */
function StaySwitch({ current }: { current: Stay }) {
  return (
    <nav aria-label="Wissel van verblijf" className="glass inline-flex shrink-0 self-start rounded-full p-1 md:self-end">
      {ORDER.map((s) => (
        <Link
          key={s}
          href={STAY_ROUTE[s]}
          aria-current={s === current ? "page" : undefined}
          className={`inline-flex h-9 items-center rounded-full px-4 text-[0.8125rem] font-medium whitespace-nowrap transition-colors duration-200 ${
            s === current ? "bg-bone text-forest-950" : "text-bone/85 hover:text-bone"
          }`}
        >
          {STAYS[s].title}
        </Link>
      ))}
    </nav>
  );
}

/**
 * Inhoud van het gekozen verblijf. Zelfde opbouw als de homepage: elke sectie begint met de vaste kop
 * (label, titel, intro) en licht en donkergroen wisselen elkaar af. Elk onderwerp staat op één plek:
 * 1. licht (#ruimtes): de ruimtes, per ruimte een foto met wat je er vindt. In de intro wat op slot zit;
 * 2. donkergroene kaart (#praktisch): tijden en regels in één lijst, ernaast de wellness die je erbij boekt;
 * 3. boeken (#boeken);
 * 4. fotokaart van het andere verblijf, voor wie dit verblijf niet past.
 * Zolang je door 1 en 2 scrolt staat bovenaan een smalle balk (StayBar).
 */
function StayDetail({ option }: { option: StayOption }) {
  const reduce = useReducedMotion();
  const other = STAYS[option.stay === 2 ? 4 : 2];
  const reveal = (delay = 0, amount = 0.3) =>
    reduce ? {} : { initial: { opacity: 0, y: 24 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, amount }, transition: { duration: 0.9, ease, delay } };

  // De balk staat er zolang de inhoud (ruimtes en praktisch) de bovenrand van het scherm raakt:
  // dus niet in de paginakop en niet meer zodra je bij het boeken bent.
  const content = useRef<HTMLDivElement>(null);
  const [bar, setBar] = useState(false);
  useEffect(() => {
    const el = content.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setBar(entry.isIntersecting), { rootMargin: "0px 0px -95% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const practical = [
    { icon: Clock, label: "Aankomst", value: `Vanaf ${CHECK_IN}` },
    { icon: SignOut, label: "Vertrek", value: `Voor ${CHECK_OUT}` },
    { icon: Moon, label: "Minimaal verblijf", value: `${MIN_NIGHTS} ${MIN_NIGHTS === 1 ? "nacht" : "nachten"}` },
    { icon: WifiHigh, label: "Wifi", value: "Gratis" },
    { icon: Car, label: "Parkeren", value: "Gratis" },
    { icon: Baby, label: "Kinderbedje", value: "Op verzoek" },
    { icon: Dog, label: "Hond", value: `Op verzoek, ${formatEuro(RATES.petFirstNight)} eerste nacht` },
    { icon: CigaretteSlash, label: "Roken", value: "Rookvrij" },
  ];
  const NoteIcon = option.stay === 2 ? LockSimple : UsersThree;
  // Raster vanaf lg: bij vier ruimtes twee keer twee (breed en smal, gespiegeld), bij vijf twee boven en drie onder
  const spans = option.rooms.length === 4 ? ["lg:col-span-7", "lg:col-span-5", "lg:col-span-5", "lg:col-span-7"] : ["lg:col-span-7", "lg:col-span-5", "lg:col-span-4", "lg:col-span-4", "lg:col-span-4"];

  return (
    <>
      <StayBar option={option} shown={bar} />

      <div ref={content}>
        <section id="ruimtes" aria-labelledby="ruimtes-titel" className="relative isolate overflow-hidden px-[1.875rem] hl-sy text-forest-950 md:px-12">
          <div className="hl-wrap">
            <SectionHeading align="center" id="ruimtes-titel" eyebrow={`Het ${option.title.toLowerCase()}`} title={option.roomsTitle} watermark={`Voor ${option.stay}`} />
            {/* De ene regel die dit verblijf van het andere onderscheidt, direct onder de kop */}
            <motion.p {...reveal(0.08, 0.6)} className="mx-auto mt-5 flex w-fit max-w-full items-start gap-2.5 rounded-2xl border border-forest-950/10 bg-[var(--panel)] px-4 py-3 text-sm leading-[1.55] text-forest-950/75 md:items-center md:rounded-full md:px-5">
              <NoteIcon size={17} aria-hidden className="mt-0.5 shrink-0 text-forest-700 md:mt-0" />
              {option.roomsText}
            </motion.p>

            <ul aria-label={`Ruimtes in het ${option.title.toLowerCase()}`} className="mt-10 grid grid-cols-1 gap-x-4 gap-y-12 sm:grid-cols-2 md:mt-14 lg:grid-cols-12 lg:gap-y-14">
              {option.rooms.map((room, i) => (
                <motion.li key={room.key} {...reveal(0.05 * (i % 3), 0.15)} className={spans[i]}>
                  <RoomBlock room={room} />
                </motion.li>
              ))}
            </ul>
          </div>
        </section>

        {/* Praktisch: donkergroene kaart (zelfde marge en hoeken als de groene secties op home) */}
        <section id="praktisch" aria-labelledby="praktisch-titel" className="p-2.5 md:p-2">
          <div className="rounded-[28px] bg-forest-950 px-5 hl-sy text-bone md:px-10">
            <div className="hl-wrap">
              <SectionHeading align="left" tone="dark" id="praktisch-titel" eyebrow="Praktisch" title="Goed om te weten" text="De tijden en afspraken voor je verblijf, en wat je er nog bij kunt boeken." />

              <div className="mt-10 grid grid-cols-1 gap-10 md:mt-14 lg:grid-cols-12 lg:gap-x-16">
                <motion.dl {...reveal(0, 0.15)} className="grid grid-cols-1 content-start gap-x-12 border-b border-bone/15 sm:grid-cols-2 sm:border-b-0 lg:col-span-7">
                  {practical.map(({ icon: PracticalIcon, label, value }) => (
                    <div key={label} className="flex items-center gap-3.5 border-t border-bone/15 py-4 sm:[&:nth-last-child(-n+2)]:border-b md:py-5">
                      <PracticalIcon size={20} aria-hidden className="shrink-0 text-bone/60" />
                      <div className="flex min-w-0 flex-col-reverse gap-0.5">
                        <dt className="text-[0.8125rem] text-bone/60">{label}</dt>
                        <dd className="text-sm leading-[1.45] font-medium">{value}</dd>
                      </div>
                    </div>
                  ))}
                </motion.dl>

                {/* De wellness boek je erbij: fotokaart, helemaal klikbaar, naar de wellness op home */}
                <motion.div {...reveal(0.1, 0.15)} className="lg:col-span-5">
                  <Link href={ROUTES.wellness} className="group relative isolate flex h-full min-h-[22rem] flex-col justify-end overflow-hidden rounded-[20px] bg-forest-900 p-6 md:p-7">
                    <img
                      src={WELLNESS.facts[0].image}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      style={{ objectPosition: WELLNESS.facts[0].position }}
                      className="absolute inset-0 -z-20 size-full object-cover transition-transform duration-[1600ms] ease-(--ease-out-soft) motion-safe:group-hover:scale-[1.04]"
                    />
                    <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgb(12_20_15/0.1)_0%,rgb(12_20_15/0.3)_45%,rgb(12_20_15/0.9)_100%)]" />
                    <p className="text-[0.8125rem] font-medium text-bone/80">Erbij te boeken</p>
                    <h3 className="mt-2 font-display text-[clamp(1.75rem,2.6vw,2.25rem)] leading-[1.05] font-medium">Privé wellness</h3>
                    <p className="mt-3 max-w-[38ch] text-sm leading-[1.65] text-bone/85">
                      Sauna, Turks stoombad en jacuzzi, 2,5 uur voor jullie alleen. Vanaf {formatEuro(RATES.wellnessBase)}, aan te vinken bij het boeken.
                    </p>
                    <span className="mt-5 inline-flex items-center gap-2 text-sm font-medium">
                      Bekijk de wellness
                      <ArrowRight size={16} aria-hidden className="transition-transform duration-300 ease-(--ease-out-soft) motion-safe:group-hover:translate-x-1" />
                    </span>
                  </Link>
                </motion.div>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Na de donkere kaart krijgt het boeken eigen lucht boven de kop */}
      <div className="pt-[var(--hl-section-y)]">
        <BookingSection />
      </div>

      {/* Past dit verblijf niet, dan hier door naar het andere: fotokaart in de stijl van het keuzescherm */}
      <section className="px-[1.875rem] hl-sb text-bone md:px-12">
        <motion.div {...reveal(0, 0.25)} className="hl-wrap">
          <Link
            href={STAY_ROUTE[other.stay]}
            className="group relative isolate flex min-h-[24rem] flex-col justify-end overflow-hidden rounded-[28px] bg-forest-900 p-7 md:min-h-[28rem] md:p-12"
          >
            <img
              src={other.image}
              alt=""
              loading="lazy"
              decoding="async"
              className="absolute inset-0 -z-20 size-full object-cover transition-transform duration-[1600ms] ease-(--ease-out-soft) motion-safe:group-hover:scale-[1.04]"
            />
            <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgb(12_20_15/0.25)_0%,rgb(12_20_15/0.35)_40%,rgb(12_20_15/0.9)_100%)]" />
            <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between md:gap-10">
              <div>
                <p className="text-[0.8125rem] font-medium text-bone/80">{option.stay === 2 ? "Met 3 of 4 personen?" : "Met z'n tweeën en geen tweede slaapkamer nodig?"}</p>
                <p className="mt-2 font-display text-[clamp(2.5rem,5.6vw,5rem)] leading-[0.98] font-medium tracking-[-0.035em]">{other.title}</p>
                <p className="mt-4 max-w-[46ch] text-sm leading-[1.65] text-bone/85">{other.lead}</p>
              </div>
              <span className={`inline-flex h-12 shrink-0 items-center gap-2.5 self-start rounded-xl px-6 text-sm font-medium whitespace-nowrap transition-[background-color,color,border-color] duration-500 ease-(--ease-out-soft) md:self-auto ${CHOICE_BUTTON}`}>
                Bekijk het {other.title.toLowerCase()}
                <ArrowRight size={16} aria-hidden className="transition-transform duration-300 ease-(--ease-out-soft) motion-safe:group-hover:translate-x-1" />
              </span>
            </div>
          </Link>
        </motion.div>
      </section>
    </>
  );
}

/** Eén ruimte: foto, naam en in drie regels wat je er vindt (zelfde regels met lijntjes als bij de voorzieningen op home). */
function RoomBlock({ room }: { room: StayRoom }) {
  return (
    <figure>
      <div className="aspect-[4/3] overflow-hidden rounded-[20px] bg-forest-900 lg:aspect-auto lg:h-[clamp(17rem,27vw,26rem)]">
        <img src={room.image} alt={room.alt} loading="lazy" decoding="async" className="size-full object-cover" />
      </div>
      <figcaption className="mt-5">
        <h3 className="font-display text-[clamp(1.5rem,2.2vw,1.875rem)] leading-tight font-medium">{room.title}</h3>
        <ul className="mt-3 border-b border-forest-950/10">
          {room.items.map((item) => (
            <li key={item} className="border-t border-forest-950/10 py-2.5 text-sm leading-[1.5] text-forest-950/75">
              {item}
            </li>
          ))}
        </ul>
      </figcaption>
    </figure>
  );
}

/**
 * Smalle balk bovenaan zolang je door de inhoud van het verblijf scrolt: naam, vanaf-prijs, de twee ankers en
 * de boekknop. Zo kun je vanaf elke plek in één klik naar de ruimtes, de voorzieningen of het boeken.
 */
function StayBar({ option, shown }: { option: StayOption; shown: boolean }) {
  const { step, goToBooking } = useBooking();
  return (
    <div
      inert={!shown}
      className={`fixed inset-x-0 top-0 z-40 border-b border-forest-950/10 bg-[var(--surface)] px-[1.875rem] text-forest-950 transition-transform duration-500 ease-(--ease-out-soft) motion-reduce:transition-none md:px-12 ${
        shown ? "" : "-translate-y-full"
      }`}
    >
      <div className="hl-wrap flex h-14 items-center gap-6 md:h-16 md:gap-8">
        <p className="flex min-w-0 items-baseline gap-3">
          <span className="font-display text-xl leading-none font-medium whitespace-nowrap">{option.title}</span>
          <span className="hidden text-[0.8125rem] whitespace-nowrap text-forest-950/60 sm:inline">vanaf {formatEuro(fromRate(option.stay))} per nacht</span>
        </p>
        <nav aria-label="Op deze pagina" className="ml-auto hidden items-center gap-7 text-[0.8125rem] font-medium md:flex">
          <Link href="#ruimtes" className="text-forest-950/70 transition-colors duration-200 hover:text-forest-950">
            Ruimtes
          </Link>
          <Link href="#praktisch" className="text-forest-950/70 transition-colors duration-200 hover:text-forest-950">
            Praktisch
          </Link>
        </nav>
        <button
          type="button"
          onClick={() => goToBooking(step)}
          className="ml-auto inline-flex h-10 cursor-pointer items-center rounded-xl bg-forest-950 px-5 text-sm font-medium whitespace-nowrap text-bone transition-[transform,background-color] duration-200 ease-(--ease-out-soft) hover:bg-forest-900 active:scale-[0.97] md:ml-0"
        >
          Boeken
        </button>
      </div>
    </div>
  );
}
