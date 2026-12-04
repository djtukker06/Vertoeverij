import { motion, useReducedMotion } from "motion/react";
import { MapPin } from "@phosphor-icons/react";
import { useMediaQuery } from "../../lib/useMediaQuery";
import { ACTIVITIES, type Activity } from "../../lib/surroundings";
import { ADDRESS } from "../../lib/site";

const ease = [0.16, 1, 0.3, 1] as const;

/**
 * Wat er in de buurt is: donkergroene kaart, alles zichtbaar terwijl je scrolt. Kop links, rechts ernaast de
 * intro en vanaf waar de afstanden gemeten zijn. Daaronder alle plekken in één raster: bovenaan twee grote
 * foto's, daaronder drie kleinere, telkens met afstand, naam, één alinea en de naamsvermelding van de foto
 * onder het beeld. Op de telefoon is de eerste plek groot en zijn de andere compacte regels met een kleine
 * foto, zodat de sectie kort blijft.
 */
export function NearbySection() {
  // Mobiel: alleen de kop animeert, de inhoud staat direct stil zodat scrollen rustig oogt
  const mobile = useMediaQuery("(max-width: 767.98px)");
  const still = Boolean(useReducedMotion());
  const reduce = still || mobile;
  const [first, second, ...rest] = ACTIVITIES;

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
    <section id="omgeving" aria-labelledby="buurt-titel" className="scroll-mt-0 p-2.5 md:p-2">
      <div className="card-depth relative isolate overflow-hidden rounded-[28px] px-5 py-14 text-bone md:px-10 md:py-20">
        <div className="hl-wrap">
          <motion.div {...fadeUp(0, still)} className="grid gap-6 lg:grid-cols-[1fr_auto] lg:items-end lg:gap-16">
            <div>
              <p className="text-[0.8125rem] font-medium text-pen">Omgeving</p>
              <h2
                id="buurt-titel"
                className="mt-3 max-w-[13ch] font-display text-[clamp(2.5rem,5vw,4.25rem)] leading-[1.04] font-medium tracking-[-0.035em] text-balance"
              >
                Natuur, dorpen en omgeving
              </h2>
            </div>
            <div className="lg:max-w-[40ch] lg:pb-2">
              <p className="max-w-[46ch] text-sm leading-[1.65] text-bone/75">
                Wandelen langs de Vecht, een terras in Ommen of een dag naar Ootmarsum. En koffie met taart op 1,7 kilometer.
              </p>
              <p className="mt-4 flex items-center gap-2 text-[0.8125rem] text-bone/75">
                <MapPin size={16} aria-hidden className="shrink-0 text-pen" />
                Afstanden hemelsbreed vanaf {ADDRESS.street}
              </p>
            </div>
          </motion.div>

          <ul className="mt-10 grid gap-x-5 gap-y-7 sm:grid-cols-2 sm:gap-y-10 lg:mt-14 lg:grid-cols-12 lg:gap-y-12">
            <Place
              place={first}
              featured
              motionProps={fadeUp(0.05)}
              className="sm:col-span-2 lg:col-span-7"
              photoClassName="aspect-[4/3] sm:aspect-[16/9] lg:aspect-auto lg:h-[clamp(16rem,26vw,22.5rem)]"
            />
            <Place
              place={second}
              motionProps={fadeUp(0.12)}
              className="lg:col-span-5"
              photoClassName="lg:aspect-auto lg:h-[clamp(16rem,26vw,22.5rem)]"
            />
            {rest.map((place, i) => (
              <Place
                key={place.title}
                place={place}
                motionProps={fadeUp(0.05 + i * 0.07)}
                className="lg:col-span-4"
                photoClassName="lg:aspect-auto lg:h-[clamp(11.5rem,17vw,14.5rem)]"
              />
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/**
 * Eén plek: foto met daaronder afstand, naam, tekst en de naamsvermelding. Op de telefoon staat de foto van
 * een gewone plek klein links van de tekst (featured = altijd groot).
 */
function Place({
  place,
  featured = false,
  className = "",
  photoClassName = "",
  motionProps,
}: {
  place: Activity;
  featured?: boolean;
  className?: string;
  photoClassName?: string;
  motionProps: object;
}) {
  return (
    <motion.li
      {...motionProps}
      className={`${featured ? "" : "grid grid-cols-[6.5rem_minmax(0,1fr)] items-start gap-x-4 sm:block"} ${className}`}
    >
      <img
        src={place.image}
        alt={place.alt}
        loading="lazy"
        decoding="async"
        className={`w-full bg-forest-900 object-cover ${
          featured ? "rounded-[20px]" : "aspect-square rounded-2xl sm:aspect-[4/3] sm:rounded-[20px]"
        } ${photoClassName}`}
      />
      <div className={featured ? "mt-4" : "sm:mt-4"}>
        <p className="flex items-center gap-1.5 text-[0.8125rem] font-medium text-pen">
          <MapPin size={14} aria-hidden />
          {place.distance}
        </p>
        <h3 className={`mt-1.5 font-display leading-tight sm:text-2xl xl:text-[1.75rem] ${featured ? "text-2xl" : "text-xl"}`}>{place.title}</h3>
        <p className="mt-2 max-w-[52ch] text-sm leading-[1.55] text-bone/70">{place.text}</p>
        {/* Naamsvermelding van de fotograaf (verplicht bij de licentie van Wikimedia Commons) */}
        {place.credit && (
          <a
            href={place.credit.url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2.5 inline-block text-[0.6875rem] text-bone/55 underline decoration-bone/25 underline-offset-2 transition-colors hover:text-bone/85 focus-visible:outline-bone"
          >
            Foto: {place.credit.author}, {place.credit.license}
            <span className="sr-only"> (opent Wikimedia Commons in een nieuw tabblad)</span>
          </a>
        )}
      </div>
    </motion.li>
  );
}
