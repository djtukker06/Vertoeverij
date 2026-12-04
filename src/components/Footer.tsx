import type { ReactNode } from "react";
import { BRAND_NAME, Logo } from "./Logo";
import { CHECK_IN, CHECK_OUT, MIN_NIGHTS } from "../lib/availability";
import { ADDRESS, EMAIL, PHONE, TAGLINE } from "../lib/site";
import { Link, ROUTES } from "../lib/router";

const MAPS_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${ADDRESS.street}, ${ADDRESS.postal} ${ADDRESS.city}`)}`;

// Zelfde links als het menu bovenin, zonder Contact (daar sta je al). De pagina's voorwaarden en privacy bestaan
// nog niet en tonen tot die tijd "Pagina volgt" (NotFoundPage). TODO: die pagina's maken.
const NAV = [
  { label: "Accommodatie", href: ROUTES.accommodation },
  { label: "Wellness", href: ROUTES.wellness },
  { label: "Omgeving", href: ROUTES.surroundings },
  { label: "Beschikbaarheid", href: "/#beschikbaarheid" },
  { label: "Reviews", href: ROUTES.reviews },
];
const INFO = [
  { label: "Huisregels", href: ROUTES.houseRules },
  { label: "Voorwaarden", href: "/voorwaarden" },
  { label: "Privacy", href: "/privacy" },
];
const TIMES = [`Aankomst vanaf ${CHECK_IN}`, `Vertrek voor ${CHECK_OUT}`, `Minimaal ${MIN_NIGHTS} ${MIN_NIGHTS === 1 ? "nacht" : "nachten"}`];

// Eén maat en één kleur voor elke regel in de kolommen, link of niet
const ITEM = "block py-1.5 text-sm leading-[1.45] text-forest-950/75";
const LINK = `${ITEM} transition-colors duration-200 hover:text-forest-950`;

/**
 * Footer en contact in één (id="contact": doel van de menulink). Eén lichte kaart met dezelfde marges als de groene
 * kaarten, in drie banden met een haarlijn ertussen: logo en slogan, vier kolommen (contact, navigatie, goed om te
 * weten, tijden), en de onderregel. Bewust kaal, zoals de footers van andere verhuursites: één raster, één
 * lettermaat, geen iconen, knoppen of tekeningen (een footer met grote kop en contactregels vond Bram te rommelig).
 */
export function Footer() {
  return (
    <footer id="contact" aria-label="Contact en links" className="scroll-mt-0 p-2.5 pt-0 md:p-2 md:pt-0">
      <div className="rounded-[28px] border border-forest-950/8 bg-[var(--panel)] px-5 text-forest-950 md:px-10">
        <div className="hl-wrap">
          <div className="flex flex-col gap-5 py-9 md:flex-row md:items-center md:justify-between md:gap-10 md:py-11">
            <Logo markClassName="h-11 md:h-12" />
            <p className="font-display text-xl leading-[1.25] text-balance md:text-2xl">{TAGLINE}</p>
          </div>

          {/* Telefoon: contact en tijden over de volle breedte, de twee linkkolommen naast elkaar. Tablet: drie kolommen,
              met de twee korte onder elkaar in de derde. Vanaf lg: vier kolommen op één rij. */}
          <div className="grid grid-cols-2 gap-x-6 gap-y-9 border-t border-forest-950/10 py-9 md:grid-cols-[minmax(0,1.2fr)_repeat(2,minmax(0,1fr))] md:gap-x-8 md:py-11 lg:grid-cols-[minmax(0,1.5fr)_repeat(3,minmax(0,1fr))] lg:gap-x-10">
            <Column title="Contact" className="col-span-2 md:col-span-1 md:row-span-2 lg:row-span-1">
              {/* TODO: klantdata. Telefoon en e-mail volgen (nu voorbeeldgegevens uit site.ts). */}
              <li>
                <a href={`tel:${PHONE.replace(/\s/g, "")}`} className={LINK}>
                  {PHONE}
                </a>
              </li>
              <li>
                <a href={`mailto:${EMAIL}`} className={`${LINK} [overflow-wrap:anywhere]`}>
                  {EMAIL}
                </a>
              </li>
              <li>
                <a href={MAPS_URL} target="_blank" rel="noopener noreferrer" className={LINK}>
                  {ADDRESS.street}, {ADDRESS.postal} {ADDRESS.city}
                  <span className="sr-only"> (opent Google Maps in een nieuw tabblad)</span>
                </a>
              </li>
            </Column>

            <Column title="Navigatie" nav className="md:row-span-2 lg:row-span-1">
              {NAV.map((l) => (
                <li key={l.label}>
                  <Link href={l.href} className={LINK}>
                    {l.label}
                  </Link>
                </li>
              ))}
            </Column>

            <Column title="Goed om te weten" nav>
              {INFO.map((l) => (
                <li key={l.label}>
                  <Link href={l.href} className={LINK}>
                    {l.label}
                  </Link>
                </li>
              ))}
            </Column>

            <Column title="Tijden" className="col-span-2 md:col-span-1">
              {TIMES.map((t) => (
                <li key={t} className={ITEM}>
                  {t}
                </li>
              ))}
            </Column>
          </div>

          {/* Onderregel. Mobiel: onder elkaar en gecentreerd. */}
          <div className="flex flex-col items-center gap-2 border-t border-forest-950/10 py-5 text-center text-[0.8125rem] text-forest-950/60 md:flex-row md:justify-between md:text-left">
            <p>
              &copy; {new Date().getFullYear()} {BRAND_NAME}
            </p>
            <p>
              Website door:{" "}
              <a
                href="https://studio-levant.nl"
                target="_blank"
                rel="noopener"
                className="font-medium text-forest-950 underline decoration-forest-950/25 underline-offset-4 transition-colors hover:decoration-forest-950"
              >
                Studio Levant
                <span className="sr-only"> (opent in een nieuw tabblad)</span>
              </a>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}

/** Eén kolom: titel als label, daaronder de regels. Met `nav` is het een navigatie voor schermlezers. */
function Column({ title, nav = false, className = "", children }: { title: string; nav?: boolean; className?: string; children: ReactNode }) {
  const Tag = nav ? "nav" : "div";
  return (
    <Tag aria-label={nav ? title : undefined} className={className}>
      <h2 className="text-[0.8125rem] font-medium text-forest-700">{title}</h2>
      <ul className="mt-2.5">{children}</ul>
    </Tag>
  );
}
