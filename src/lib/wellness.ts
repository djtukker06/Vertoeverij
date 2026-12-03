import { addDays, startOfDay } from "./dates";

// Wellness los boeken in een tijdslot.
// TODO: klantdata. Tijdsloten, bezetting en het aantal personen zijn voorbeelddata; later uit het boekingssysteem
// (tijdsloten met betaling). De prijs staat in RATES (wellnessBase, wellnessExtraPerson).

export type WellnessSlot = { key: string; start: string; end: string };

/** Blokken van 2,5 uur met een half uur ertussen */
export const WELLNESS_SLOTS: WellnessSlot[] = [
  { key: "10", start: "10:00", end: "12:30" },
  { key: "13", start: "13:00", end: "15:30" },
  { key: "16", start: "16:00", end: "18:30" },
  { key: "19", start: "19:00", end: "21:30" },
];

export const WELLNESS_MAX_GUESTS = 4;
/** Hoeveel dagen vooruit je een tijdslot kunt kiezen */
export const WELLNESS_HORIZON_DAYS = 28;

/** Dagen waarop je kunt boeken, vanaf vandaag */
export function wellnessDays(from = startOfDay(new Date())): Date[] {
  return Array.from({ length: WELLNESS_HORIZON_DAYS }, (_, i) => addDays(from, i));
}

/** Voorbeeldbezetting: vast patroon per dag en tijdslot, zodat het bij elk bezoek hetzelfde oogt. */
function demoTaken(d: Date, slotIndex: number) {
  const n = d.getDate() * 7 + d.getMonth() * 13 + slotIndex * 5;
  return n % 4 === 0;
}

/** Is dit tijdslot niet meer te boeken (bezet of al begonnen)? */
export function isSlotUnavailable(d: Date, slot: WellnessSlot, now = new Date()) {
  const [h, m] = slot.start.split(":").map(Number);
  const start = new Date(d.getFullYear(), d.getMonth(), d.getDate(), h, m);
  if (start <= now) return true;
  return demoTaken(d, WELLNESS_SLOTS.indexOf(slot));
}

export const freeSlotCount = (d: Date) => WELLNESS_SLOTS.filter((s) => !isSlotUnavailable(d, s)).length;

export type WellnessRequest = {
  date: string; // JJJJ-MM-DD
  start: string;
  end: string;
  guests: number;
  name: string;
  email: string;
  phone: string;
  /** Prijs zoals de bezoeker die zag (ter info; de server rekent zelf opnieuw) */
  total: number;
};

export const isoDate = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/**
 * Verstuurt een aanvraag voor een tijdslot. Er is nog geen endpoint: het versturen wordt gesimuleerd.
 * TODO: koppelen aan het boekingssysteem (tijdsloten en betaling).
 */
export async function submitWellnessRequest(data: WellnessRequest): Promise<void> {
  void data;
  await new Promise((r) => window.setTimeout(r, 700));
}
