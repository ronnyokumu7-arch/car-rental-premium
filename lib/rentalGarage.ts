/* ─────────────────────────────────────────────────────────────
   RENTAL GARAGE — the live fleet, read from the app.

   Server only. The website's server calls the app with this
   agency's website key (X-Site-Key); the browser never sees it.
   Set both on Vercel:
     RENTAL_GARAGE_API_URL   e.g. https://<backend>/api/v1
     RENTAL_GARAGE_SITE_KEY  made in the app: Website → Connect

   Until both are set (or if the app can't be reached) every
   function returns null, and the site falls back to taking a
   request by email, as before.
   ───────────────────────────────────────────────────────────── */

export type SiteService = 'self_drive' | 'with_driver' | 'airport_pickup';

export interface FleetGroup {
  key: string;
  make: string;
  model: string;
  seats: number;
  body_type: string;
  body_types: string[];
  year_from: number;
  year_to: number;
  transmissions: string[];
  fuel_types: string[];
  units: number;
  daily_rate_from: number | null;
  monthly_rate_from: number | null;
  chauffeur_daily_rate_from: number | null;
  deposit_from: number | null;
  airport_transfer: boolean;
  features: string[];
  photo_ids: number[];
}

export interface Fleet {
  total_cars: number;
  groups: FleetGroup[];
  updated_at: string;
}

export type AvailabilityState = 'available' | 'last_one' | 'fully_booked';

export interface GroupAvailability {
  key: string;
  units: number;
  available: number;
  state: AvailabilityState;
  daily_rate: number | null;
  total: number | null;
  next_free_at: string | null;
}

export interface Availability {
  pickup_at: string;
  return_at: string;
  days: number;
  available_cars: number;
  groups: GroupAvailability[];
}

export interface EnquiryBody {
  service: SiteService;
  group_key?: string;
  pickup_place: string;
  pickup_at: string;
  return_at?: string;
  flight?: string;
  quoted_total?: number;
  full_name: string;
  phone: string;
  email?: string;
  emergency_name?: string;
  emergency_phone?: string;
  message?: string;
  customer_ip?: string;
}

function settings(): { base: string; key: string } | null {
  const base = process.env.RENTAL_GARAGE_API_URL?.trim().replace(/\/+$/, '');
  const key = process.env.RENTAL_GARAGE_SITE_KEY?.trim();
  return base && key ? { base, key } : null;
}

/** True when the site is set up to read the live fleet. */
export function isConnected(): boolean {
  return settings() !== null;
}

async function call<T>(path: string, init: RequestInit & { next?: { revalidate?: number } } = {}): Promise<T | null> {
  const s = settings();
  if (!s) return null;
  try {
    const res = await fetch(`${s.base}${path}`, {
      ...init,
      headers: { ...(init.headers ?? {}), 'X-Site-Key': s.key, Accept: 'application/json' },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) {
      console.error(`Rental Garage ${path.split('?')[0]}: ${res.status}`);
      return null;
    }
    return (await res.json()) as T;
  } catch (err) {
    console.error(`Rental Garage ${path.split('?')[0]} failed:`, err);
    return null;
  }
}

/** The listed cars, one entry per make + model + seats. Cached for a minute. */
export function getFleet(): Promise<Fleet | null> {
  return call<Fleet>('/site/fleet', { next: { revalidate: 60 } });
}

/** How many cars of each group are free for these times. Never cached. */
export function getAvailability(pickupAt: string, returnAt: string): Promise<Availability | null> {
  const q = new URLSearchParams({ pickup_at: pickupAt, return_at: returnAt });
  return call<Availability>(`/site/availability?${q}`, { cache: 'no-store' });
}

/** Sends a customer's request to the agency's Website inbox. True when it was saved. */
export async function sendEnquiry(body: EnquiryBody): Promise<boolean> {
  const out = await call<{ received?: boolean }>('/site/enquiries', {
    method: 'POST',
    cache: 'no-store',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  return Boolean(out?.received);
}

/** A listed car's photo as bytes, fetched without passing the key on to the photo store. */
export async function getPhoto(photoId: number): Promise<Response | null> {
  const s = settings();
  if (!s) return null;
  try {
    const first = await fetch(`${s.base}/site/photos/${photoId}`, {
      headers: { 'X-Site-Key': s.key },
      redirect: 'manual',
      cache: 'no-store',
      signal: AbortSignal.timeout(8000),
    });
    if (first.status >= 300 && first.status < 400) {
      const where = first.headers.get('location');
      if (!where) return null;
      const photo = await fetch(where, { cache: 'no-store', signal: AbortSignal.timeout(10000) });
      return photo.ok ? photo : null;
    }
    return first.ok ? first : null;
  } catch (err) {
    console.error('Rental Garage photo failed:', err);
    return null;
  }
}
