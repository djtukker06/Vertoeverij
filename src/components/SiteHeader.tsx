import { useEffect, useRef, useState, type MouseEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { List, X } from "@phosphor-icons/react";
import { Logo } from "./Logo";
import { Link, ROUTES, useRouter } from "../lib/router";
import { BOOKING_SECTION_ID, useBooking } from "../lib/booking";

// Menu: Accommodatie | Wellness | Omgeving | Contact (Home zit in het logo; Boeken via de knop "Boek je verblijf")
export const NAV = [
  { label: "Accommodatie", href: ROUTES.accommodation },
  { label: "Wellness", href: ROUTES.wellness },
  { label: "Omgeving", href: ROUTES.surroundings },
  { label: "Contact", href: ROUTES.contact },
];

const ease = [0.16, 1, 0.3, 1] as const;

/** Accommodatie is ook actief op de pagina's van het huis voor 2 en 4. */
const isCurrent = (href: string, path: string) => href === path || (href === ROUTES.accommodation && path.startsWith(`${ROUTES.accommodation}/`));

/**
 * "Boek je verblijf": staat de boekingssectie op deze pagina (huis voor 2 of 4), dan daarheen scrollen;
 * anders gaat de link naar /accommodatie, waar je eerst het verblijf kiest.
 */
function useBookClick() {
  const { step, goToBooking } = useBooking();
  return (e: MouseEvent<HTMLAnchorElement>) => {
    if (!document.getElementById(BOOKING_SECTION_ID)) return;
    e.preventDefault();
    goToBooking(step);
  };
}

// Navigatie bovenin elke pagina: logo, links, boekknop, mobiel menu. Standaard voor op een foto of donkergroen
// (lichte tekst); tone="light" is voor een lichte achtergrond, zoals de accommodatiepagina (donkergroene tekst).
export function SiteHeader({ tone = "dark" }: { tone?: "dark" | "light" }) {
  const { path } = useRouter();
  const onBook = useBookClick();
  const light = tone === "light";

  return (
    <div className={`flex items-center justify-between gap-6 ${light ? "text-forest-950" : ""}`}>
      <Logo />
      <div className="flex items-center gap-3 lg:gap-8">
        <nav aria-label="Hoofdmenu" className="hidden lg:block">
          <ul className="flex items-center gap-7">
            {NAV.map((item) => {
              const current = isCurrent(item.href, path);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={current ? "page" : undefined}
                    className={`relative py-2 text-sm transition-colors duration-200 after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:transition-transform after:duration-300 hover:after:scale-x-100 ${
                      light ? "after:bg-forest-950 hover:text-forest-950" : "after:bg-bone hover:text-bone"
                    } ${
                      current
                        ? `after:scale-x-100 ${light ? "text-forest-950" : "text-bone"}`
                        : `after:scale-x-0 ${light ? "text-forest-950/65" : "text-bone/75"}`
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <Link
          href={ROUTES.availability}
          onClick={onBook}
          className={`hidden h-10 items-center rounded-full px-5 text-sm font-medium whitespace-nowrap transition-[transform,background-color] duration-200 active:scale-[0.97] sm:inline-flex ${
            light ? "bg-forest-950 text-bone hover:bg-forest-900" : "bg-bone text-forest-950 hover:bg-white"
          }`}
        >
          Boek je verblijf
        </Link>
        <MobileMenu light={light} />
      </div>
    </div>
  );
}

function MobileMenu({ light }: { light: boolean }) {
  const reduce = useReducedMotion();
  const { path } = useRouter();
  const [open, setOpen] = useState(false);
  const onBook = useBookClick();
  const toggle = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  // Sluiten bij paginawissel
  useEffect(() => setOpen(false), [path]);

  useEffect(() => {
    if (!open) return;
    panel.current?.querySelector<HTMLElement>("a")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
      }
    };
    const onDown = (e: PointerEvent) => {
      if (!panel.current?.contains(e.target as Node) && !toggle.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  return (
    <div className="lg:hidden">
      <button
        ref={toggle}
        type="button"
        aria-expanded={open}
        aria-controls="mobiel-menu"
        onClick={() => setOpen((o) => !o)}
        className={`inline-flex h-10 cursor-pointer items-center gap-2 rounded-full px-4 text-sm font-medium ${
          light ? "border border-forest-950/15 bg-[var(--panel)] text-forest-950" : "glass text-bone"
        }`}
      >
        {open ? <X size={18} aria-hidden /> : <List size={18} aria-hidden />}
        Menu
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            ref={panel}
            id="mobiel-menu"
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0, transition: { duration: 0.25, ease } }}
            exit={{ opacity: 0, y: reduce ? 0 : -6, transition: { duration: 0.15 } }}
            className={`absolute inset-x-2.5 top-[4.75rem] z-40 rounded-[20px] p-3 text-forest-950 ${
              light ? "border border-forest-950/10 bg-[var(--panel)] shadow-[0_24px_60px_rgb(16_28_20/0.18)]" : "bg-bone shadow-[0_24px_60px_rgb(8_14_10/0.35)]"
            }`}
          >
            <nav aria-label="Menu">
              <ul className="flex flex-col">
                {[{ label: "Home", href: ROUTES.home }, ...NAV].map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={isCurrent(item.href, path) ? "page" : undefined}
                      onClick={() => setOpen(false)}
                      className="flex min-h-12 items-center rounded-xl px-4 font-display text-lg font-medium tracking-[-0.03em] transition-colors hover:bg-forest-950/[0.06] aria-[current=page]:bg-forest-950/[0.06]"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            <Link
              href={ROUTES.availability}
              onClick={(e) => {
                setOpen(false);
                onBook(e);
              }}
              className="mt-2 flex h-12 items-center justify-center rounded-xl bg-forest-950 text-sm font-medium text-bone"
            >
              Boek je verblijf
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
