import { useEffect, useId, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { HourglassMedium, LockSimple, Tag, type Icon } from "@phosphor-icons/react";
import { WELLNESS } from "../../lib/house";
import { WellnessBooking } from "./WellnessBooking";
import { InkButton } from "../InkButton";
import { formatEuro, RATES } from "../../lib/pricing";

const ease = [0.16, 1, 0.3, 1] as const;

// Blok van 2,5 uur en de vanaf-prijs komen uit wellness.ts en pricing.ts (voorbeelddata, TODO klantdata)
const FACTS: { icon: Icon; value: string; label: string }[] = [
  { icon: HourglassMedium, value: "2,5 uur", label: "per keer" },
  { icon: LockSimple, value: "Privé", label: "zonder andere gasten" },
  { icon: Tag, value: `Vanaf ${formatEuro(RATES.wellnessBase)}`, label: "voor twee personen" },
];

/**
 * Wellness De Zandloper: donkergroene kaart waarin je alles ziet terwijl je scrolt, zonder iets aan te wijzen.
 * Vanaf lg één compositie van drie kolommen: linksboven de kop met de knop (twee kolommen breed), daaronder
 * twee liggende foto's (Turks stoombad, jacuzzi), rechts één staande foto over de volle hoogte (sauna). Onder
 * elke foto de naam en één regel, als voet de kerncijfers. De stift kleurt elke foto in zodra die in beeld komt
 * (`PaintedPhoto`); verder beweegt er niets en er valt niets te kiezen. Op mobiel staat alles onder elkaar.
 */
export function OwnersSection() {
  const reduce = useReducedMotion();
  const [sauna, steam, jacuzzi] = WELLNESS.facts;
  const [booking, setBooking] = useState(false);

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
    <section id="wellness" aria-labelledby="wellness-titel" className="scroll-mt-0 p-2.5 md:p-2">
      <div className="card-depth relative isolate overflow-hidden rounded-[28px] px-5 py-14 text-bone md:px-10 md:py-20">
        <div className="hl-wrap">
          <div className="grid gap-x-4 gap-y-10 lg:grid-cols-3 lg:gap-x-5 lg:gap-y-14">
            <motion.div {...fadeUp()} className="lg:col-span-2 lg:pr-12">
              <p className="text-[0.8125rem] font-medium text-pen">Wellness De Zandloper</p>
              <h2
                id="wellness-titel"
                className="mt-3 max-w-[14ch] font-display text-[clamp(2.5rem,5vw,4.25rem)] leading-[1.04] font-medium tracking-[-0.035em] text-balance"
              >
                {WELLNESS.title}
              </h2>
              <p className="mt-5 max-w-[46ch] text-sm leading-[1.65] text-bone/75">
                Na een wandeling of fietstocht, of omdat je zin hebt in rust. Te boeken bij je verblijf of los.
              </p>
              <div className="mt-7">
                <InkButton onClick={() => setBooking(true)}>Wellness boeken</InkButton>
              </div>
            </motion.div>

            {/* Staand, over beide rijen: de foto vult de hoogte van kop en liggende foto's samen */}
            <Part
              title={sauna.value}
              text={sauna.label}
              image={WELLNESS.tall.image}
              alt={WELLNESS.tall.alt}
              className="lg:col-start-3 lg:row-span-2 lg:row-start-1"
              photoClassName="aspect-[4/5] lg:aspect-auto lg:min-h-0 lg:flex-1"
            />
            <Part title={steam.value} text={steam.label} image={steam.image} alt={steam.alt} delay={0.15} photoClassName="aspect-[4/3]" />
            <Part title={jacuzzi.value} text={jacuzzi.label} image={jacuzzi.image} alt={jacuzzi.alt} delay={0.3} photoClassName="aspect-[4/3]" />
          </div>

          <motion.dl
            {...fadeUp(0.1)}
            className="mt-10 flex flex-wrap gap-x-5 gap-y-2.5 border-t border-bone/15 pt-5 text-[0.8125rem] md:gap-x-8 lg:mt-8"
          >
            {FACTS.map((f) => (
              <div key={f.value} className="flex items-center gap-2">
                <f.icon size={18} aria-hidden className="text-pen" />
                <dt className="sr-only">{f.label}</dt>
                <dd>
                  <span className="font-medium">{f.value}</span> <span className="text-bone/75">{f.label}</span>
                </dd>
              </div>
            ))}
          </motion.dl>
        </div>
      </div>

      {booking && <WellnessDialog onClose={() => setBooking(false)} />}
    </section>
  );
}

/** Eén onderdeel van de wellness: foto met daaronder de naam en één regel. */
function Part({
  title,
  text,
  image,
  alt,
  delay = 0,
  className = "",
  photoClassName,
}: {
  title: string;
  text: string;
  image: string;
  alt: string;
  delay?: number;
  className?: string;
  photoClassName: string;
}) {
  return (
    <figure className={`flex flex-col ${className}`}>
      <PaintedPhoto src={image} alt={alt} delay={delay} className={photoClassName} />
      <figcaption className="mt-4">
        <span className="block font-display text-2xl leading-tight xl:text-[1.75rem]">{title}</span>
        <span className="mt-1.5 block text-sm leading-[1.5] text-bone/70">{text}</span>
      </figcaption>
    </figure>
  );
}

// Stiftstrepen over het hele vlak (0-1 in beide richtingen, schaalt mee met de foto): zigzag van links naar
// rechts, breed genoeg om aan het eind alles te bedekken.
const STROKES =
  "M-0.08 0.7 L0.06 -0.1 L0.02 1.1 L0.22 -0.1 L0.16 1.1 L0.38 -0.1 L0.32 1.1 L0.54 -0.1 L0.48 1.1 L0.7 -0.1 L0.64 1.1 L0.86 -0.1 L0.8 1.1 L1.02 -0.1 L0.96 1.1 L1.12 0.2";

/**
 * Foto die de stift inkleurt zodra hij in beeld komt en geladen is (SVG-masker, `.paint-reveal` in index.css).
 * Eén keer, daarna staat hij er. De onzichtbare <img> haalt de foto op tijd op (lazy) en is bij reduced motion
 * de foto zelf.
 */
function PaintedPhoto({ src, alt, delay = 0, className = "" }: { src: string; alt: string; delay?: number; className?: string }) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.3 });
  const [loaded, setLoaded] = useState(false);
  const maskId = `verf-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;

  return (
    <div ref={ref} role="img" aria-label={alt} className={`relative isolate overflow-hidden rounded-[20px] bg-forest-900 ${className}`}>
      <img
        ref={(el) => {
          // Uit de cache is de foto er al voordat onLoad kan afgaan
          if (el?.complete && el.naturalWidth > 0) setLoaded(true);
        }}
        src={src}
        alt=""
        loading="lazy"
        decoding="async"
        onLoad={() => setLoaded(true)}
        className={`absolute inset-0 size-full object-cover ${reduce ? "" : "opacity-0"}`}
      />
      {!reduce && inView && loaded && (
        <svg aria-hidden className="paint-reveal absolute inset-0 size-full">
          <defs>
            <mask id={maskId} maskUnits="objectBoundingBox" maskContentUnits="objectBoundingBox" x="0" y="0" width="1" height="1">
              <path d={STROKES} pathLength={1} style={{ animationDelay: `${delay}s` }} />
            </mask>
          </defs>
          <image href={src} width="100%" height="100%" preserveAspectRatio="xMidYMid slice" mask={`url(#${maskId})`} />
        </svg>
      )}
    </div>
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
