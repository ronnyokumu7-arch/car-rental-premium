import type { Metadata } from 'next';
import { MessageCircle, Phone } from 'lucide-react';
import { AvailabilitySearchForm } from '../../components/booking/AvailabilitySearchForm';
import { AvailabilityResults, type ResultItem } from '../../components/availability/AvailabilityResults';
import { RequestDetailsForm } from '../../components/availability/RequestDetailsForm';
import { buildPageMetadata } from '../../lib/metadata';
import { submitCarRequest } from '../actions/carRequest';
import { BRAND } from '../../lib/constants';
import { CONTACT } from '../../lib/contact';
import {
  BODY_TYPES_FOR,
  BODY_TYPE_LABEL,
  hireDays,
  nairobiMoment,
  readSearch,
  searchProblem,
  dateTimeLabel,
  type Search,
} from '../../lib/availabilitySearch';
import { getAvailability, getFleet, type Availability, type Fleet } from '../../lib/rentalGarage';

/* ─────────────────────────────────────────────────────────────
   AVAILABILITY — /availability?service=…&place=…&from=…&to=…

   What's free for the visitor's dates, straight from the app.
   No details asked until they choose a car.
     • Airport pickups skip the cars and go to the details step.
     • If the site isn't connected to the app (or it can't be
       reached), the visitor leaves details and we check for them.
   ───────────────────────────────────────────────────────────── */

export const dynamic = 'force-dynamic';

export const metadata: Metadata = buildPageMetadata({
  title: 'Cars available for your dates',
  description: 'See which Royride cars are free for your dates in Nairobi, with the price for your whole hire.',
  path: '/availability',
  noIndex: true,
});

const STATE_ORDER = { available: 0, last_one: 1, fully_booked: 2 } as const;

function buildItems(fleet: Fleet, availability: Availability): ResultItem[] {
  const byKey = new Map(availability.groups.map((g) => [g.key, g]));
  const items: ResultItem[] = [];
  for (const g of fleet.groups) {
    const a = byKey.get(g.key);
    if (!a) continue;
    items.push({
      key: g.key,
      make: g.make,
      model: g.model,
      seats: g.seats,
      bodyType: BODY_TYPE_LABEL[g.body_type] ?? g.body_type,
      years: g.year_from === g.year_to ? String(g.year_from) : `${g.year_from}–${g.year_to}`,
      transmissions: g.transmissions,
      fuelTypes: g.fuel_types,
      units: a.units,
      available: a.available,
      state: a.state,
      dailyRate: a.daily_rate ?? g.daily_rate_from,
      total: a.total,
      chauffeurFrom: g.chauffeur_daily_rate_from,
      nextFreeAt: a.next_free_at,
      photoId: g.photo_ids[0] ?? null,
    });
  }
  return items.sort(
    (x, y) =>
      STATE_ORDER[x.state] - STATE_ORDER[y.state] || (x.dailyRate ?? Infinity) - (y.dailyRate ?? Infinity),
  );
}

function bodyTypesOf(fleet: Fleet, key: string): string[] {
  return fleet.groups.find((g) => g.key === key)?.body_types ?? [];
}

export default async function AvailabilityPage({
  searchParams,
}: {
  searchParams: Record<string, string | string[] | undefined>;
}) {
  const search = readSearch(searchParams);
  const problem = searchProblem(search);
  const airport = search.service === 'Airport pickup';
  let days = problem || airport ? 0 : hireDays(search);

  let fleet: Fleet | null = null;
  let availability: Availability | null = null;
  if (!problem && !airport) {
    [fleet, availability] = await Promise.all([
      getFleet(),
      getAvailability(nairobiMoment(search.from, search.fromTime), nairobiMoment(search.to, search.toTime)),
    ]);
  }

  let items: ResultItem[] = [];
  let typeMissing = false;
  if (fleet && availability) {
    items = buildItems(fleet, availability);
    const wanted = BODY_TYPES_FOR[search.type];
    if (wanted) {
      const matching = items.filter((i) => bodyTypesOf(fleet!, i.key).some((b) => wanted.includes(b)));
      if (matching.length) items = matching;
      else typeMissing = true;
    }
  }
  const live = Boolean(fleet && availability);
  if (availability) days = availability.days; // the app's count, the one the prices use
  const free = items.reduce((n, i) => n + i.available, 0);

  return (
    <main className="min-h-screen bg-background">
      {/* ═════ Header ═════ */}
      <section className="relative bg-obsidian-950 pt-32 lg:pt-40 pb-12 lg:pb-16 px-6 lg:px-8 xl:px-12 overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            background: 'radial-gradient(ellipse 900px 600px at 80% 10%, rgb(var(--accent-500) / 0.20) 0%, transparent 55%)',
          }}
        />
        <div
          aria-hidden="true"
          className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-copper-500/25 to-transparent"
        />
        <div className="relative max-w-site mx-auto">
          <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-copper-300 mb-4">
            {airport ? 'Airport pickup' : problem ? 'Check availability' : `Pickup at ${search.placeLabel}`}
          </p>
          <h1 className="font-display text-white leading-[1.05] tracking-[-0.025em] text-[clamp(2.1rem,5vw,3.75rem)] max-w-4xl">
            <Headline search={search} problem={Boolean(problem)} live={live} free={free} airport={airport} />
          </h1>
          {!problem && !airport && (
            <p className="mt-4 text-base lg:text-lg text-white/65 font-light tabular-nums">
              {dateTimeLabel(search.from, search.fromTime)} → {dateTimeLabel(search.to, search.toTime)} · {days}{' '}
              {days === 1 ? 'day' : 'days'}
            </p>
          )}
        </div>
      </section>

      {/* ═════ Body ═════ */}
      <section className="px-6 lg:px-8 xl:px-12 py-10 lg:py-16">
        <div className="max-w-site mx-auto grid grid-cols-1 lg:grid-cols-[360px_minmax(0,1fr)] gap-8 lg:gap-12 items-start">
          {/* The search, ready to change */}
          <aside className="lg:sticky lg:top-28">
            <details className="group lg:hidden bg-surface border border-border rounded-2xl max-sm:-mx-4" open={Boolean(problem)}>
              <summary className="flex items-center justify-between px-5 max-sm:px-[15px] h-14 cursor-pointer list-none text-[12px] font-semibold uppercase tracking-[0.14em] text-ink">
                Change search
                <span className="text-copper-600 transition-transform group-open:rotate-45 text-lg leading-none">+</span>
              </summary>
              <div className="px-5 max-sm:px-[15px] pb-6">
                <AvailabilitySearchForm key={JSON.stringify(search)} initial={search} submitLabel="Search again" footnote={null} />
              </div>
            </details>
            <div className="hidden lg:block bg-surface border border-border rounded-2xl p-7 shadow-[0_12px_40px_rgba(14,14,16,0.06)]">
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-copper-600 mb-5">Your search</p>
              <AvailabilitySearchForm key={JSON.stringify(search)} initial={search} submitLabel="Search again" footnote={null} />
            </div>
          </aside>

          <div className="min-w-0">
            {problem ? (
              <Notice title="Let's fix the dates">{problem.message} Change them in the search and try again.</Notice>
            ) : airport ? (
              <DetailsCard
                title="Who are we picking up?"
                text="Tell us how to reach you. We'll confirm the car and driver, and the price, when we call you back."
                search={search}
              />
            ) : !live ? (
              <DetailsCard
                title="We'll check for you"
                text="Leave your name and phone and we'll call you back within 2 hours with what's free for your dates and the price."
                search={search}
              />
            ) : items.length === 0 ? (
              <DetailsCard
                title="No cars listed yet"
                text="Leave your name and phone and we'll call you back with what we can offer for your dates."
                search={search}
              />
            ) : (
              <>
                {typeMissing && (
                  <Notice title={`No ${search.type.toLowerCase()} in the fleet right now`}>
                    Here&apos;s everything else we have for your dates.
                  </Notice>
                )}
                {free === 0 && (
                  <Notice title="Everything is booked for these dates">
                    Each car shows when it&apos;s free again. Ask about one and we&apos;ll call you if a car frees up, or try other dates.
                  </Notice>
                )}
                <AvailabilityResults search={search} days={days} items={items} send={submitCarRequest} />
                <Legend />
              </>
            )}

            <TalkToUs />
          </div>
        </div>
      </section>
    </main>
  );
}

function Headline({
  search,
  problem,
  live,
  free,
  airport,
}: {
  search: Search;
  problem: boolean;
  live: boolean;
  free: number;
  airport: boolean;
}) {
  if (problem) return <>Check your dates.</>;
  if (airport) return <>Airport pickup on {dateTimeLabel(search.from, search.fromTime)}.</>;
  if (!live) return <>Let&apos;s find you a car.</>;
  if (free === 0) return <>Fully booked for these dates.</>;
  return (
    <>
      {free} {free === 1 ? 'car' : 'cars'} <span className="font-light text-copper-200">free for your dates.</span>
    </>
  );
}

function Notice({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mb-6 rounded-2xl border border-copper-200 bg-copper-50 px-5 py-4 max-sm:-mx-4 max-sm:px-[15px]">
      <p className="text-sm font-semibold text-ink">{title}</p>
      <p className="mt-1 text-sm text-ink-muted">{children}</p>
    </div>
  );
}

function DetailsCard({ title, text, search }: { title: string; text: string; search: Search }) {
  return (
    <div className="relative max-w-2xl bg-surface border border-border rounded-2xl overflow-hidden max-sm:-mx-4 shadow-[0_12px_40px_rgba(14,14,16,0.06)]">
      <div className="absolute top-0 inset-x-0 h-[3px] bg-gradient-to-r from-copper-300 via-copper-500 to-copper-700" aria-hidden="true" />
      <div className="px-6 max-sm:px-[15px] sm:px-8 pt-8 pb-2">
        <p className="font-display text-2xl lg:text-3xl text-ink tracking-[-0.015em]">{title}</p>
        <p className="mt-2 text-sm text-ink-muted leading-relaxed">{text}</p>
      </div>
      <div className="px-6 max-sm:px-[15px] sm:px-8 py-6">
        <RequestDetailsForm search={search} send={submitCarRequest} />
      </div>
    </div>
  );
}

function Legend() {
  return (
    <ul className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-[12px] text-ink-muted" aria-label="What the colours mean">
      <li className="inline-flex items-center gap-2">
        <span className="h-1.5 w-5 rounded-full bg-emerald-500" aria-hidden="true" />
        Free for your dates
      </li>
      <li className="inline-flex items-center gap-2">
        <span className="h-1.5 w-5 rounded-full bg-amber-500" aria-hidden="true" />
        Last one left
      </li>
      <li className="inline-flex items-center gap-2">
        <span className="h-1.5 w-5 rounded-full bg-obsidian-100" aria-hidden="true" />
        Booked
      </li>
      <li className="text-ink-subtle">Updated live from our fleet</li>
    </ul>
  );
}

function TalkToUs() {
  const whatsapp = `https://wa.me/${CONTACT.whatsapp}`;
  return (
    <div className="mt-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-border bg-surface-sunken/60 px-6 py-5 max-sm:-mx-4 max-sm:px-[15px]">
      <p className="text-sm text-ink-muted">Prefer to talk to someone?</p>
      <div className="flex items-center gap-5 text-sm">
        <a
          href={`tel:${BRAND.phones[0].replace(/\s/g, '')}`}
          className="inline-flex items-center gap-1.5 text-ink hover:text-copper-600 transition-colors tabular-nums"
        >
          <Phone size={14} aria-hidden="true" />
          {BRAND.phones[0]}
        </a>
        <a
          href={whatsapp}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-ink hover:text-copper-600 transition-colors"
        >
          <MessageCircle size={14} aria-hidden="true" />
          WhatsApp
        </a>
      </div>
    </div>
  );
}
