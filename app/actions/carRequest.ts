'use server';

import { z } from 'zod';
import { Resend } from 'resend';
import { BRAND } from '../../lib/constants';
import { LOCATIONS } from '../../lib/locations';
import { REQUEST_CAR_TYPES, REQUEST_SERVICES } from '../../lib/carRequest';
import { ACCENT } from '@/lib/brand/palettes';

/* ─────────────────────────────────────────────────────────────
   CAR REQUEST — server action for the hero booking box.

   Collects a request (not a booking): service, place, dates,
   car type, name and phone. Validates, then emails it to the
   team via Resend — the same delivery as the contact form.
   The visitor is told we'll call back; they can also continue
   on WhatsApp with the request already typed.
   ───────────────────────────────────────────────────────────── */

/** Created per request, so a missing key shows a message instead of crashing the form. */
function mailer(): Resend | null {
  const key = process.env.RESEND_API_KEY;
  return key ? new Resend(key) : null;
}

const FROM_EMAIL = `Royride Website <sales@royride.com>`;

/* ⚠️ Same inbox as the contact form (app/actions/contact.ts).
   Change both together once carhire@royride.com is live. */
const DESTINATION_EMAIL = 'ronnyokumu7@gmail.com';

const isoDate = /^\d{4}-\d{2}-\d{2}$/;

const requestSchema = z
  .object({
    service: z.enum(REQUEST_SERVICES, { error: 'Please choose a service' }),
    location: z.string().trim().min(1, 'Please choose a pickup place'),
    pickupDate: z.string().regex(isoDate, 'Please choose a pickup date'),
    returnDate: z.string().optional(),
    flight: z.string().trim().max(20, 'Flight number is too long').optional(),
    carType: z.enum(REQUEST_CAR_TYPES).optional(),
    name: z
      .string()
      .trim()
      .min(2, 'Please enter your name')
      .max(100, 'Name is too long'),
    phone: z
      .string()
      .trim()
      .min(9, 'Please enter a valid phone number')
      .max(20, 'Phone number is too long')
      .regex(/^[0-9+\s()-]+$/, 'Please enter a valid phone number'),
    /** Honeypot — real visitors never see or fill this. */
    company: z.string().max(0).optional(),
  })
  .superRefine((d, ctx) => {
    const today = new Date().toISOString().split('T')[0];
    if (d.pickupDate < today) {
      ctx.addIssue({ code: 'custom', path: ['pickupDate'], message: 'Pickup date is in the past' });
    }
    if (d.service !== 'Airport pickup') {
      if (!d.returnDate || !isoDate.test(d.returnDate)) {
        ctx.addIssue({ code: 'custom', path: ['returnDate'], message: 'Please choose a return date' });
      } else if (d.returnDate <= d.pickupDate) {
        ctx.addIssue({
          code: 'custom',
          path: ['returnDate'],
          message: 'Return date must be after pickup',
        });
      }
    }
  });

export type CarRequestState = {
  success?: boolean;
  message?: string;
  /** Request summary, used to prefill the WhatsApp follow-up. */
  summary?: string;
  errors?: Record<string, string[]>;
  fields?: Record<string, string>;
};

function esc(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function niceDate(iso: string): string {
  const d = new Date(`${iso}T00:00:00`);
  return Number.isNaN(d.getTime())
    ? iso
    : d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
}

function days(pickup: string, ret: string): number {
  return Math.round((new Date(ret).getTime() - new Date(pickup).getTime()) / 86_400_000);
}

export async function submitCarRequest(
  _prev: CarRequestState,
  formData: FormData
): Promise<CarRequestState> {
  const raw = {
    service: (formData.get('service') as string) || '',
    location: (formData.get('location') as string) || '',
    pickupDate: (formData.get('pickupDate') as string) || '',
    returnDate: (formData.get('returnDate') as string) || '',
    flight: (formData.get('flight') as string) || '',
    carType: (formData.get('carType') as string) || 'Any',
    name: (formData.get('name') as string) || '',
    phone: (formData.get('phone') as string) || '',
    company: (formData.get('company') as string) || '',
  };

  const parsed = requestSchema.safeParse(raw);
  if (!parsed.success) {
    // A filled honeypot is a bot: pretend success, send nothing.
    if (raw.company) return { success: true, message: 'Thank you.' };
    return {
      success: false,
      errors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
      fields: raw,
    };
  }

  const d = parsed.data;
  const airport = d.service === 'Airport pickup';
  const place = LOCATIONS.find((l) => l.value === d.location)?.label ?? d.location;
  const when = airport
    ? `${niceDate(d.pickupDate)}${d.flight ? ` · flight ${d.flight}` : ''}`
    : `${niceDate(d.pickupDate)} → ${niceDate(d.returnDate!)} (${days(d.pickupDate, d.returnDate!)} days)`;
  const car = d.carType && d.carType !== 'Any' ? d.carType : 'Any car';

  const rows: [string, string][] = [
    ['Name', d.name],
    ['Phone', d.phone],
    ['Service', d.service],
    [airport ? 'Pickup from' : 'Pickup place', place],
    [airport ? 'Arrival' : 'Dates', when],
    ...(airport ? [] : ([['Car type', car]] as [string, string][])),
  ];

  const summary = [
    `${d.service} request`,
    `${airport ? 'Arrival' : 'Dates'}: ${when}`,
    `Pickup: ${place}`,
    ...(airport ? [] : [`Car: ${car}`]),
    `Name: ${d.name}`,
  ].join('\n');

  const resend = mailer();
  if (!resend) {
    console.error('Car request: RESEND_API_KEY is not set');
    return {
      success: false,
      message: `We couldn't send your request. Please try again, or call us on ${BRAND.phones[0]}.`,
      fields: raw,
    };
  }

  try {
    const { error } = await resend.emails.send({
      from: FROM_EMAIL,
      to: [DESTINATION_EMAIL],
      subject: `Car request: ${d.service} · ${niceDate(d.pickupDate)} — ${d.name}`,
      html: `
        <div style="font-family: system-ui, -apple-system, 'Segoe UI', sans-serif; max-width: 600px; margin: 0 auto; padding: 32px 24px; color: #0E0E10; background: #FCFBF8;">
          <div style="height: 4px; background: linear-gradient(90deg, ${ACCENT[400]}, ${ACCENT[500]}, ${ACCENT[600]}); border-radius: 2px; margin-bottom: 32px;"></div>
          <div style="border-left: 3px solid ${ACCENT[500]}; padding-left: 16px; margin-bottom: 28px;">
            <h1 style="font-size: 22px; margin: 0 0 6px; color: #070708; font-weight: 600;">New car request</h1>
            <p style="font-size: 11px; color: #71717A; margin: 0; text-transform: uppercase; letter-spacing: 1.5px;">
              ${BRAND.fullName} · call back within 2 hours
            </p>
          </div>
          <table style="width: 100%; border-collapse: collapse; margin-bottom: 28px;">
            ${rows
              .map(
                ([k, v]) => `
              <tr>
                <td style="padding: 12px 0; font-weight: 600; width: 130px; color: #3F3F46; font-size: 13px; border-bottom: 1px solid #EFEAE0;">${esc(k)}</td>
                <td style="padding: 12px 0; font-size: 14px; border-bottom: 1px solid #EFEAE0;">${
                  k === 'Phone'
                    ? `<a href="tel:${esc(v.replace(/\s/g, ''))}" style="color: ${ACCENT[500]}; text-decoration: none; font-weight: 500;">${esc(v)}</a>`
                    : esc(v)
                }</td>
              </tr>`
              )
              .join('')}
          </table>
          <p style="font-size: 11px; color: #A1A1AA; margin: 0; padding-top: 20px; border-top: 1px solid #EFEAE0;">
            Sent from the royride.com booking box ·
            ${new Date().toLocaleString('en-KE', { timeZone: 'Africa/Nairobi' })} EAT
          </p>
        </div>
      `,
    });

    if (error) {
      console.error('Resend error:', error);
      return {
        success: false,
        message: `We couldn't send your request. Please try again, or call us on ${BRAND.phones[0]}.`,
        fields: raw,
      };
    }
  } catch (err) {
    console.error('Car request error:', err);
    return {
      success: false,
      message: `Network error. Please try again, or call us on ${BRAND.phones[0]}.`,
      fields: raw,
    };
  }

  return {
    success: true,
    message: `Thank you, ${d.name.split(' ')[0]}. We've got your request and will call you on ${d.phone} within 2 hours during business hours.`,
    summary,
  };
}
