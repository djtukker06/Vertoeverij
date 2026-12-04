import type { FormEvent } from "react";
import { ArrowRight, CalendarBlank, CalendarCheck, UsersThree } from "@phosphor-icons/react";
import { DatePicker } from "./booking/DatePicker";
import { Select, type Option } from "./booking/Select";
import { addDays, startOfDay } from "../lib/dates";
import { MIN_NIGHTS, canArriveOn, latestDeparture } from "../lib/availability";
import { MAX_GUESTS, useBooking, type FieldKey } from "../lib/booking";
import { TEXT } from "../lib/content";

const GUESTS: Option<string>[] = Array.from({ length: MAX_GUESTS }, (_, i) => i + 1).map((n) => ({
  value: String(n),
  label: `${n} ${n === 1 ? "persoon" : "personen"}`,
}));


export function BookingBar() {
  const { arrive, leave, adults, children, open, setArrive, setLeave, setParty, setOpen, goToBooking } = useBooking();

  const today = startOfDay(new Date());
  const openFor = (key: FieldKey) => (next: boolean) => setOpen(next ? key : null);

  // De hero kent alleen een totaal; kinderen uit de boekingssectie blijven behouden waar dat past.
  function setGuestTotal(total: number) {
    const keptChildren = Math.min(children, total - 1);
    setParty(total - keptChildren, keptChildren);
  }

  // Door naar boeken met alles al ingevuld: eerst het verblijf kiezen op /accommodatie (met 3 of 4 gasten
  // direct het appartement voor 4). Ontbreken de data, dan opent in de boekingssectie de kalender.
  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    goToBooking(arrive && leave ? 3 : 1);
  }

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="glass-deep rounded-[20px] p-2 text-bone"
    >
      {/* Eén strook glas: drie velden met een haarlijn ertussen, rechts de knop. Op mobiel 2 + 1 + knop. */}
      <div className="grid grid-cols-2 gap-x-2 gap-y-1 md:grid-cols-[1fr_1fr_1fr_auto] md:items-stretch md:gap-2">
        <DatePicker
          label="Aankomst"
          icon={CalendarBlank}
          value={arrive}
          min={today}
          isUnavailable={(d) => !canArriveOn(d)}
          open={open === "aankomst"}
          onOpenChange={openFor("aankomst")}
          onChange={(d) => {
            setArrive(d);
            // Vertrek blijft alleen staan als die nog past bij de nieuwe aankomst
            if (leave && (leave < addDays(d, MIN_NIGHTS) || leave > latestDeparture(d))) setLeave(null);
            setOpen("vertrek");
          }}
          popoverClass="left-0"
        />
        <DatePicker
          className="border-l border-bone/15 pl-2"
          label="Vertrek"
          icon={CalendarCheck}
          value={leave}
          min={addDays(arrive ?? today, MIN_NIGHTS)}
          rangeStart={arrive}
          isUnavailable={arrive ? (d) => d > latestDeparture(arrive) : undefined}
          open={open === "vertrek"}
          onOpenChange={openFor("vertrek")}
          onChange={(d) => {
            setLeave(d);
          }}
          popoverClass="right-0 md:right-auto md:left-0"
        />
        <div className="col-span-2 border-t border-bone/15 pt-1 md:col-span-1 md:border-t-0 md:border-l md:pt-0 md:pl-2">
          <Select
            label="Gasten"
            icon={UsersThree}
            options={GUESTS}
            value={String(adults + children)}
            onChange={(v) => setGuestTotal(Number(v))}
            open={open === "gasten"}
            onOpenChange={openFor("gasten")}
            popoverClass="left-0"
          />
        </div>
        <button
          type="submit"
          className="group col-span-2 mt-1 inline-flex min-h-13 cursor-pointer items-center justify-between gap-4 rounded-xl bg-bone py-2 pr-2 pl-5 text-sm font-medium whitespace-nowrap text-forest-950 transition-[transform,background-color] duration-200 ease-(--ease-out-soft) hover:bg-white focus-visible:outline-bone active:scale-[0.97] md:col-span-1 md:mt-0 md:pl-6"
        >
          {TEXT.heroCta}
          {/* Zelfde pijlrondje als de knop in de hero, hier al ingekleurd: dit is de hoofdactie */}
          <span className="inline-flex size-9 items-center justify-center rounded-full bg-forest-950 text-bone" aria-hidden>
            <ArrowRight size={16} className="transition-transform duration-300 ease-(--ease-out-soft) group-hover:translate-x-0.5" />
          </span>
        </button>
      </div>
    </form>
  );
}
