/* ─────────────────────────────────────────────────────────────
   AVAILABILITY SEARCH — what the hero box sends to /availability.

   The search is a plain link, so it can be shared, reloaded and
   works without JavaScript:
     /availability?service=self-drive&place=utawala-office
                  &from=2027-01-05&to=2027-01-08&type=SUV
   No name or phone: those are asked only when the visitor
   chooses a car.
   ───────────────────────────────────────────────────────────── */

import { REQUEST_CAR_TYPES, type RequestService } from './carRequest';
import { LOCATIONS } from './locations';
import type { SiteService } from './rentalGarage';

export const SERVICE_SLUGS: Record<RequestService, string> = {
  'Self-drive': 'self-drive',
  'With a driver': 'with-driver',
  'Airport pickup': 'airport',
};

export const SERVICE_FOR_APP: Record<RequestService, SiteService> = {
  'Self-drive': 'self_drive',
  'With a driver': 'with_driver',
  'Airport pickup': 'airport_pickup',
};

/** The site's car types and the app's body types they cover. "Any" covers every car. */
export const BODY_TYPES_FOR: Record<string, string[]> = {
  SUV: ['suv'],
  Crossover: ['mid_suv'],
  Sedan: ['sedan'],
  Wagon: ['station_wagon'],
  Hatchback: ['hatchback'],
  Van: ['van', 'minibus'],
};

export const BODY_TYPE_LABEL: Record<string, string> = {
  hatchback: 'Hatchback',
  sedan: 'Sedan',
  station_wagon: 'Wagon',
  mid_suv: 'Crossover',
  suv: 'SUV',
  pickup: 'Pickup',
  van: 'Van',
  minibus: 'Minibus',
  coupe: 'Coupe',
  convertible: 'Convertible',
};

/** Cars are handed over and returned at this time of day (Nairobi) unless agreed otherwise. */
export const HANDOVER_TIME = '10:00';

const isoDate = /^\d{4}-\d{2}-\d{2}$/;

export interface Search {
  service: RequestService;
  place: string;
  placeLabel: string;
  from: string;
  to: string;
  type: string;
  flight: string;
}

export type SearchProblem = { field: 'from' | 'to' | 'place'; message: string };

function first(v: string | string[] | undefined): string {
  return (Array.isArray(v) ? v[0] : v)?.trim() ?? '';
}

/** Today's date in Nairobi, as YYYY-MM-DD. */
export function nairobiToday(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Nairobi' }).format(new Date());
}

/** A Nairobi date + time as an ISO moment the app understands. */
export function nairobiMoment(date: string, time = HANDOVER_TIME): string {
  return `${date}T${time}:00+03:00`;
}

export function placeLabel(value: string): string {
  return LOCATIONS.find((l) => l.value === value)?.label ?? value;
}

/** Reads /availability's query. Unknown values fall back to the defaults. */
export function readSearch(q: Record<string, string | string[] | undefined>): Search {
  const slug = first(q.service);
  const service =
    (Object.keys(SERVICE_SLUGS) as RequestService[]).find((s) => SERVICE_SLUGS[s] === slug) ?? 'Self-drive';
  const rawPlace = first(q.place);
  const place = LOCATIONS.some((l) => l.value === rawPlace)
    ? rawPlace
    : service === 'Airport pickup'
      ? 'jkia'
      : 'utawala-office';
  const rawType = first(q.type);
  const type = (REQUEST_CAR_TYPES as readonly string[]).includes(rawType) ? rawType : 'Any';
  const from = first(q.from);
  const to = first(q.to);
  return {
    service,
    place,
    placeLabel: placeLabel(place),
    from: isoDate.test(from) ? from : '',
    to: isoDate.test(to) ? to : '',
    type,
    flight: first(q.flight).slice(0, 20),
  };
}

/** What's wrong with a search's dates, if anything. */
export function searchProblem(s: Search): SearchProblem | null {
  const today = nairobiToday();
  if (!s.from) return { field: 'from', message: 'Choose a pickup date.' };
  if (s.from < today) return { field: 'from', message: 'The pickup date is in the past.' };
  if (s.service === 'Airport pickup') return null;
  if (!s.to) return { field: 'to', message: 'Choose a return date.' };
  if (s.to <= s.from) return { field: 'to', message: 'The return date must be after the pickup date.' };
  const days = hireDays(s.from, s.to);
  if (days > 366) return { field: 'to', message: 'Hires can be up to 12 months long.' };
  const ahead = (Date.parse(s.from) - Date.parse(today)) / 86_400_000;
  if (ahead > 365) return { field: 'from', message: 'Choose a pickup within the next 12 months.' };
  return null;
}

export function hireDays(from: string, to: string): number {
  return Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000);
}

export function searchHref(s: Pick<Search, 'service' | 'place' | 'from' | 'to' | 'type' | 'flight'>): string {
  const q = new URLSearchParams({ service: SERVICE_SLUGS[s.service], place: s.place, from: s.from });
  if (s.service === 'Airport pickup') {
    if (s.flight) q.set('flight', s.flight);
  } else {
    q.set('to', s.to);
    if (s.type && s.type !== 'Any') q.set('type', s.type);
  }
  return `/availability?${q}`;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "Mon 5 Jan" in Nairobi time. Built by hand so the server and the browser write it the same way. */
export function shortDate(iso: string): string {
  const d = new Date(iso.length === 10 ? `${iso}T12:00:00+03:00` : iso);
  if (Number.isNaN(d.getTime())) return iso;
  const n = new Date(d.getTime() + 3 * 3_600_000); // Nairobi is UTC+3 all year
  return `${WEEKDAYS[n.getUTCDay()]} ${n.getUTCDate()} ${MONTHS[n.getUTCMonth()]}`;
}

/** "KES 42,000" — grouped by hand for the same reason. */
export function kes(amount: number): string {
  return `KES ${String(Math.round(amount)).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;
}
