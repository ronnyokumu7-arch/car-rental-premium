'use server';

import { headers } from 'next/headers';
import { z } from 'zod';
import { Resend } from 'resend';
import { BRAND } from '../../lib/constants';
import { REQUEST_SERVICES } from '../../lib/carRequest';
import {
  SERVICE_FOR_APP,
  hireDays,
  kes,
  nairobiMoment,
  placeLabel,
  searchProblem,
  timeLabel,
} from '../../lib/availabilitySearch';
import { sendEnquiry } from '../../lib/rentalGarage';
import { ACCENT } from '@/lib/brand/palettes';

/* ─────────────────────────────────────────────────────────────
   CAR REQUEST — the last step on /availability.

   The visitor has already seen what's free; now they leave a
   name and phone so the team can call back. Not a booking.
   Sent to the agency's Website inbox in the app (which alerts
   the admins). If the site isn't connected to the app yet, or
   the app can't be reached, it is emailed instead, as before.
   ───────────────────────────────────────────────────────────── */

function mailer(): Resend | null {
  const key = process.env.RESEND_API_KEY;
  return key ? new Resend(key) : null;
}

const FROM_EMAIL = `Royride Website <sales@royride.com>`;

/* ⚠️ Same inbox as the contact form (app/actions/contact.ts).
   Change both together once carhire@royride.com is live. */
const DESTINATION_EMAIL = 'ronnyokumu7@gmail.com';

const isoDate = /^\d{4}-\d{2}-\d{2}$/;
const clockTime = /^([01]\d|2[0-3]):[0-5]\d$/;
const phoneRule = z
  .string()
  .trim()
  .min(9, 'Please enter a valid phone number')
  .max(20, 'Phone number is too long')
  .regex(/^[0-9+\s()-]+$/, 'Please enter a valid phone number');

const requestSchema = z
  .object({
    service: z.enum(REQUEST_SERVICES, { error: 'Please choose a service' }),
    place: z.string().trim().min(1, 'Please choose a pickup place').max(80),
    from: z.string().regex(isoDate, 'Please choose a pickup date'),
    ft: z.string().regex(clockTime, 'Please choose a pickup time'),
    to: z.string().optional(),
    tt: z.string().optional(),
    flight: z.string().trim().max(20, 'Flight number is too long').optional(),
    groupKey: z.string().trim().max(160).optional(),
    carLabel: z.string().trim().max(120).optional(),
    quotedTotal: z.coerce.number().int().min(0).max(100_000_000).optional(),
    name: z.string().trim().min(2, 'Please enter your name').max(100, 'Name is too long'),
    phone: phoneRule,
    email: z.union([z.literal(''), z.string().trim().email('Please enter a valid email').max(160)]).optional(),
    emergencyName: z.string().trim().max(100, 'Name is too long').optional(),
    emergencyPhone: z.union([z.literal(''), phoneRule]).optional(),
    message: z.string().trim().max(1000, 'Please keep it under 1,000 characters').optional(),
    /** Honeypot — real visitors never see or fill this. */
    company: z.string().max(0).optional(),
  })
  .superRefine((d, ctx) => {
    // The same date and time rules as the search.
    const problem = searchProblem({
      service: d.service,
      place: d.place,
      placeLabel: '',
      from: d.from,
      fromTime: d.ft,
      to: d.to && isoDate.test(d.to) ? d.to : '',
      toTime: d.tt && clockTime.test(d.tt) ? d.tt : '',
      type: 'Any',
      flight: '',
    });
    if (problem) ctx.addIssue({ code: 'custom', path: [problem.field], message: problem.message });
  });

export type CarRequestState = {
  success?: boolean;
  message?: string;
  /** Request summary, used to prefill the WhatsApp follow-up. */
  summary?: string;
  errors?: Record<string, string[]>;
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
  const d = new Date(`${iso}T12:00:00+03:00`);
  return Number.isNaN(d.getTime())
    ? iso
    : d.toLocaleDateString('en-GB', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        timeZone: 'Africa/Nairobi',
      });
}

/** "jane wanjiru" → "Jane" */
function firstName(name: string): string {
  const first = name.trim().split(/\s+/)[0] ?? '';
  return first.charAt(0).toUpperCase() + first.slice(1).toLowerCase();
}

function str(formData: FormData, key: string): string {
  const v = formData.get(key);
  return typeof v === 'string' ? v : '';
}

/** The visitor's address as Vercel passed it on: used only to slow down floods of requests. */
function visitorAddress(): string | undefined {
  const h = headers();
  const ip = h.get('x-real-ip') || h.get('x-forwarded-for')?.split(',')[0];
  return ip?.trim().slice(0, 64) || undefined;
}

async function emailRequest(subject: string, rows: [string, string][]): Promise<boolean> {
  const resend = mailer();
  if (!resend) {
    console.error('Car request: RESEND_API_KEY is not set');
    return false;
  }
  try {
    const { error } = await resend.emails.send({
      from: FROM_EMAIL,
      to: [DESTINATION_EMAIL],
      subject,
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
                <td style="padding: 12px 0; font-weight: 600; width: 150px; color: #3F3F46; font-size: 13px; border-bottom: 1px solid #EFEAE0;">${esc(k)}</td>
                <td style="padding: 12px 0; font-size: 14px; border-bottom: 1px solid #EFEAE0;">${
                  /phone/i.test(k)
                    ? `<a href="tel:${esc(v.replace(/\s/g, ''))}" style="color: ${ACCENT[500]}; text-decoration: none; font-weight: 500;">${esc(v)}</a>`
                    : esc(v)
                }</td>
              </tr>`,
              )
              .join('')}
          </table>
          <p style="font-size: 11px; color: #A1A1AA; margin: 0; padding-top: 20px; border-top: 1px solid #EFEAE0;">
            Sent from royride.com ·
            ${new Date().toLocaleString('en-KE', { timeZone: 'Africa/Nairobi' })} EAT
          </p>
        </div>
      `,
    });
    if (error) {
      console.error('Resend error:', error);
      return false;
    }
    return true;
  } catch (err) {
    console.error('Car request email error:', err);
    return false;
  }
}

export async function submitCarRequest(_prev: CarRequestState, formData: FormData): Promise<CarRequestState> {
  const raw = {
    service: str(formData, 'service'),
    place: str(formData, 'place'),
    from: str(formData, 'from'),
    ft: str(formData, 'ft'),
    to: str(formData, 'to') || undefined,
    tt: str(formData, 'tt') || undefined,
    flight: str(formData, 'flight') || undefined,
    groupKey: str(formData, 'groupKey') || undefined,
    carLabel: str(formData, 'carLabel') || undefined,
    quotedTotal: str(formData, 'quotedTotal') || undefined,
    name: str(formData, 'name'),
    phone: str(formData, 'phone'),
    email: str(formData, 'email'),
    emergencyName: str(formData, 'emergencyName') || undefined,
    emergencyPhone: str(formData, 'emergencyPhone'),
    message: str(formData, 'message') || undefined,
    company: str(formData, 'company'),
  };

  const parsed = requestSchema.safeParse(raw);
  if (!parsed.success) {
    // A filled honeypot is a bot: pretend success, send nothing.
    if (raw.company) return { success: true, message: 'Thank you.' };
    return { success: false, errors: parsed.error.flatten().fieldErrors as Record<string, string[]> };
  }

  const d = parsed.data;
  const airport = d.service === 'Airport pickup';
  const place = placeLabel(d.place);
  const when = airport
    ? `${niceDate(d.from)}, ${timeLabel(d.ft)}${d.flight ? ` · flight ${d.flight}` : ''}`
    : `${niceDate(d.from)}, ${timeLabel(d.ft)} → ${niceDate(d.to!)}, ${timeLabel(d.tt!)} (${hireDays({
        from: d.from,
        fromTime: d.ft,
        to: d.to!,
        toTime: d.tt!,
      })} days)`;
  const car = d.carLabel || (airport ? '' : 'Any car');

  const saved = await sendEnquiry({
    service: SERVICE_FOR_APP[d.service],
    group_key: d.groupKey || undefined,
    pickup_place: place,
    pickup_at: nairobiMoment(d.from, d.ft),
    return_at: airport ? undefined : nairobiMoment(d.to!, d.tt!),
    flight: d.flight || undefined,
    quoted_total: d.quotedTotal,
    full_name: d.name,
    phone: d.phone,
    email: d.email || undefined,
    emergency_name: d.emergencyName || undefined,
    emergency_phone: d.emergencyPhone || undefined,
    message: d.message || undefined,
    customer_ip: visitorAddress(),
  });

  if (!saved) {
    const rows: [string, string][] = [
      ['Name', d.name],
      ['Phone', d.phone],
      ...(d.email ? ([['Email', d.email]] as [string, string][]) : []),
      ['Service', d.service],
      [airport ? 'Pickup from' : 'Pickup place', place],
      [airport ? 'Arrival' : 'Dates', when],
      ...(car ? ([['Car', car]] as [string, string][]) : []),
      ...(d.quotedTotal ? ([['Price shown', kes(d.quotedTotal)]] as [string, string][]) : []),
      ...(d.emergencyName ? ([['Emergency contact', d.emergencyName]] as [string, string][]) : []),
      ...(d.emergencyPhone ? ([['Emergency phone', d.emergencyPhone]] as [string, string][]) : []),
      ...(d.message ? ([['Message', d.message]] as [string, string][]) : []),
    ];
    const emailed = await emailRequest(`Car request: ${d.service} · ${niceDate(d.from)} — ${d.name}`, rows);
    if (!emailed) {
      return {
        success: false,
        message: `We couldn't send your request. Please try again, or call us on ${BRAND.phones[0]}.`,
      };
    }
  }

  const summary = [
    `${d.service} request`,
    ...(car ? [`Car: ${car}`] : []),
    `${airport ? 'Arrival' : 'Dates'}: ${when}`,
    `Pickup: ${place}`,
    `Name: ${d.name}`,
  ].join('\n');

  return {
    success: true,
    message: `Thank you, ${firstName(d.name)}. We've got your request and will call you on ${d.phone} within 2 hours during business hours.`,
    summary,
  };
}
