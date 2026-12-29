import Link from 'next/link';
import { ArrowRight, Plus } from 'lucide-react';
import { CONTACT } from '../../lib/contact';
import { LOCATIONS } from '../../lib/locations';

/* ─────────────────────────────────────────────────────────────
   FAQ — the questions renters ask before they book.
   Answers use only what the business has already published
   (payments, insurance, cancellation, delivery fees, hours) and
   the hire terms the owner confirmed: documents, age 23+, 2 years'
   licence, one emergency contact. Deposit not set yet — ask first.
   Native <details> so it works without JavaScript, plus FAQPage
   structured data for Google.
   ───────────────────────────────────────────────────────────── */

const fee = (value: string) => LOCATIONS.find((l) => l.value === value)?.fee ?? 0;
const kes = (n: number) => `KES ${n.toLocaleString('en-KE')}`;

const FAQS: { q: string; a: string }[] = [
  {
    q: 'How do I book a car?',
    a: 'Send your dates and pickup place with the "Check availability" box at the top of this page, or message us on WhatsApp. We call you back within 2 hours during business hours to confirm the car and the price. You pay nothing until then.',
  },
  {
    q: 'Can you deliver the car to me?',
    a: `Yes. Pickup from our Utawala office is free. We deliver to JKIA for ${kes(fee('jkia'))}, Wilson Airport for ${kes(fee('wilson-airport'))}, Westlands, Kilimani, Parklands and Lavington for ${kes(fee('westlands'))}, and Karen, Runda, Muthaiga and Gigiri for ${kes(fee('karen'))}. For any other address, tell us where and we'll quote it.`,
  },
  {
    q: 'Do you offer self-drive and chauffeur-driven hire?',
    a: 'Both. Hire a car and drive yourself, or have one of our drivers take you around for business, events or trips out of Nairobi. We also do airport pickups from JKIA and Wilson.',
  },
  {
    q: 'What documents do I need for self-drive?',
    a: "Kenyan residents: your national ID and driving licence. Visitors: your passport and a valid driving licence. We also need the name and phone number of at least one emergency contact person.",
  },
  {
    q: 'Is there a minimum age or driving experience?',
    a: "Yes. To drive one of our cars yourself you need to be at least 23 years old and have held your driving licence for at least 2 years. Don't meet these? Hire one of our cars with a driver instead.",
  },
  {
    q: 'Are the cars insured?',
    a: 'Yes. Every car is comprehensively insured, inspected and cleaned before each hire.',
  },
  {
    q: 'How can I pay?',
    a: 'M-Pesa, cash or bank transfer.',
  },
  {
    q: 'Can I cancel?',
    a: 'Yes. Cancellation is free up to 24 hours before pickup.',
  },
  {
    q: 'Can I hire a car for a month or longer?',
    a: 'Yes. We hire by the day, the week and the month. Tell us how long you need the car and we will quote a long-term rate.',
  },
  {
    q: 'When are you open?',
    a: 'Monday to Saturday, 8am to 6pm. Requests sent outside these hours are answered the next working morning.',
  },
];

export function FAQ() {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQS.map(({ q, a }) => ({
      '@type': 'Question',
      name: q,
      acceptedAnswer: { '@type': 'Answer', text: a },
    })),
  };
  const whatsappUrl = `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(CONTACT.whatsappMessage)}`;

  return (
    <section className="relative bg-background py-20 lg:py-28 px-6 lg:px-8 xl:px-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <div className="max-w-site mx-auto grid grid-cols-1 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-12 lg:gap-20">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-copper-600 mb-4">
            Questions
          </p>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl text-ink leading-[1.1] tracking-[-0.015em] mb-5">
            Before you book.
          </h2>
          <p className="text-base lg:text-lg text-ink-muted leading-relaxed font-light max-w-md mb-8">
            The things people ask us most. Anything else, we&apos;re a message away.
          </p>
          <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 h-12 px-6 rounded-lg text-[11px] font-semibold uppercase tracking-[0.16em] text-on-accent max-sm:w-full"
              style={{ backgroundImage: 'linear-gradient(135deg, rgb(var(--cta-from)) 0%, rgb(var(--cta-mid)) 45%, rgb(var(--cta-to)) 100%)' }}
            >
              Ask on WhatsApp
            </a>
            <Link
              href="/contact"
              className="group inline-flex items-center justify-center gap-2 h-12 px-6 rounded-lg max-sm:w-full border border-border-strong text-[11px] font-semibold uppercase tracking-[0.16em] text-ink hover:border-copper-500 transition-colors duration-300"
            >
              Contact us
              <ArrowRight
                size={14}
                strokeWidth={2.5}
                className="transition-transform duration-300 ease-lux group-hover:translate-x-1"
              />
            </Link>
          </div>
        </div>

        <div className="divide-y divide-border border-y border-border">
          {FAQS.map(({ q, a }) => (
            <details key={q} className="group">
              <summary className="flex items-center justify-between gap-6 py-6 cursor-pointer list-none [&::-webkit-details-marker]:hidden">
                <span className="font-display text-lg lg:text-xl text-ink tracking-[-0.01em]">{q}</span>
                <span className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-border-strong text-copper-600 shrink-0 transition-transform duration-300 group-open:rotate-45">
                  <Plus size={16} strokeWidth={2} aria-hidden="true" />
                </span>
              </summary>
              <p className="pb-6 pr-14 text-base text-ink-muted font-light leading-relaxed">{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
