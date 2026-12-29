'use client';

import { useFormState, useFormStatus } from 'react-dom';
import { ArrowRight, CheckCircle2, Mail, MessageCircle, Phone, User, Users } from 'lucide-react';
import type { CarRequestState } from '../../app/actions/carRequest';
import { CONTACT } from '../../lib/contact';
import type { Search } from '../../lib/availabilitySearch';
import { FieldWrapper } from '../booking/shared';

/* ─────────────────────────────────────────────────────────────
   REQUEST DETAILS — the only place the site asks who you are.
   Shown after the visitor has chosen a car (or, for airport
   pickups and when live availability is off, after the search).
   Sends a request, not a booking: the team calls back.
   ───────────────────────────────────────────────────────────── */

/** The server action that sends the request (app/actions/carRequest.ts), passed down from the page. */
export type SendRequest = (prev: CarRequestState, formData: FormData) => Promise<CarRequestState>;

export interface ChosenCar {
  groupKey: string;
  label: string;
  total: number | null;
}

const initial: CarRequestState = {};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="group relative w-full inline-flex items-center justify-center gap-2 h-[52px] px-6 text-xs font-semibold uppercase tracking-[0.16em] text-on-accent rounded-lg overflow-hidden transition-all duration-300 ease-lux hover:-translate-y-0.5 disabled:opacity-70 disabled:hover:translate-y-0"
      style={{
        backgroundImage:
          'linear-gradient(135deg, rgb(var(--cta-from)) 0%, rgb(var(--cta-mid)) 45%, rgb(var(--cta-to)) 100%)',
        boxShadow: '0 1px 2px rgb(var(--accent-600) / 0.20), 0 8px 28px rgb(var(--accent-500) / 0.32)',
      }}
    >
      {pending ? 'Sending…' : 'Send request'}
      {!pending && (
        <ArrowRight size={15} strokeWidth={2.5} className="transition-transform duration-300 ease-lux group-hover:translate-x-1" />
      )}
    </button>
  );
}

function FieldError({ errors }: { errors?: string[] }) {
  if (!errors?.length) return null;
  return <p className="mt-1.5 text-xs text-red-600">{errors[0]}</p>;
}

export function RequestDetailsForm({
  search,
  car,
  send,
  focusFirst = false,
}: {
  search: Search;
  car?: ChosenCar | null;
  send: SendRequest;
  /** Put the cursor in the name box at once (the car sheet does; whole pages don't, so phones don't pop the keyboard). */
  focusFirst?: boolean;
}) {
  const [state, action] = useFormState(send, initial);
  const err = state.errors ?? {};
  const selfDrive = search.service === 'Self-drive';

  if (state.success) {
    const wa = `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(
      `Hello Royride, I just sent a request on your website.\n\n${state.summary ?? ''}`,
    )}`;
    return (
      <div className="text-center py-4" role="status">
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

  return (
    <form action={action} noValidate>
      <input type="hidden" name="service" value={search.service} />
      <input type="hidden" name="place" value={search.place} />
      <input type="hidden" name="from" value={search.from} />
      <input type="hidden" name="ft" value={search.fromTime} />
      {search.to && <input type="hidden" name="to" value={search.to} />}
      {search.toTime && <input type="hidden" name="tt" value={search.toTime} />}
      {search.flight && <input type="hidden" name="flight" value={search.flight} />}
      {car && (
        <>
          <input type="hidden" name="groupKey" value={car.groupKey} />
          <input type="hidden" name="carLabel" value={car.label} />
          {car.total != null && <input type="hidden" name="quotedTotal" value={Math.round(car.total)} />}
        </>
      )}

      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <FieldWrapper label="Your name" icon={<User size={14} />}>
            <input
              name="name"
              type="text"
              autoComplete="name"
              className="booking-input"
              aria-invalid={Boolean(err.name)}
              autoFocus={focusFirst}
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
              className="booking-input"
              aria-invalid={Boolean(err.phone)}
            />
            <FieldError errors={err.phone} />
          </FieldWrapper>
        </div>

        <FieldWrapper label="Email (optional)" icon={<Mail size={14} />}>
          <input
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            className="booking-input"
            aria-invalid={Boolean(err.email)}
          />
          <FieldError errors={err.email} />
        </FieldWrapper>

        {selfDrive && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <FieldWrapper label="Emergency contact (optional)" icon={<Users size={14} />}>
              <input
                name="emergencyName"
                type="text"
                autoComplete="off"
                placeholder="Their name"
                className="booking-input"
                aria-invalid={Boolean(err.emergencyName)}
              />
              <FieldError errors={err.emergencyName} />
            </FieldWrapper>
            <FieldWrapper label="Their phone" icon={<Phone size={14} />}>
              <input
                name="emergencyPhone"
                type="tel"
                inputMode="tel"
                autoComplete="off"
                placeholder="07xx xxx xxx"
                className="booking-input"
                aria-invalid={Boolean(err.emergencyPhone)}
              />
              <FieldError errors={err.emergencyPhone} />
            </FieldWrapper>
          </div>
        )}

        <FieldWrapper label="Anything we should know? (optional)" icon={<MessageCircle size={14} />}>
          <textarea
            name="message"
            rows={2}
            maxLength={1000}
            className="booking-input !h-auto py-3 resize-none"
            aria-invalid={Boolean(err.message)}
          />
          <FieldError errors={err.message} />
        </FieldWrapper>

        {/* Honeypot: hidden from people, filled by bots */}
        <div aria-hidden="true" className="absolute -left-[9999px] h-0 overflow-hidden">
          <label>
            Company
            <input name="company" type="text" tabIndex={-1} autoComplete="off" />
          </label>
        </div>

        {(state.message || err.from || err.ft || err.fromTime || err.to || err.toTime) && !state.success && (
          <p className="text-sm text-red-600">
            {state.message ?? err.from?.[0] ?? err.ft?.[0] ?? err.fromTime?.[0] ?? err.to?.[0] ?? err.toTime?.[0]}
          </p>
        )}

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
