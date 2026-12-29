'use client';

import { useEffect, useMemo, useState } from 'react';
import { useFormState, useFormStatus } from 'react-dom';
import { ArrowRight, Calendar, Car, CheckCircle2, MapPin, MessageCircle, Phone, Plane, User } from 'lucide-react';
import { submitCarRequest, type CarRequestState } from '../../app/actions/carRequest';
import { REQUEST_CAR_TYPES, REQUEST_SERVICES, type RequestService } from '../../lib/carRequest';
import { CONTACT } from '../../lib/contact';
import { LOCATIONS } from '../../lib/locations';
import { Select, type SelectOption } from '../ui/Select';
import { FieldWrapper } from './shared';

/* ─────────────────────────────────────────────────────────────
   CAR REQUEST FORM — the booking box in the hero.
   Collects a request (service, place, dates, car type, name,
   phone) and emails it to the team (app/actions/carRequest.ts).
   On success: a thank-you with a WhatsApp follow-up that carries
   the request already typed out.
   ───────────────────────────────────────────────────────────── */

const LOCATION_OPTIONS: SelectOption[] = LOCATIONS.map((l) => ({
  value: l.value,
  label: l.value === 'custom' ? 'Other address (tell us on the call)' : l.label,
  hint: l.fee === 0 ? 'Free' : l.fee > 0 ? `KES ${l.fee.toLocaleString('en-KE')}` : 'Quote',
}));

const CAR_TYPE_OPTIONS: SelectOption[] = REQUEST_CAR_TYPES.map((t) => ({
  value: t,
  label: t === 'Any' ? 'Any car' : t,
}));

const initial: CarRequestState = {};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="group relative w-full inline-flex items-center justify-center gap-2 h-[52px] px-6 text-xs font-semibold uppercase tracking-[0.16em] text-on-accent rounded-lg overflow-hidden transition-all duration-300 ease-lux hover:-translate-y-0.5 disabled:opacity-70 disabled:hover:translate-y-0"
      style={{
        backgroundImage: 'linear-gradient(135deg, rgb(var(--cta-from)) 0%, rgb(var(--cta-mid)) 45%, rgb(var(--cta-to)) 100%)',
        boxShadow: '0 1px 2px rgb(var(--accent-600) / 0.20), 0 8px 28px rgb(var(--accent-500) / 0.32)',
      }}
    >
      {pending ? 'Sending…' : 'Check availability'}
      {!pending && (
        <ArrowRight
          size={15}
          strokeWidth={2.5}
          className="transition-transform duration-300 ease-lux group-hover:translate-x-1"
        />
      )}
    </button>
  );
}

function FieldError({ errors }: { errors?: string[] }) {
  if (!errors?.length) return null;
  return <p className="mt-1.5 text-xs text-red-600">{errors[0]}</p>;
}

export function CarRequestForm() {
  const [state, action] = useFormState(submitCarRequest, initial);
  const [service, setService] = useState<RequestService>('Self-drive');
  const [location, setLocation] = useState('utawala-office');
  const [pickupDate, setPickupDate] = useState('');
  const [returnDate, setReturnDate] = useState('');
  const [carType, setCarType] = useState('Any');
  const today = useMemo(() => new Date().toISOString().split('T')[0], []);
  const airport = service === 'Airport pickup';

  // Airport pickups start at JKIA; switching back keeps whatever the visitor chose.
  useEffect(() => {
    if (airport && location === 'utawala-office') setLocation('jkia');
  }, [airport, location]);

  if (state.success) {
    const wa = `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(
      `Hello Royride, I just sent a request on your website.\n\n${state.summary ?? ''}`
    )}`;
    return (
      <div className="text-center py-6">
        <CheckCircle2 size={44} strokeWidth={1.5} className="mx-auto text-copper-500 mb-4" aria-hidden="true" />
        <p className="font-display text-2xl text-ink tracking-[-0.015em] mb-2">Request received.</p>
        <p className="text-sm text-ink-muted font-light leading-relaxed mb-6">{state.message}</p>
        <a
          href={wa}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 w-full h-[48px] px-6 text-xs font-semibold uppercase tracking-[0.16em] text-ink border border-border-strong rounded-lg hover:border-copper-500 hover:text-copper-600 transition-colors duration-300"
        >
          <MessageCircle size={15} strokeWidth={2.25} aria-hidden="true" />
          Continue on WhatsApp
        </a>
      </div>
    );
  }

  const err = state.errors ?? {};

  return (
    <form action={action} noValidate>
      {/* Service */}
      <input type="hidden" name="service" value={service} />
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
            name="location"
            value={location}
            onChange={setLocation}
            options={LOCATION_OPTIONS}
            sheetTitle="Pickup place"
            ariaLabel="Pickup place"
          />
          <FieldError errors={err.location} />
        </FieldWrapper>

        <div className="grid grid-cols-2 gap-3">
          <FieldWrapper label={airport ? 'Arrival date' : 'Pickup date'} icon={<Calendar size={14} />}>
            <input
              name="pickupDate"
              type="date"
              min={today}
              value={pickupDate}
              onChange={(e) => setPickupDate(e.target.value)}
              className="booking-input"
              aria-invalid={Boolean(err.pickupDate)}
            />
            <FieldError errors={err.pickupDate} />
          </FieldWrapper>
          {airport ? (
            <FieldWrapper label="Flight (optional)" icon={<Plane size={14} />}>
              <input
                name="flight"
                type="text"
                placeholder="e.g. KQ 101"
                defaultValue={state.fields?.flight}
                className="booking-input"
                autoComplete="off"
              />
              <FieldError errors={err.flight} />
            </FieldWrapper>
          ) : (
            <FieldWrapper label="Return date" icon={<Calendar size={14} />}>
              <input
                name="returnDate"
                type="date"
                min={pickupDate || today}
                value={returnDate}
                onChange={(e) => setReturnDate(e.target.value)}
                className="booking-input"
                aria-invalid={Boolean(err.returnDate)}
              />
              <FieldError errors={err.returnDate} />
            </FieldWrapper>
          )}
        </div>

        {!airport && (
          <FieldWrapper label="Car type" icon={<Car size={14} />}>
            <Select
              name="carType"
              value={carType}
              onChange={setCarType}
              options={CAR_TYPE_OPTIONS}
              sheetTitle="Car type"
              ariaLabel="Car type"
            />
          </FieldWrapper>
        )}

        <div className="grid grid-cols-2 gap-3">
          <FieldWrapper label="Your name" icon={<User size={14} />}>
            <input
              name="name"
              type="text"
              autoComplete="name"
              defaultValue={state.fields?.name}
              className="booking-input"
              aria-invalid={Boolean(err.name)}
            />
            <FieldError errors={err.name} />
          </FieldWrapper>
          <FieldWrapper label="Phone" icon={<Phone size={14} />}>
            <input
              name="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="07xx xxx xxx"
              defaultValue={state.fields?.phone}
              className="booking-input"
              aria-invalid={Boolean(err.phone)}
            />
            <FieldError errors={err.phone} />
          </FieldWrapper>
        </div>

        {/* Honeypot: hidden from people, filled by bots */}
        <div aria-hidden="true" className="absolute -left-[9999px] h-0 overflow-hidden">
          <label>
            Company
            <input name="company" type="text" tabIndex={-1} autoComplete="off" />
          </label>
        </div>

        {state.message && !state.success && <p className="text-sm text-red-600">{state.message}</p>}

        <div className="pt-1">
          <SubmitButton />
          <p className="mt-3 text-center text-[11px] text-ink-subtle">
            No payment now · we call you back within 2 hours
          </p>
        </div>
      </div>
    </form>
  );
}
