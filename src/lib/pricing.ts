import { addDays } from "./dates";
import { CONFIG } from "./config";

// TODO: klantdata. Voorbeeldtarieven; vervangen door de echte prijzen (of uit het boekingssysteem halen).
export const RATES = {
  ...{
  weekday: 115,
  weekend: 135, // vrijdag- en zaterdagnacht
  highSeason: 145, // juli en augustus
  cleaning: 35,
  touristTaxPerPersonNight: 1.5,
  petFirstNight: 15, // per hond, eerste nacht (besluit eigenaar)
  petExtraNight: 5, // per hond, elke volgende nacht
  stay4Factor: 1.35, // appartement voor 4 t.o.v. appartement voor 2: meer gebruik, meer werk
  stay4Discount3: 0.1, // appartement voor 4 met 3 personen
  stay4Discount2: 0.15, // appartement voor 4 met 2 personen (bijv. ieder een eigen slaapkamer)
  deposit: 100, // borg, alleen ter info: niet in het totaal
  wellnessBase: 79, // privé wellness, blok van 2,5 uur, basisprijs voor twee personen
  wellnessExtraPerson: 15, // toeslag per extra persoon
  },
  ...CONFIG.rates,
};

/** Eén appartement, twee manieren van boeken: appartement voor 2 (tweede slaapkamer en badkamer op slot) of appartement voor 4. */
export type Stay = 2 | 4;

/** Korting op het appartement voor 4 bij minder gasten (0 tot 1). */
export function stay4Discount(guests: number) {
  if (guests <= 2) return RATES.stay4Discount2;
  if (guests === 3) return RATES.stay4Discount3;
  return 0;
}

/** Prijs van de nacht die op deze dag begint, voor het appartement voor 2. */
export function nightRate(d: Date) {
  const month = d.getMonth();
  if (month === 6 || month === 7) return RATES.highSeason;
  const day = d.getDay();
  return day === 5 || day === 6 ? RATES.weekend : RATES.weekday;
}

/** Nachtprijs voor dit verblijf en aantal gasten, afgerond op hele euro's. */
export function stayNightRate(d: Date, stay: Stay, guests: number) {
  const base = nightRate(d);
  return stay === 2 ? base : Math.round(base * RATES.stay4Factor * (1 - stay4Discount(guests)));
}

export const lowestRate = Math.min(RATES.weekday, RATES.weekend, RATES.highSeason);

/** Privé wellness: basisprijs voor twee personen, met een toeslag per extra persoon. */
export const wellnessPrice = (guests: number) => RATES.wellnessBase + RATES.wellnessExtraPerson * Math.max(0, guests - 2);

export type Quote = {
  nights: number;
  lodging: number;
  /** Korting op het appartement voor 4 (al verwerkt in lodging), ter info */
  discount: number;
  cleaning: number;
  touristTax: number;
  pets: number;
  wellness: number;
  total: number;
};

export function quote(arrive: Date, leave: Date, stay: Stay, guests: number, pets: number, wellness = false): Quote {
  const nights = Math.round((leave.getTime() - arrive.getTime()) / 86_400_000);
  let lodging = 0;
  let full = 0;
  for (let i = 0; i < nights; i++) {
    const d = addDays(arrive, i);
    lodging += stayNightRate(d, stay, guests);
    full += stayNightRate(d, stay, 4);
  }
  const touristTax = Math.round(RATES.touristTaxPerPersonNight * guests * nights * 100) / 100;
  const petCost = nights > 0 ? pets * (RATES.petFirstNight + RATES.petExtraNight * (nights - 1)) : 0;
  const wellnessCost = wellness ? wellnessPrice(guests) : 0;
  return {
    nights,
    lodging,
    discount: stay === 4 ? full - lodging : 0,
    cleaning: RATES.cleaning,
    touristTax,
    pets: petCost,
    wellness: wellnessCost,
    total: lodging + RATES.cleaning + touristTax + petCost + wellnessCost,
  };
}

const eur = new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR" });
const eurRound = new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });
/** Bedrag zonder centen als het een heel getal is, anders met centen. */
export const formatEuro = (n: number) => (Number.isInteger(n) ? eurRound.format(n) : eur.format(n));
