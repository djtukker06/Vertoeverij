import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowRight } from "@phosphor-icons/react";
import { useMediaQuery } from "../../lib/useMediaQuery";
import type { Room } from "../../lib/house";

const ease = [0.16, 1, 0.3, 1] as const;

// Fotorij met ruimtes. Vanaf lg één strook (RoomsStrip): alle ruimtes naast elkaar, de gekozen ruimte staat open.
// Onder lg een schuifrij (transform, geen scroll): pijlen, streepjes en vegen per kaart. Geen eigen scrollvak, dus geen witte iOS-vervaging en niet verticaal te slepen; touch-pan-y laat de
// pagina gewoon scrollen. Staat binnen een sectie met de standaard zijmarge (px-[1.875rem] md:px-12).
export function RoomsRow({ rooms, label = "Ruimtes in het appartement" }: { rooms: Room[]; label?: string }) {
  const reduce = useReducedMotion();
  const calm = useMediaQuery("(max-width: 767.98px)"); // mobiel: alleen de kop animeert, de fotorij staat stil
  const carousel = useMediaQuery("(max-width: 1023.98px)"); // onder lg een schuifrij, daarboven een raster
  const viewport = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState(0);
  const activeRef = useRef(0);

  /** Verschuiving (px) waarbij kaart i links uitlijnt; nooit verder dan het einde van de rij. */
  const offsetFor = useCallback((i: number) => {
    const el = track.current;
    const vp = viewport.current;
    const item = el?.children[i] as HTMLElement | undefined;
    if (!el || !vp || !item) return 0;
    const max = Math.max(0, el.scrollWidth - vp.clientWidth);
    return -Math.min(item.offsetLeft - parseFloat(getComputedStyle(el).paddingLeft), max);
  }, []);

  /** Zet de rij op een positie; animate = uitglijden (bij loslaten en knoppen), anders direct (vinger volgen). */
  const setX = useCallback(
    (x: number, animate: boolean) => {
      const el = track.current;
      if (!el) return;
      el.style.transition = animate && !reduce ? "transform 520ms cubic-bezier(0.16, 1, 0.3, 1)" : "none";
      el.style.transform = `translate3d(${x}px, 0, 0)`;
    },
    [reduce],
  );

  const goTo = useCallback(
    (index: number) => {
      const i = Math.max(0, Math.min(rooms.length - 1, index));
      activeRef.current = i;
      setActive(i);
      setX(offsetFor(i), true);
    },
    [offsetFor, setX],
  );

  // Raster vanaf lg: geen verschuiving. Bij draaien of vergroten van het scherm de positie opnieuw uitrekenen.
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    if (!carousel) {
      el.style.transform = "";
      el.style.transition = "";
      return;
    }
    const sync = () => setX(offsetFor(activeRef.current), false);
    sync();
    const ro = new ResizeObserver(sync);
    ro.observe(el);
    return () => ro.disconnect();
  }, [carousel, offsetFor, setX]);

  /*
   * Veegbewegingen (alleen touch). De rij volgt je vinger 1-op-1 via transform (geen scroll, dus geen witte
   * iOS-vervaging en niet verticaal te slepen) en glijdt bij loslaten naar de volgende of vorige kaart.
   * Telt als veeg: 40 px of meer, of een snelle korte flick. Voorbij de eerste/laatste kaart rekt hij licht mee.
   * Verticale bewegingen laten de pagina scrollen (touch-pan-y).
   */
  const drag = useRef<{ x: number; y: number; base: number; axis: "x" | "y" | null; t: number; lastX: number; lastT: number; v: number } | null>(null);
  const frame = useRef(0);

  function onTouchStart(e: React.TouchEvent) {
    if (!carousel || e.touches.length > 1) return;
    const t = e.touches[0];
    const now = performance.now();
    drag.current = { x: t.clientX, y: t.clientY, base: offsetFor(activeRef.current), axis: null, t: now, lastX: t.clientX, lastT: now, v: 0 };
  }

  function onTouchMove(e: React.TouchEvent) {
    const d = drag.current;
    if (!d) return;
    const t = e.touches[0];
    const dx = t.clientX - d.x;
    const dy = t.clientY - d.y;
    if (!d.axis && Math.hypot(dx, dy) > 6) d.axis = Math.abs(dx) > Math.abs(dy) * 1.1 ? "x" : "y";
    if (d.axis !== "x") return;
    // Snelheid (px/ms), licht gedempt, voor een flick
    const now = performance.now();
    const dt = Math.max(1, now - d.lastT);
    d.v = 0.7 * ((t.clientX - d.lastX) / dt) + 0.3 * d.v;
    d.lastX = t.clientX;
    d.lastT = now;
    // Rek aan de randen: voorbij de eerste of laatste kaart beweegt de rij maar een derde mee
    const min = offsetFor(rooms.length - 1);
    let x = d.base + dx;
    if (x > 0) x = x * 0.35;
    else if (x < min) x = min + (x - min) * 0.35;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => setX(x, false));
  }

  function onTouchEnd(e: React.TouchEvent) {
    const d = drag.current;
    drag.current = null;
    cancelAnimationFrame(frame.current);
    if (!d || d.axis !== "x") return;
    const dx = e.changedTouches[0].clientX - d.x;
    const start = activeRef.current;
    // Flick: snel bewogen (snelheid bij loslaten) of een korte veeg binnen 250 ms, minimaal 15 px
    const quick = performance.now() - d.t < 250;
    const flick = (Math.abs(d.v) > 0.3 || quick) && Math.abs(dx) > 15;
    const dir = dx < -40 || (flick && dx < 0) ? 1 : dx > 40 || (flick && dx > 0) ? -1 : 0;
    goTo(start + dir);
  }

  const fadeUp = (delay = 0) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 28 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, amount: 0.2 },
          transition: { duration: 0.9, ease, delay },
        };

  // Vijf ruimtes: drie naast elkaar, twee breder eronder. Vier ruimtes: twee rijen die verspringen (7/5 en 5/7),
  // met een vaste hoogte per rij in plaats van een verhouding.
  const offset = rooms.length === 4;
  const isWide = (i: number) => !offset && i >= 3;
  const span = (i: number) => (offset ? (i === 0 || i === 3 ? "lg:col-span-7" : "lg:col-span-5") : isWide(i) ? "lg:col-span-6" : "lg:col-span-4");

  if (!carousel) return <RoomsStrip rooms={rooms} label={label} />;

  return (
    <>
      {/* Mobiel: één rij die je met pijlen, streepjes of een horizontale veeg bedient. Vanaf lg een strook. */}
      <div
        ref={viewport}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
        onTouchCancel={onTouchEnd}
        className="-mx-[1.875rem] mt-8 overflow-hidden touch-pan-y md:-mx-12 md:mt-12 xl:mt-14 lg:mx-0 lg:overflow-visible"
      >
      <ul
        ref={track}
        aria-label={label}
        className="flex gap-3 px-[1.875rem] pb-1 will-change-transform md:px-12 lg:grid lg:grid-cols-12 lg:gap-x-4 lg:gap-y-10 lg:px-0 lg:pb-0 lg:will-change-auto"
      >
        {rooms.map((room, i) => (
          <motion.li
            key={room.key}
            {...(calm ? {} : fadeUp(0.05 + i * 0.05))}
            aria-current={i === active ? "true" : undefined}
            className={`w-[80%] shrink-0 sm:w-[45%] lg:w-auto ${span(i)}`}
          >
            <RoomCard room={room} wide={isWide(i)} fixed={offset} />
          </motion.li>
        ))}
      </ul>
      </div>

      <div className="mt-6 flex items-center justify-center gap-4 lg:hidden">
        <NavButton label="Vorige ruimte" disabled={active === 0} onClick={() => goTo(active - 1)}>
          <ArrowLeft size={18} aria-hidden />
        </NavButton>
        <div className="flex gap-1.5">
          {rooms.map((room, i) => (
            <button
              key={room.key}
              type="button"
              aria-label={`Ga naar ${room.title.toLowerCase()}`}
              aria-current={i === active ? "true" : undefined}
              onClick={() => goTo(i)}
              className="group grid h-11 cursor-pointer place-items-center"
            >
              <span
                className={`block h-0.5 rounded-full transition-[width,background-color] duration-500 ease-(--ease-out-soft) ${
                  i === active ? "w-8 bg-forest-950" : "w-4 bg-forest-950/20 group-hover:bg-forest-950/40"
                }`}
              />
            </button>
          ))}
        </div>
        <NavButton label="Volgende ruimte" disabled={active === rooms.length - 1} onClick={() => goTo(active + 1)}>
          <ArrowRight size={18} aria-hidden />
        </NavButton>
      </div>
    </>
  );
}

// De open ruimte is zoveel keer zo breed als een dichte
const OPEN = 3.4;

/**
 * Strook vanaf lg: alle ruimtes naast elkaar in één blok. De ruimte waar je muis of focus op staat schuift open
 * en toont haar tekst; onder de naam zet de pen een streepje. De foto zelf schaalt niet mee (vaste breedte,
 * gecentreerd), het vlak geeft alleen meer of minder van de foto vrij.
 */
function RoomsStrip({ rooms, label }: { rooms: Room[]; label: string }) {
  const reduce = useReducedMotion();
  const [active, setActive] = useState(0);
  // Breedte van de open ruimte als deel van de strook (container query), met een beetje marge
  const photoWidth = `${(OPEN / (OPEN + rooms.length - 1)) * 100 + 1}cqw`;

  return (
    <motion.ul
      aria-label={label}
      {...(reduce
        ? {}
        : {
            initial: { opacity: 0, y: 28 },
            whileInView: { opacity: 1, y: 0 },
            viewport: { once: true, amount: 0.2 },
            transition: { duration: 0.9, ease, delay: 0.1 },
          })}
      className="mt-12 flex h-[clamp(24rem,36vw,31rem)] gap-3 [container-type:inline-size] xl:mt-14"
    >
      {rooms.map((room, i) => {
        const on = i === active;
        return (
          <li
            key={room.key}
            style={{ flexGrow: on ? OPEN : 1 }}
            className={`relative min-w-0 basis-0 overflow-hidden rounded-[20px] bg-forest-900 ${
              reduce ? "" : "transition-[flex-grow] duration-700 ease-(--ease-out-soft)"
            }`}
          >
            <button
              type="button"
              aria-pressed={on}
              onPointerEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              onClick={() => setActive(i)}
              className="absolute inset-0 block size-full cursor-pointer text-left text-bone focus-visible:outline-offset-[-4px] focus-visible:outline-bone"
            >
              <img
                src={room.image}
                alt={room.alt}
                loading="lazy"
                decoding="async"
                style={{ width: photoWidth }}
                className="absolute top-0 left-1/2 h-full max-w-none -translate-x-1/2 object-cover"
              />
              {/* Dichte ruimtes zijn iets gedimd; onderin altijd een verloop voor de naam */}
              <span
                aria-hidden
                className={`absolute inset-0 bg-forest-950/35 transition-opacity duration-500 ${on ? "opacity-0" : "opacity-100"}`}
              />
              <span aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,rgb(12_20_15/0)_45%,rgb(12_20_15/0.78)_100%)]" />
              <span className="absolute inset-x-0 bottom-0 block p-4 xl:p-5">
                {/* Klein genoeg om ook in een dichte ruimte op 1024 px te passen ("Slaapkamer") */}
                <span className="relative inline-block font-display text-lg leading-tight whitespace-nowrap xl:text-[1.375rem]">
                  {room.title}
                  <svg
                    aria-hidden
                    viewBox="0 0 100 8"
                    preserveAspectRatio="none"
                    className="pen-mark pointer-events-none absolute -inset-x-1 top-full mt-0.5 h-2 w-[calc(100%+0.5rem)] overflow-visible"
                  >
                    <path d="M1 4.5 C 20 1.5 38 7 56 3.5 S 86 2 99 4.6" pathLength={1} />
                  </svg>
                </span>
                <span
                  className={`mt-3 block w-[19rem] text-[0.8125rem] leading-[1.55] text-bone/85 transition-opacity ${
                    on ? "opacity-100 delay-200 duration-500" : "opacity-0 duration-150"
                  }`}
                >
                  {room.text}
                </span>
              </span>
            </button>
          </li>
        );
      })}
    </motion.ul>
  );
}

// Onderste rij (wide) is breder: lagere verhouding zodat beide rijen even hoge foto's hebben.
function RoomCard({ room, wide = false, fixed = false }: { room: Room; wide?: boolean; fixed?: boolean }) {
  return (
    <figure>
      <div
        className={`aspect-[4/3] overflow-hidden rounded-2xl bg-forest-900 ${wide ? "lg:aspect-[2/1]" : ""} ${
          fixed ? "lg:aspect-auto lg:h-[clamp(17rem,27vw,26rem)]" : ""
        }`}
      >
        <img src={room.image} alt={room.alt} loading="lazy" decoding="async" className="size-full object-cover" />
      </div>
      <figcaption className="mt-3 text-forest-950">
        <span className="block font-display text-base leading-tight lg:text-lg">{room.title}</span>
        <span className="mt-1 block text-[0.8125rem] leading-[1.55] text-forest-950/60">{room.text}</span>
      </figcaption>
    </figure>
  );
}

function NavButton({ label, disabled, onClick, children }: { label: string; disabled: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full bg-forest-950 text-bone transition-[transform,opacity,background-color] duration-200 hover:bg-forest-900 active:scale-95 disabled:cursor-not-allowed disabled:opacity-25 disabled:active:scale-100"
    >
      {children}
    </button>
  );
}
