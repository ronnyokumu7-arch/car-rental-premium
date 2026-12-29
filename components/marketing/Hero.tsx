import Image from 'next/image';
import { CreditCard, MessageCircle, Phone, Star, CarFront, CalendarCheck } from 'lucide-react';
import { AvailabilitySearchForm } from '../booking/AvailabilitySearchForm';
import { CONTACT } from '../../lib/contact';
import { BRAND } from '@/lib/constants';
import { TRUST_STATS } from '../../lib/testimonials';
import { getFleetSize, getPriceRange } from '../../lib/vehicles';
import heroPhoto from '../../public/images/stock/hero-tsavo-dusk.jpg';

/* ─────────────────────────────────────────────────────────────
   HERO — a car rental first screen.
   Full-bleed photo (stock for now: public/images/stock/CREDITS.md),
   headline + price + trust badges on the left, and the booking
   box on the right (AvailabilitySearchForm: where, when and what car,
   no personal details; opens /availability). Phones: text first,
   then the booking box.
   ───────────────────────────────────────────────────────────── */



export function Hero() {
  const fromPrice = getPriceRange().min.toLocaleString('en-KE');
  const fleetSize = getFleetSize();
  const whatsappUrl = `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(CONTACT.whatsappMessage)}`;

  const badges = [
    { icon: Star, text: `${TRUST_STATS.rating} on Google · ${TRUST_STATS.reviewCount}+ reviews` },
    { icon: CarFront, text: `${fleetSize} cars to choose from` },
    { icon: CalendarCheck, text: `Since ${TRUST_STATS.founded}` },
    { icon: CreditCard, text: 'M-Pesa, cash or bank' },
  ];

  return (
    <section
      id="book"
      className="relative bg-background lg:bg-obsidian-950 lg:overflow-hidden lg:flex lg:min-h-[min(100svh,980px)]"
    >
      {/* Photo + shading. Phones: it stops part-way down the booking box, so the box
          sits half on the photo and half on the light section, and the car shows
          in the gap above the box. Desktop: it fills the whole hero. */}
      <div className="absolute inset-x-0 top-0 bottom-[300px] overflow-hidden bg-obsidian-950 lg:bottom-0">
      <Image
        src={heroPhoto}
        alt="An SUV driving on a dusty Kenyan road at dusk"
        fill
        priority
        placeholder="blur"
        sizes="100vw"
        className="object-cover object-[50%_58%] lg:object-[50%_60%]"
      />
      {/* Shading: dark on the text side and at the bottom, so words stay readable */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-obsidian-950/85 via-obsidian-950/40 to-obsidian-950/25 lg:bg-gradient-to-r lg:from-obsidian-950/95 lg:via-obsidian-950/55 lg:to-obsidian-950/30"
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-obsidian-950 to-transparent hidden lg:block"
      />
      <div className="grain-overlay absolute inset-0 opacity-[0.06] mix-blend-overlay pointer-events-none" />
      </div>

      {/* Left: the pitch. Desktop: its left edge lines up with the logo at every width. */}
      <div className="relative z-10 w-full max-w-site-padded mx-auto px-6 pt-28 lg:mx-0 lg:max-w-none lg:flex-1 lg:min-w-0 lg:flex lg:items-center lg:pt-36 lg:pb-24 lg:pl-[max(2rem,calc((100vw-116rem)/2+2rem))] xl:pl-[max(3rem,calc((100vw-116rem)/2+3rem))] lg:pr-12 xl:pr-20">
        <div className="max-w-2xl">
          <p className="inline-flex items-center gap-3 mb-6 text-[10px] uppercase tracking-[0.32em] text-copper-300 font-semibold">
            <span className="w-8 h-px bg-copper-500/60" aria-hidden="true" />
            Car hire · Nairobi
          </p>

          <h1 className="font-display text-white leading-[1.02] mb-6 text-[clamp(2.5rem,5.2vw,4.75rem)] tracking-[-0.025em]">
            Car hire in Nairobi,{' '}
            <span className="font-light text-copper-200">delivered to your door.</span>
          </h1>

          <p className="text-base lg:text-lg text-white/70 max-w-xl mb-7 font-light leading-relaxed">
            Self-drive or with a driver, for a day, a week or a month. Clean, insured cars brought to your
            home, hotel or JKIA.
          </p>

          <p className="mb-8 text-white">
            <span className="text-sm text-white/60">Cars from </span>
            <span className="font-display text-3xl lg:text-4xl tracking-[-0.02em]">KES {fromPrice}</span>
            <span className="text-sm text-white/60"> / day</span>
          </p>

          <ul className="grid grid-cols-2 gap-x-6 gap-y-3 max-w-lg">
            {badges.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-2.5 text-[13px] text-white/80">
                <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-white/[0.08] border border-white/10 text-copper-300 shrink-0">
                  <Icon size={13} strokeWidth={2.25} aria-hidden="true" />
                </span>
                {text}
              </li>
            ))}
          </ul>

          {/* Phones: quick routes before the availability box, one under the other */}
          <div className="mt-8 flex flex-col gap-3 lg:hidden">
            <a
              href="/quote"
              className="w-full inline-flex items-center justify-center h-12 rounded-lg text-[11px] font-semibold uppercase tracking-[0.16em] text-on-accent"
              style={{ backgroundImage: 'linear-gradient(135deg, rgb(var(--cta-from)) 0%, rgb(var(--cta-mid)) 45%, rgb(var(--cta-to)) 100%)' }}
            >
              Get a quote
            </a>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Chat on WhatsApp"
              className="w-full inline-flex items-center justify-center gap-2 h-12 px-4 rounded-lg border border-white/20 text-[11px] font-semibold uppercase tracking-[0.16em] text-white"
            >
              <MessageCircle size={15} strokeWidth={2.25} aria-hidden="true" />
              WhatsApp
            </a>
          </div>
        </div>

      </div>

      {/* Right: the booking box.
          Phones: a light card that overlaps into the section below.
          Desktop: a white panel that is part of the hero — from under the top bar
          to the bottom of the hero, out to the right edge. */}
      <div
        id="request"
        className="relative z-10 mx-2 sm:mx-6 mt-[150px] mb-4 scroll-mt-24 bg-surface rounded-2xl px-[15px] py-6 sm:p-7 shadow-[0_32px_80px_rgba(0,0,0,0.45)] border border-white/10
          lg:m-0 lg:mt-20 lg:mb-0 lg:p-0 lg:w-[clamp(440px,34vw,580px)] lg:shrink-0 lg:flex lg:flex-col lg:rounded-none lg:rounded-tl-[28px] lg:border-0 lg:overflow-hidden
          lg:shadow-[-24px_0_80px_rgba(0,0,0,0.45)]"
      >
        {/* Desktop: a thin brand-colour line along the top, and a faint wash of it in the corner */}
        <div
          aria-hidden="true"
          className="hidden lg:block absolute top-0 inset-x-0 h-[3px] bg-gradient-to-r from-copper-300 via-copper-500 to-copper-700"
        />
        <div
          aria-hidden="true"
          className="hidden lg:block absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(520px 300px at 100% 0%, rgb(var(--accent-100) / 0.9), transparent 70%)',
          }}
        />

        <div className="relative lg:flex-1 lg:flex lg:flex-col lg:justify-center lg:px-12 xl:px-14 lg:py-10">
          <p className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.22em] text-copper-600 mb-1.5 lg:mb-3">
            <span className="relative hidden lg:flex h-2 w-2" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full rounded-full bg-copper-400 opacity-60 animate-ping" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-copper-500" />
            </span>
            Check availability
          </p>
          <p className="font-display text-2xl lg:text-[2rem] xl:text-[2.25rem] lg:leading-[1.1] text-ink tracking-[-0.015em] [text-wrap:balance] mb-5 lg:mb-8">
            Where and when do you need a car?
          </p>
          <AvailabilitySearchForm />
        </div>

        {/* Desktop: a quiet way to talk instead */}
        <div className="relative hidden lg:flex items-center justify-between gap-4 px-12 xl:px-14 py-5 border-t border-border bg-surface-sunken/60 text-[12px] text-ink-muted">
          <span>Prefer to talk to someone?</span>
          <span className="flex items-center gap-5">
            <a href={`tel:${BRAND.phones[0].replace(/\s/g, '')}`} className="inline-flex items-center gap-1.5 text-ink hover:text-copper-600 transition-colors">
              <Phone size={13} strokeWidth={2.25} aria-hidden="true" />
              Call
            </a>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-ink hover:text-copper-600 transition-colors"
            >
              <MessageCircle size={13} strokeWidth={2.25} aria-hidden="true" />
              WhatsApp
            </a>
          </span>
        </div>
      </div>
    </section>
  );
}
