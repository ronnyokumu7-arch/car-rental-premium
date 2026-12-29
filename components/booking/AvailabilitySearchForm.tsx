'use client';

import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, Calendar, Car, Clock, MapPin } from 'lucide-react';
import { REQUEST_CAR_TYPES } from '../../lib/carRequest';
import { LOCATIONS } from '../../lib/locations';
import {
  TIME_OPTIONS,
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
   AVAILABILITY SEARCH — the box in the hero, and the "change
   search" box on /availability.

   Only checks which cars are free: place, pickup and return
   date + time, and (optionally) a kind of car. No name or phone,
   and no choice of service (self-drive / driver / airport): that
   belongs to the quote and booking widgets. Opens /availability
   (a plain GET form, so it also works before scripts load).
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
  const [place, setPlace] = useState(initial?.place ?? 'utawala-office');
  const [from, setFrom] = useState(initial?.from ?? '');
  const [fromTime, setFromTime] = useState(initial?.fromTime ?? '');
  const [to, setTo] = useState(initial?.to ?? '');
  const [toTime, setToTime] = useState(initial?.toTime ?? '');
  const [type, setType] = useState(initial?.type ?? 'Any');
  const [problem, setProblem] = useState<SearchProblem | null>(null);
  const [going, setGoing] = useState(false);
  const today = useMemo(() => nairobiToday(), []);

  // A message about the dates goes away as soon as the visitor changes them.
  useEffect(() => {
    setProblem(null);
  }, [from, fromTime, to, toTime]);

  // A return date before the new pickup date is cleared rather than kept wrong.
  useEffect(() => {
    if (from && to && to < from) setTo('');
  }, [from, to]);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const search: Search = {
      service: 'Self-drive',
      place,
      placeLabel: placeLabel(place),
      from,
      fromTime,
      to,
      toTime,
      type,
      flight: '',
    };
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
      <div className="space-y-4">
        <FieldWrapper label="Pickup place" icon={<MapPin size={14} />}>
          <Select
            name="place"
            value={place}
            onChange={setPlace}
            options={LOCATION_OPTIONS}
            sheetTitle="Pickup place"
            ariaLabel="Pickup place"
          />
        </FieldWrapper>

        <div className="grid grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] gap-3">
          <FieldWrapper label="Pickup date" icon={<Calendar size={14} />}>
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
          <FieldWrapper label="Pickup time" icon={<Clock size={14} />}>
            <Select
              name="ft"
              value={fromTime}
              onChange={setFromTime}
              options={TIME_OPTIONS}
              placeholder="Time"
              startAt="09:00"
              sheetTitle="Pickup time"
              ariaLabel="Pickup time"
            />
            {err('fromTime')}
          </FieldWrapper>
        </div>

        <div className="grid grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] gap-3">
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
          <FieldWrapper label="Return time" icon={<Clock size={14} />}>
            <Select
              name="tt"
              value={toTime}
              onChange={setToTime}
              options={TIME_OPTIONS}
              placeholder="Time"
              startAt={fromTime || '09:00'}
              sheetTitle="Return time"
              ariaLabel="Return time"
            />
            {err('toTime')}
          </FieldWrapper>
        </div>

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
            {going ? 'Checking…' : submitLabel}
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
