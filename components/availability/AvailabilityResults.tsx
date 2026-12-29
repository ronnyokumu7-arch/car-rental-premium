'use client';

import { useCallback, useEffect, useState } from 'react';
import Image from 'next/image';
import { ArrowRight, CalendarClock, CarFront, Cog, Fuel, UserRound, Users, X } from 'lucide-react';
import { dateTimeLabel, kes, shortDate, type Search } from '../../lib/availabilitySearch';
import type { AvailabilityState } from '../../lib/rentalGarage';
import { RequestDetailsForm, type ChosenCar, type SendRequest } from './RequestDetailsForm';

/* ─────────────────────────────────────────────────────────────
   AVAILABILITY RESULTS — one card per make + model + seats.

   The state reads without words: a coloured chip on the photo,
   a row of bars (one per car, filled = free), and booked-out
   models shown faded at the end. "Request this car" opens the
   details step in a sheet; the search stays on screen behind it.
   ───────────────────────────────────────────────────────────── */

export interface ResultItem {
  key: string;
  make: string;
  model: string;
  seats: number;
  bodyType: string;
  years: string;
  transmissions: string[];
  fuelTypes: string[];
  units: number;
  available: number;
  state: AvailabilityState;
  dailyRate: number | null;
  total: number | null;
  chauffeurFrom: number | null;
  nextFreeAt: string | null;
  photoId: number | null;
}

const STATE_STYLE: Record<AvailabilityState, { chip: string; dot: string; bar: string; label: (n: number) => string }> = {
  available: {
    chip: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    dot: 'bg-emerald-500',
    bar: 'bg-emerald-500',
    label: (n) => `${n} free`,
  },
  last_one: {
    chip: 'bg-amber-50 text-amber-900 border-amber-200',
    dot: 'bg-amber-500',
    bar: 'bg-amber-500',
    label: () => 'Last one',
  },
  fully_booked: {
    chip: 'bg-obsidian-100 text-obsidian-600 border-obsidian-200',
    dot: 'bg-obsidian-400',
    bar: 'bg-obsidian-300',
    label: () => 'Fully booked',
  },
};

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

function UnitMeter({ item }: { item: ResultItem }) {
  const style = STATE_STYLE[item.state];
  const shown = Math.min(item.units, 10);
  const filled = item.units > 10 ? Math.round((item.available / item.units) * 10) : item.available;
  return (
    <div className="flex items-center gap-3">
      <div className="flex gap-1" aria-hidden="true">
        {Array.from({ length: shown }, (_, i) => (
          <span key={i} className={`h-1.5 w-5 rounded-full ${i < filled ? style.bar : 'bg-obsidian-100'}`} />
        ))}
      </div>
      <span className="text-[12px] text-ink-muted tabular-nums">
        {item.state === 'fully_booked'
          ? item.nextFreeAt
            ? `Free again ${shortDate(item.nextFreeAt)}`
            : 'None free for these dates'
          : `${item.available} of ${item.units} free for your dates`}
      </span>
    </div>
  );
}

function ResultCard({
  item,
  days,
  withDriver,
  onChoose,
  index,
}: {
  item: ResultItem;
  days: number;
  withDriver: boolean;
  onChoose: () => void;
  index: number;
}) {
  const style = STATE_STYLE[item.state];
  const booked = item.state === 'fully_booked';
  const specs = [
    { icon: <Users size={13} />, text: `${item.seats} seats` },
    ...(item.transmissions.length ? [{ icon: <Cog size={13} />, text: item.transmissions.map(cap).join(' / ') }] : []),
    ...(item.fuelTypes.length ? [{ icon: <Fuel size={13} />, text: item.fuelTypes.map(cap).join(' / ') }] : []),
  ];

  return (
    <article
      className={`group flex flex-col bg-surface border rounded-2xl overflow-hidden transition-all duration-500 ease-lux ${
        booked
          ? 'border-border'
          : 'border-border hover:border-copper-500/40 hover:-translate-y-0.5 hover:shadow-[0_12px_32px_rgba(14,14,16,0.08),0_32px_64px_rgba(14,14,16,0.06)]'
      }`}
    >
      <div className="relative aspect-[16/10] bg-obsidian-950 overflow-hidden">
        {item.photoId ? (
          <Image
            src={`/api/car-photo/${item.photoId}`}
            alt={`${item.make} ${item.model} for hire in Nairobi`}
            fill
            unoptimized
            sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
            priority={index < 2}
            className={`object-cover transition-all duration-[900ms] ease-lux ${
              booked ? 'grayscale opacity-60' : 'group-hover:scale-[1.04]'
            }`}
          />
        ) : (
          <div
            className="absolute inset-0 flex items-center justify-center"
            style={{
              background:
                'radial-gradient(ellipse at 70% 40%, rgb(var(--accent-500) / 0.30) 0%, transparent 60%), linear-gradient(135deg, #18181B, #070708)',
            }}
          >
            <CarFront size={56} strokeWidth={1} className={booked ? 'text-white/20' : 'text-white/35'} aria-hidden="true" />
          </div>
        )}
        <span
          className={`absolute top-3.5 left-3.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-semibold ${style.chip}`}
        >
          <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`} aria-hidden="true" />
          {style.label(item.available)}
        </span>
        <span className="absolute bottom-3.5 left-3.5 px-2.5 py-1 bg-obsidian-950/70 backdrop-blur-md border border-white/10 rounded-md text-[10px] font-medium uppercase tracking-[0.16em] text-white/90">
          {item.bodyType}
        </span>
      </div>

      <div className="flex flex-col flex-1 p-5 max-sm:px-[15px] lg:p-6">
        <h3 className={`font-display text-xl lg:text-2xl leading-tight tracking-[-0.01em] ${booked ? 'text-ink-muted' : 'text-ink'}`}>
          {item.make} {item.model}
        </h3>
        <p className="mt-1 text-[12px] text-ink-subtle">{item.years}</p>

        <ul className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5">
          {specs.map((s) => (
            <li key={s.text} className="inline-flex items-center gap-1.5 text-[12px] text-ink-muted">
              <span className="text-ink-subtle">{s.icon}</span>
              {s.text}
            </li>
          ))}
        </ul>

        <div className="mt-5">
          <UnitMeter item={item} />
        </div>

        <div className="mt-auto pt-6 flex items-end justify-between gap-4">
          <div className="min-w-0">
            {item.total != null && !booked ? (
              <>
                <p className="font-display text-2xl text-ink leading-none tabular-nums">{kes(item.total)}</p>
                <p className="mt-1.5 text-[12px] text-ink-subtle tabular-nums">
                  {kes(item.dailyRate ?? 0)}/day × {days} {days === 1 ? 'day' : 'days'}
                </p>
              </>
            ) : item.dailyRate != null ? (
              <p className="font-display text-lg text-ink-muted leading-none tabular-nums">
                {kes(item.dailyRate)}
                <span className="font-sans text-[11px] text-ink-subtle ml-1">/day</span>
              </p>
            ) : null}
            {withDriver && (
              <p className="mt-1.5 inline-flex items-center gap-1 text-[12px] text-ink-muted">
                <UserRound size={12} aria-hidden="true" />
                {item.chauffeurFrom != null ? `+ driver from ${kes(item.chauffeurFrom)}/day` : '+ driver, priced on the call'}
              </p>
            )}
          </div>
          {booked ? (
            <button
              type="button"
              onClick={onChoose}
              className="shrink-0 inline-flex items-center gap-1.5 h-11 px-4 rounded-lg border border-border-strong text-[11px] font-semibold uppercase tracking-[0.14em] text-ink hover:border-copper-500 hover:text-copper-600 transition-colors"
            >
              <CalendarClock size={14} aria-hidden="true" />
              Ask about it
            </button>
          ) : (
            <button
              type="button"
              onClick={onChoose}
              className="shrink-0 group/btn inline-flex items-center gap-2 h-11 px-5 rounded-lg text-[11px] font-semibold uppercase tracking-[0.14em] text-on-accent transition-all duration-300 ease-lux hover:-translate-y-0.5"
              style={{
                backgroundImage:
                  'linear-gradient(135deg, rgb(var(--cta-from)) 0%, rgb(var(--cta-mid)) 45%, rgb(var(--cta-to)) 100%)',
                boxShadow: '0 6px 20px rgb(var(--accent-500) / 0.28)',
              }}
            >
              Request
              <ArrowRight size={14} strokeWidth={2.5} className="transition-transform duration-300 group-hover/btn:translate-x-0.5" />
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

function RequestSheet({
  search,
  days,
  item,
  onClose,
  send,
}: {
  search: Search;
  days: number;
  item: ResultItem;
  onClose: () => void;
  send: SendRequest;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    const before = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = before;
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  const booked = item.state === 'fully_booked';
  const car: ChosenCar = {
    groupKey: item.key,
    label: `${item.make} ${item.model} · ${item.seats} seats`,
    total: booked ? null : item.total,
  };

  return (
    <div className="fixed inset-0 z-[300] flex items-end lg:items-center justify-center" role="dialog" aria-modal="true" aria-labelledby="request-sheet-title">
      <button type="button" aria-label="Close" onClick={onClose} className="absolute inset-0 bg-obsidian-950/60 backdrop-blur-sm cursor-default" />
      <div className="relative w-full lg:max-w-xl max-h-[92svh] overflow-y-auto bg-surface rounded-t-3xl lg:rounded-2xl shadow-[0_32px_80px_rgba(0,0,0,0.35)]">
        <div className="absolute top-0 inset-x-0 h-[3px] bg-gradient-to-r from-copper-300 via-copper-500 to-copper-700" aria-hidden="true" />
        <div className="flex items-start justify-between gap-4 px-6 sm:px-8 pt-7 pb-5 border-b border-border">
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-copper-600 mb-1.5">
              {booked ? 'Ask about this car' : 'Request this car'}
            </p>
            <p id="request-sheet-title" className="font-display text-2xl text-ink tracking-[-0.015em] leading-tight">
              {item.make} {item.model}
            </p>
            <p className="mt-1.5 text-[13px] text-ink-muted tabular-nums">
              {dateTimeLabel(search.from, search.fromTime)} → {dateTimeLabel(search.to, search.toTime)} · {days}{' '}
              {days === 1 ? 'day' : 'days'} · {search.placeLabel}
            </p>
            {!booked && item.total != null && (
              <p className="mt-1 text-[13px] text-ink tabular-nums">
                <span className="font-semibold">{kes(item.total)}</span>
                <span className="text-ink-subtle"> for the car</span>
              </p>
            )}
            {booked && (
              <p className="mt-1 text-[13px] text-ink-muted">
                It&apos;s booked for these dates. Leave your details and we&apos;ll call you if one frees up or suggest a close match.
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="shrink-0 -mr-2 w-10 h-10 flex items-center justify-center rounded-full text-ink-subtle hover:text-ink hover:bg-surface-sunken transition-colors"
          >
            <X size={18} />
          </button>
        </div>
        <div className="px-6 sm:px-8 py-6">
          <RequestDetailsForm search={search} car={car} send={send} focusFirst />
        </div>
      </div>
    </div>
  );
}

export function AvailabilityResults({
  search,
  days,
  items,
  send,
}: {
  search: Search;
  days: number;
  items: ResultItem[];
  send: SendRequest;
}) {
  const [chosen, setChosen] = useState<ResultItem | null>(null);
  const close = useCallback(() => setChosen(null), []);
  const withDriver = search.service === 'With a driver';

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-5 lg:gap-6 max-sm:-mx-4">
        {items.map((item, i) => (
          <ResultCard
            key={item.key}
            item={item}
            index={i}
            days={days}
            withDriver={withDriver}
            onChoose={() => setChosen(item)}
          />
        ))}
      </div>
      {chosen && <RequestSheet search={search} days={days} item={chosen} onClose={close} send={send} />}
    </>
  );
}
