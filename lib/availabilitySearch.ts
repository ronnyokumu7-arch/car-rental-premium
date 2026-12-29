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

const isoDate = /^\d{4}-\d{2}-\d{2}$/;
const clockTime = /^([01]\d|2[0-3]):[0-5]\d$/;

/** "14:30" → "2:30 pm" */
export function timeLabel(t: string): string {
  const [h, m] = t.split(':').map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`;
}

/** Every half hour of the day. Cars are handed over at any time, so the visitor chooses. */
export const TIME_OPTIONS: { value: string; label: string }[] = Array.from({ length: 48 }, (_, i) => {
  const value = `${String(Math.floor(i / 2)).padStart(2, '0')}:${i % 2 ? '30' : '00'}`;
  return { value, label: timeLabel(value) };
});

export interface Search {
  service: RequestService;
  place: string;
  placeLabel: string;
  from: string;
  fromTime: string;
  to: string;
  toTime: string;
  type: string;
  flight: string;
}

export type SearchProblem = { field: 'from' | 'fromTime' | 'to' | 'toTime' | 'place'; message: string };

function first(v: string | string[] | undefined): string {
  return (Array.isArray(v) ? v[0] : v)?.trim() ?? '';
}

/** Today's date in Nairobi, as YYYY-MM-DD. */
export function nairobiToday(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Nairobi' }).format(new Date());
}

/** A Nairobi date + time as an ISO moment the app understands. */
export function nairobiMoment(date: string, time: string): string {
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
  const ft = first(q.ft);
  const tt = first(q.tt);
  return {
    service,
    place,
    placeLabel: placeLabel(place),
    from: isoDate.test(from) ? from : '',
    fromTime: clockTime.test(ft) ? ft : '',
    to: isoDate.test(to) ? to : '',
    toTime: clockTime.test(tt) ? tt : '',
    type,
    flight: first(q.flight).slice(0, 20),
  };
}

/** What's wrong with a search's dates and times, if anything. */
export function searchProblem(s: Search): SearchProblem | null {
  const airport = s.service === 'Airport pickup';
  if (!s.from) return { field: 'from', message: airport ? 'Choose your arrival date.' : 'Choose a pickup date.' };
  if (!s.fromTime) return { field: 'fromTime', message: airport ? 'Choose your arrival time.' : 'Choose a pickup time.' };
  const pickup = Date.parse(nairobiMoment(s.from, s.fromTime));
  if (pickup < Date.now() - 15 * 60_000) {
    return { field: s.from < nairobiToday() ? 'from' : 'fromTime', message: 'That time has already passed.' };
  }
  if ((pickup - Date.now()) / 86_400_000 > 365) {
    return { field: 'from', message: 'Choose a pickup within the next 12 months.' };
  }
  if (airport) return null;
  if (!s.to) return { field: 'to', message: 'Choose a return date.' };
  if (!s.toTime) return { field: 'toTime', message: 'Choose a return time.' };
  const ret = Date.parse(nairobiMoment(s.to, s.toTime));
  if (ret <= pickup) return { field: s.to < s.from ? 'to' : 'toTime', message: 'The return must be after the pickup.' };
  if (hireDays(s) > 366) return { field: 'to', message: 'Hires can be up to 12 months long.' };
  return null;
}

/** Days charged: every started 24 hours counts as a day (the app counts the same way). */
export function hireDays(s: Pick<Search, 'from' | 'fromTime' | 'to' | 'toTime'>): number {
  const ms = Date.parse(nairobiMoment(s.to, s.toTime)) - Date.parse(nairobiMoment(s.from, s.fromTime));
  return Number.isFinite(ms) ? Math.max(1, Math.ceil(ms / 86_400_000)) : 0;
}

export function searchHref(
  s: Pick<Search, 'service' | 'place' | 'from' | 'fromTime' | 'to' | 'toTime' | 'type' | 'flight'>,
): string {
  const q = new URLSearchParams({ service: SERVICE_SLUGS[s.service], place: s.place, from: s.from, ft: s.fromTime });
  if (s.service === 'Airport pickup') {
    if (s.flight) q.set('flight', s.flight);
  } else {
    q.set('to', s.to);
    q.set('tt', s.toTime);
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

/** "Tue 5 Jan, 2:30 pm" */
export function dateTimeLabel(date: string, time: string): string {
  return time ? `${shortDate(date)}, ${timeLabel(time)}` : shortDate(date);
}

/** "KES 42,000" — grouped by hand for the same reason. */
export function kes(amount: number): string {
  return `KES ${String(Math.round(amount)).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;
}
