import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { ArrowLeft, ArrowRight, CaretLeft, CaretRight, Check, Minus, Plus, X } from "@phosphor-icons/react";
import { Field, inputClass } from "../booking/shared";
import { formatEuro, RATES, wellnessPrice } from "../../lib/pricing";
import { sameDay } from "../../lib/dates";
import {
  WELLNESS_MAX_GUESTS,
  WELLNESS_SLOTS,
  freeSlotCount,
  isSlotUnavailable,
  isoDate,
  submitWellnessRequest,
  wellnessDays,
  type WellnessSlot,
} from "../../lib/wellness";

const PAGE = 7;
const weekdayFmt = new Intl.DateTimeFormat("nl-NL", { weekday: "short" });
const monthFmt = new Intl.DateTimeFormat("nl-NL", { month: "long" });
const longFmt = new Intl.DateTimeFormat("nl-NL", { weekday: "long", day: "numeric", month: "long" });
const personsLabel = (n: number) => `${n} ${n === 1 ? "persoon" : "personen"}`;

type Step = "slot" | "details" | "done";
type Details = { name: string; email: string; phone: string };
type Errors = Partial<Record<keyof Details, string>>;

function validate(d: Details): Errors {
  const e: Errors = {};
  if (!d.name.trim()) e.name = "Vul je naam in.";
  if (!d.email.trim()) e.email = "Vul je e-mailadres in.";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email.trim())) e.email = "Dit e-mailadres klopt niet. Controleer het nog eens.";
  return e;
}

/**
 * De wellness los boeken in een tijdslot: dag kiezen (strook van zeven dagen), tijdslot kiezen, aantal personen,
 * daarna je gegevens. Licht paneel, getoond in de dialoog die de knop "Wellness boeken" opent (onClose = sluitknop). Versturen is gesimuleerd (zie src/lib/wellness.ts).
 */
export function WellnessBooking({ onClose }: { onClose?: () => void }) {
  const id = useId();
  const days = useRef(wellnessDays()).current;
  // Start op de eerste dag waarop nog een tijdslot vrij is
  const firstFree = Math.max(0, days.findIndex((d) => freeSlotCount(d) > 0));
  const [day, setDay] = useState<Date>(days[firstFree]);
  const [page, setPage] = useState(Math.floor(firstFree / PAGE));
  const [slot, setSlot] = useState<WellnessSlot | null>(null);
  const [guests, setGuests] = useState(2);
  const [step, setStep] = useState<Step>("slot");
  const [details, setDetails] = useState<Details>({ name: "", email: "", phone: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);

  // Na een stapwissel de focus op de kop van het paneel, zodat toetsenbord en schermlezer meegaan
  useEffect(() => {
    if (moved.current) heading.current?.focus();
    moved.current = true;
  }, [step]);

  const pages = Math.ceil(days.length / PAGE);
  const visible = days.slice(page * PAGE, page * PAGE + PAGE);
  const price = wellnessPrice(guests);

  function pickDay(d: Date) {
    setDay(d);
    setSlot(null);
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!slot) return;
    const found = validate(details);
    setErrors(found);
    const first = (Object.keys(found) as (keyof Details)[])[0];
    if (first) {
      document.getElementById(`${id}-${first}`)?.focus();
      return;
    }
    setSending(true);
    setFailed(false);
    try {
      await submitWellnessRequest({ date: isoDate(day), start: slot.start, end: slot.end, guests, total: price, ...details });
      setStep("done");
    } catch {
      setFailed(true);
    } finally {
      setSending(false);
    }
  }

  const title = step === "slot" ? "Boek de wellness" : step === "details" ? "Je gegevens" : "Aanvraag verstuurd";

  return (
    <div className="flex h-full flex-col rounded-[20px] bg-bone p-6 text-forest-950 md:p-8 [&_:focus-visible]:outline-forest-700">
      <div className="flex flex-col-reverse items-start gap-3 sm:flex-row sm:justify-between sm:gap-4">
        <div>
          <h3 ref={heading} tabIndex={-1} className="font-display text-[1.5rem] leading-tight whitespace-nowrap sm:text-[1.75rem] font-medium tracking-[-0.03em] outline-none">
            {title}
          </h3>
          {step === "slot" && <p className="mt-1.5 text-sm leading-[1.6] text-forest-950/65">Ook zonder verblijf. Een blok van 2,5 uur, helemaal voor jullie alleen.</p>}
        </div>
        {onClose ? (
          <button
            type="button"
            aria-label="Sluiten"
            onClick={onClose}
            className="grid size-10 shrink-0 cursor-pointer place-items-center self-end rounded-full border border-forest-950/15 transition-[border-color,transform] duration-150 hover:border-forest-950 active:scale-95 sm:self-auto"
          >
            <X size={16} aria-hidden />
          </button>
        ) : step === "slot" && (
          <p className="shrink-0 rounded-full bg-forest-950 px-3.5 py-1.5 text-[0.8125rem] font-medium whitespace-nowrap text-bone">vanaf {formatEuro(RATES.wellnessBase)}</p>
        )}
      </div>

      {step === "slot" && (
        <>
          {/* Dag */}
          <div className="mt-6 flex items-center justify-between gap-3">
            <p id={`${id}-dag`} className="text-[0.8125rem] font-medium">
              Kies een dag <span className="font-normal text-forest-950/55">in {monthFmt.format(visible[0])}{visible[0].getMonth() !== visible[visible.length - 1].getMonth() ? ` en ${monthFmt.format(visible[visible.length - 1])}` : ""}</span>
            </p>
            <div className="flex gap-1.5">
              <PagerButton label="Eerdere dagen" disabled={page === 0} onClick={() => setPage(page - 1)}>
                <CaretLeft size={14} aria-hidden />
              </PagerButton>
              <PagerButton label="Latere dagen" disabled={page >= pages - 1} onClick={() => setPage(page + 1)}>
                <CaretRight size={14} aria-hidden />
              </PagerButton>
            </div>
          </div>
          <div role="group" aria-labelledby={`${id}-dag`} className="mt-3 grid grid-cols-7 gap-1.5">
            {visible.map((d) => {
              const free = freeSlotCount(d);
              const active = sameDay(d, day);
              return (
                <button
                  key={d.getTime()}
                  type="button"
                  disabled={free === 0}
                  aria-pressed={active}
                  aria-label={`${longFmt.format(d)}, ${free === 0 ? "vol" : `${free} ${free === 1 ? "tijdslot" : "tijdsloten"} vrij`}`}
                  onClick={() => pickDay(d)}
                  className={`flex cursor-pointer flex-col items-center gap-0.5 rounded-xl border py-2.5 transition-[background-color,border-color,color,transform] duration-200 ease-(--ease-out-soft) active:scale-[0.96] disabled:cursor-not-allowed disabled:opacity-35 disabled:active:scale-100 ${
                    active ? "border-forest-950 bg-forest-950 text-bone" : "border-forest-950/12 bg-white/60 hover:border-forest-950/40"
                  }`}
                >
                  <span className={`text-[0.6875rem] ${active ? "text-bone/75" : "text-forest-950/55"}`}>{weekdayFmt.format(d)}</span>
                  <span className="text-base leading-none font-medium tabular-nums">{d.getDate()}</span>
                </button>
              );
            })}
          </div>

          {/* Tijdslot */}
          <p id={`${id}-tijd`} className="mt-6 text-[0.8125rem] font-medium">
            Kies een tijdslot <span className="font-normal text-forest-950/55">op {longFmt.format(day)}</span>
          </p>
          <div role="group" aria-labelledby={`${id}-tijd`} className="mt-3 grid grid-cols-2 gap-2">
            {WELLNESS_SLOTS.map((s) => {
              const taken = isSlotUnavailable(day, s);
              const active = slot?.key === s.key;
              return (
                <button
                  key={s.key}
                  type="button"
                  disabled={taken}
                  aria-pressed={active}
                  onClick={() => setSlot(s)}
                  className={`flex h-14 cursor-pointer items-center justify-center gap-2 rounded-xl border px-2 text-[0.8125rem] whitespace-nowrap transition-[background-color,border-color,color,transform] duration-200 ease-(--ease-out-soft) active:scale-[0.97] disabled:cursor-not-allowed disabled:active:scale-100 sm:justify-between sm:px-4 sm:text-sm ${
                    active
                      ? "border-forest-950 bg-forest-950 text-bone"
                      : taken
                        ? "border-forest-950/8 text-forest-950/40"
                        : "border-forest-950/12 bg-white/60 hover:border-forest-950/40"
                  }`}
                >
                  <span className={`font-medium tabular-nums ${taken ? "line-through" : ""}`}>
                    {s.start} tot {s.end}
                  </span>
                  {taken ? <span className="sr-only text-[0.8125rem] sm:not-sr-only">Bezet</span> : active ? <Check size={16} aria-hidden className="hidden sm:block" /> : null}
                </button>
              );
            })}
          </div>

          {/* Personen */}
          <div role="group" aria-labelledby={`${id}-personen`} className="mt-5 flex items-center justify-between gap-4 border-t border-forest-950/10 pt-5">
            <div>
              <p id={`${id}-personen`} className="text-sm font-medium">
                Personen
              </p>
              <p className="mt-0.5 text-[0.8125rem] text-forest-950/55">
                {guests >= WELLNESS_MAX_GUESTS ? `Maximaal ${WELLNESS_MAX_GUESTS} personen` : `${formatEuro(RATES.wellnessExtraPerson)} per persoon boven de twee`}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <RoundButton label="Minder personen" disabled={guests <= 1} onClick={() => setGuests(guests - 1)}>
                <Minus size={16} aria-hidden />
              </RoundButton>
              <output aria-live="polite" aria-label={personsLabel(guests)} className="w-5 text-center text-base font-medium tabular-nums">
                {guests}
              </output>
              <RoundButton label="Meer personen" disabled={guests >= WELLNESS_MAX_GUESTS} onClick={() => setGuests(guests + 1)}>
                <Plus size={16} aria-hidden />
              </RoundButton>
            </div>
          </div>

          <div className="mt-auto flex items-center justify-between gap-4 pt-6">
            <p aria-live="polite" className="text-sm">
              <span className="block text-[0.8125rem] text-forest-950/55">{slot ? `${slot.start} tot ${slot.end}` : "Nog geen tijdslot gekozen"}</span>
              <span className="font-display text-2xl leading-tight font-medium tracking-[-0.03em]">{formatEuro(price)}</span>
            </p>
            <button
              type="button"
              disabled={!slot}
              onClick={() => setStep("details")}
              className="inline-flex h-12 cursor-pointer items-center gap-2 rounded-xl bg-forest-950 px-6 text-sm font-medium whitespace-nowrap text-bone transition-[transform,background-color,opacity] duration-200 ease-(--ease-out-soft) hover:bg-forest-900 active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-35 disabled:active:scale-100"
            >
              Verder
              <ArrowRight size={16} aria-hidden />
            </button>
          </div>
        </>
      )}

      {step === "details" && slot && (
        <form onSubmit={onSubmit} noValidate className="mt-5 flex flex-1 flex-col">
          <div className="flex items-center justify-between gap-4 rounded-xl border border-forest-950/10 bg-white/60 px-4 py-3.5">
            <p className="text-sm leading-[1.5]">
              <span className="block font-medium">{longFmt.format(day)}</span>
              <span className="text-forest-950/65">
                {slot.start} tot {slot.end}, {personsLabel(guests)}, {formatEuro(price)}
              </span>
            </p>
            <button type="button" onClick={() => setStep("slot")} className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 text-[0.8125rem] font-medium underline decoration-forest-950/25 underline-offset-4 hover:decoration-forest-950">
              <ArrowLeft size={14} aria-hidden />
              Wijzig
            </button>
          </div>

          <div className="mt-5 flex flex-col gap-4">
            <Field id={`${id}-name`} label="Naam" error={errors.name}>
              <input
                id={`${id}-name`}
                name="name"
                autoComplete="name"
                value={details.name}
                onChange={(e) => setDetails({ ...details, name: e.target.value })}
                aria-invalid={!!errors.name || undefined}
                aria-describedby={errors.name ? `${id}-name-error` : undefined}
                className={inputClass(!!errors.name)}
              />
            </Field>
            <Field id={`${id}-email`} label="E-mailadres" error={errors.email}>
              <input
                id={`${id}-email`}
                name="email"
                type="email"
                autoComplete="email"
                value={details.email}
                onChange={(e) => setDetails({ ...details, email: e.target.value })}
                aria-invalid={!!errors.email || undefined}
                aria-describedby={errors.email ? `${id}-email-error` : undefined}
                className={inputClass(!!errors.email)}
              />
            </Field>
            <Field id={`${id}-phone`} label="Telefoonnummer" optional>
              <input
                id={`${id}-phone`}
                name="phone"
                type="tel"
                autoComplete="tel"
                value={details.phone}
                onChange={(e) => setDetails({ ...details, phone: e.target.value })}
                className={inputClass(false)}
              />
            </Field>
          </div>

          {failed && (
            <p role="alert" className="mt-4 text-[0.8125rem] text-[#9b3b24]">
              Versturen is niet gelukt. Probeer het nog eens.
            </p>
          )}
          <div className="mt-auto pt-6">
            <button
              type="submit"
              disabled={sending}
              className="inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-forest-950 px-6 text-sm font-medium whitespace-nowrap text-bone transition-[transform,background-color,opacity] duration-200 ease-(--ease-out-soft) hover:bg-forest-900 active:scale-[0.97] disabled:cursor-wait disabled:opacity-60"
            >
              {sending ? "Bezig met versturen" : "Reserveer dit tijdslot"}
            </button>
            <p className="mt-3 text-center text-[0.8125rem] text-forest-950/55">We bevestigen je tijdslot per e-mail.</p>
          </div>
        </form>
      )}

      {step === "done" && slot && (
        <div className="mt-5 flex flex-1 flex-col">
          <span aria-hidden className="grid size-12 place-items-center rounded-full bg-forest-950 text-bone">
            <Check size={22} />
          </span>
          <p className="mt-5 text-sm leading-[1.65] text-forest-950/75">
            Bedankt, {details.name.trim().split(" ")[0]}. We hebben je aanvraag ontvangen en bevestigen je tijdslot per e-mail op {details.email.trim()}.
          </p>
          <dl className="mt-5 border-t border-forest-950/10 text-sm">
            {[
              ["Dag", longFmt.format(day)],
              ["Tijd", `${slot.start} tot ${slot.end}`],
              ["Personen", personsLabel(guests)],
              ["Prijs", formatEuro(price)],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 border-b border-forest-950/10 py-3">
                <dt className="text-forest-950/55">{k}</dt>
                <dd className="text-right font-medium">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-auto pt-6">
            <button
              type="button"
              onClick={() => {
                setSlot(null);
                setStep("slot");
              }}
              className="inline-flex h-12 w-full cursor-pointer items-center justify-center rounded-xl border border-forest-950/15 px-6 text-sm font-medium transition-[transform,border-color] duration-200 hover:border-forest-950 active:scale-[0.97]"
            >
              Nog een tijdslot boeken
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function PagerButton({ label, disabled, onClick, children }: { label: string; disabled: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="grid size-9 cursor-pointer place-items-center rounded-full border border-forest-950/15 transition-[border-color,transform] duration-150 hover:border-forest-950 active:scale-95 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:border-forest-950/15 disabled:active:scale-100"
    >
      {children}
    </button>
  );
}

function RoundButton({ label, disabled, onClick, children }: { label: string; disabled: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="grid size-11 cursor-pointer place-items-center rounded-full border border-forest-950/20 transition-[border-color,transform] duration-150 hover:border-forest-950 active:scale-95 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:border-forest-950/20 disabled:active:scale-100"
    >
      {children}
    </button>
  );
}
