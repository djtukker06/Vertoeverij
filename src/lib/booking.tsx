import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { scrollToId } from "./scroll";
import { CONFIG } from "./config";
import { ROUTES, useRouter } from "./router";
import type { Stay } from "./pricing";

export type FieldKey = "aankomst" | "vertrek" | "gasten";
export type BookingStep = 1 | 2 | 3;

// Maximaal vier personen (twee slaapkamers). Huisdieren op verzoek, maximaal één. TODO: klantdata, bevestigen.
export const MAX_GUESTS = CONFIG.maxGuests ?? 4;
/** Het appartement voor 2 is voor maximaal twee personen; met meer gasten is het altijd het appartement voor 4. */
export const STAY2_MAX = 2;
export const STAY_LABEL: Record<Stay, string> = { 2: "Appartement voor 2", 4: "Appartement voor 4" };
export const MAX_PETS = CONFIG.maxPets ?? 1;
export const BOOKING_SECTION_ID = "boeken";

type BookingContextValue = {
  /** Gekozen verblijf; volgt de accommodatiepagina waar de bezoeker op staat */
  stay: Stay;
  arrive: Date | null;
  leave: Date | null;
  adults: number;
  children: number;
  pets: number;
  /** Privé wellness bij het verblijf */
  wellness: boolean;
  /** Open veld in de hero-boekingsbalk */
  open: FieldKey | null;
  /** Actieve stap in de boekingssectie */
  step: BookingStep;
  /** Kiest het verblijf; bij het appartement voor 2 gaat het gezelschap terug naar maximaal twee personen */
  setStay: (stay: Stay) => void;
  setArrive: (d: Date | null) => void;
  setLeave: (d: Date | null) => void;
  setAdults: (n: number) => void;
  setChildren: (n: number) => void;
  /** Volwassenen en kinderen in één keer zetten (hero-balk kent alleen een totaal) */
  setParty: (adults: number, children: number) => void;
  setPets: (n: number) => void;
  setWellness: (v: boolean) => void;
  setOpen: (key: FieldKey | null) => void;
  setStep: (step: BookingStep) => void;
  /** Naar de boekingssectie scrollen en de gegeven stap openen */
  goToBooking: (step: BookingStep) => void;
};

const BookingContext = createContext<BookingContextValue | null>(null);

// Eén boekingsstatus voor de hele pagina: hero-balk, vrije periodes en de boekingssectie lezen en schrijven hier.
export function BookingProvider({ children: content }: { children: ReactNode }) {
  const [arrive, setArrive] = useState<Date | null>(null);
  const [leave, setLeave] = useState<Date | null>(null);
  const [stay, setStayState] = useState<Stay>(2);
  const [adults, setAdultsState] = useState(2);
  const [children, setChildrenState] = useState(0);
  const [pets, setPets] = useState(0);
  const [wellness, setWellness] = useState(false);
  const [open, setOpen] = useState<FieldKey | null>(null);
  const [step, setStep] = useState<BookingStep>(1);

  const setAdults = setAdultsState;
  const setChildren = setChildrenState;
  const setParty = useCallback((a: number, c: number) => {
    setAdultsState(a);
    setChildrenState(c);
  }, []);
  // Het appartement voor 2 is voor maximaal twee personen: een groter gezelschap gaat terug naar twee.
  const setStay = useCallback(
    (next: Stay) => {
      setStayState(next);
      if (next === 2 && adults + children > STAY2_MAX) {
        const keptChildren = Math.min(children, STAY2_MAX - 1);
        setChildrenState(keptChildren);
        setAdultsState(STAY2_MAX - keptChildren);
      }
    },
    [adults, children],
  );

  const { navigate } = useRouter();
  const guests = adults + children;
  const goToBooking = useCallback(
    (next: BookingStep) => {
      setOpen(null);
      setStep(next);
      // De boekingssectie staat op de pagina's van het appartement voor 2 en 4: daar na de render scrollen, zodat de
      // juiste stap al open staat. Vanaf elke andere pagina eerst het verblijf kiezen; met meer dan twee gasten
      // kan alleen het appartement voor 4, dus dan direct daarheen. Data en gezelschap blijven bewaard.
      if (document.getElementById(BOOKING_SECTION_ID)) window.setTimeout(() => scrollToId(BOOKING_SECTION_ID), 30);
      else navigate(guests > STAY2_MAX ? `${ROUTES.stay4}#${BOOKING_SECTION_ID}` : ROUTES.accommodation);
    },
    [navigate, guests],
  );

  return (
    <BookingContext.Provider
      value={{
        stay,
        setStay,
        arrive,
        leave,
        adults,
        children,
        pets,
        wellness,
        open,
        step,
        setArrive,
        setLeave,
        setAdults,
        setChildren,
        setParty,
        setPets,
        setWellness,
        setOpen,
        setStep,
        goToBooking,
      }}
    >
      {content}
    </BookingContext.Provider>
  );
}

export function useBooking() {
  const ctx = useContext(BookingContext);
  if (!ctx) throw new Error("useBooking moet binnen <BookingProvider> staan");
  return ctx;
}
