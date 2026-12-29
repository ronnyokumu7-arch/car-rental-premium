'use client';

import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, Calendar, Car, MapPin, Plane } from 'lucide-react';
import { REQUEST_CAR_TYPES, REQUEST_SERVICES, type RequestService } from '../../lib/carRequest';
import { LOCATIONS } from '../../lib/locations';
import {
  SERVICE_SLUGS,
  nairobiToday,
  searchHref,
  searchProblem,
  placeLabel,
  type Search,
  type SearchProblem,
} from '../../lib/availabilitySearch';
import { Select, type SelectOption } from '../ui/Select';
import { FieldWrapper } from './shared';

/* ─────────────────────────────────────────────────────────────
   AVAILABILITY SEARCH — the booking box in the hero, and the
   "change search" bar on /availability.

   Asks only where, when and what kind of car. No name or phone:
   the visitor sees what's free first and leaves their details
   only when they choose a car. Opens /availability (a plain GET
   form, so it also works before the page's scripts load).
   ───────────────────────────────────────────────────────────── */

const LOCATION_OPTIONS: SelectOption[] = LOCATIONS.map((l) => ({
  value: l.value,
  label: l.value === 'custom' ? 'Other address (tell us later)' : l.label,
  hint: l.fee === 0 ? 'Free' : l.fee > 0 ? `KES ${l.fee.toLocaleString('en-KE')}` : 'Quote',
}));

const CAR_TYPE_OPTIONS: SelectOption[] = REQUEST_CAR_TYPES.map((t) => ({
  value: t,
  label: t === 'Any' ? 'Any car' : t,
}));

export function AvailabilitySearchForm({
  initial,
  submitLabel = 'Check availability',
  footnote = 'No payment and no details needed to look',
}: {
  initial?: Partial<Search>;
  submitLabel?: string;
  footnote?: string | null;
}) {
  const router = useRouter();
  const [service, setService] = useState<RequestService>(initial?.service ?? 'Self-drive');
  const [place, setPlace] = useState(initial?.place ?? 'utawala-office');
  const [from, setFrom] = useState(initial?.from ?? '');
  const [to, setTo] = useState(initial?.to ?? '');
  const [type, setType] = useState(initial?.type ?? 'Any');
  const [flight, setFlight] = useState(initial?.flight ?? '');
  const [problem, setProblem] = useState<SearchProblem | null>(null);
  const [going, setGoing] = useState(false);
  const today = useMemo(() => nairobiToday(), []);
  const airport = service === 'Airport pickup';

  // Airport pickups start at JKIA; switching back keeps whatever the visitor chose.
  useEffect(() => {
    if (airport && place === 'utawala-office') setPlace('jkia');
  }, [airport, place]);

  // A return date before the new pickup date is cleared rather than kept wrong.
  useEffect(() => {
    if (from && to && to <= from) setTo('');
  }, [from, to]);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const search: Search = { service, place, placeLabel: placeLabel(place), from, to, type, flight: flight.trim() };
    const found = searchProblem(search);
    setProblem(found);
    if (found) return;
    setGoing(true);
    router.push(searchHref(search));
  }

  // Undo the "Checking…" state when the visitor comes back with the browser's Back button.
  useEffect(() => {
    const reset = () => setGoing(false);
    window.addEventListener('pageshow', reset);
    return () => window.removeEventListener('pageshow', reset);
  }, []);

  const err = (field: SearchProblem['field']) =>
    problem?.field === field ? <p className="mt-1.5 text-xs text-red-600">{problem.message}</p> : null;

  return (
    <form action="/availability" method="get" onSubmit={onSubmit} noValidate>
      <input type="hidden" name="service" value={SERVICE_SLUGS[service]} />
      <div role="radiogroup" aria-label="Service" className="grid grid-cols-3 gap-1 p-1 bg-surface-sunken rounded-xl mb-5">
        {REQUEST_SERVICES.map((s) => (
          <button
            key={s}
            type="button"
            role="radio"
            aria-checked={service === s}
            onClick={() => setService(s)}
            className={`h-10 rounded-lg text-[11px] font-semibold tracking-wide transition-all duration-200 ${
              service === s ? 'bg-surface text-ink shadow-sm' : 'text-ink-muted hover:text-ink'
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        <FieldWrapper label={airport ? 'Pick me up at' : 'Pickup place'} icon={<MapPin size={14} />}>
          <Select
            name="place"
            value={place}
            onChange={setPlace}
            options={LOCATION_OPTIONS}
            sheetTitle="Pickup place"
            ariaLabel="Pickup place"
          />
        </FieldWrapper>

        <div className="grid grid-cols-2 gap-3">
          <FieldWrapper label={airport ? 'Arrival date' : 'Pickup date'} icon={<Calendar size={14} />}>
            <input
              name="from"
              type="date"
              min={today}
              value={from}
              onChange={(e) => setFrom(e.target.value)}
              className="booking-input"
              aria-invalid={problem?.field === 'from'}
            />
            {err('from')}
          </FieldWrapper>
          {airport ? (
            <FieldWrapper label="Flight (optional)" icon={<Plane size={14} />}>
              <input
                name="flight"
                type="text"
                placeholder="e.g. KQ 101"
                value={flight}
                onChange={(e) => setFlight(e.target.value)}
                maxLength={20}
                className="booking-input"
                autoComplete="off"
              />
            </FieldWrapper>
          ) : (
            <FieldWrapper label="Return date" icon={<Calendar size={14} />}>
              <input
                name="to"
                type="date"
                min={from || today}
                value={to}
                onChange={(e) => setTo(e.target.value)}
                className="booking-input"
                aria-invalid={problem?.field === 'to'}
              />
              {err('to')}
            </FieldWrapper>
          )}
        </div>

        {!airport && (
          <FieldWrapper label="Car type" icon={<Car size={14} />}>
            <Select
              name="type"
              value={type}
              onChange={setType}
              options={CAR_TYPE_OPTIONS}
              sheetTitle="Car type"
              ariaLabel="Car type"
            />
          </FieldWrapper>
        )}

        <div className="pt-1">
          <button
            type="submit"
            disabled={going}
            className="group relative w-full inline-flex items-center justify-center gap-2 h-[52px] px-6 text-xs font-semibold uppercase tracking-[0.16em] text-on-accent rounded-lg overflow-hidden transition-all duration-300 ease-lux hover:-translate-y-0.5 disabled:opacity-80 disabled:hover:translate-y-0"
            style={{
              backgroundImage:
                'linear-gradient(135deg, rgb(var(--cta-from)) 0%, rgb(var(--cta-mid)) 45%, rgb(var(--cta-to)) 100%)',
              boxShadow: '0 1px 2px rgb(var(--accent-600) / 0.20), 0 8px 28px rgb(var(--accent-500) / 0.32)',
            }}
          >
            {going ? 'Checking…' : airport ? 'Continue' : submitLabel}
            {!going && (
              <ArrowRight
                size={15}
                strokeWidth={2.5}
                className="transition-transform duration-300 ease-lux group-hover:translate-x-1"
              />
            )}
          </button>
          {footnote && <p className="mt-3 text-center text-[11px] text-ink-subtle">{footnote}</p>}
        </div>
      </div>
    </form>
  );
}
