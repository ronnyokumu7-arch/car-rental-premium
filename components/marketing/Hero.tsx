import Image from 'next/image';
import { CreditCard, MessageCircle, Star, CarFront, CalendarCheck } from 'lucide-react';
import { CarRequestForm } from '../booking/CarRequestForm';
import { CONTACT } from '../../lib/contact';
import { TRUST_STATS } from '../../lib/testimonials';
import { getFleetSize, getPriceRange } from '../../lib/vehicles';
import heroPhoto from '../../public/images/stock/hero-tsavo-dusk.jpg';

/* ─────────────────────────────────────────────────────────────
   HERO — a car rental first screen.
   Full-bleed photo (stock for now: public/images/stock/CREDITS.md),
   headline + price + trust badges on the left, and the booking
   box on the right (CarRequestForm: collects a request and emails
   it to the team). Phones: text first, then the booking box.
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
    <section id="book" className="relative bg-background lg:bg-obsidian-950 lg:overflow-hidden">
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

      <div className="relative z-10 max-w-site-padded mx-auto px-6 lg:px-8 xl:px-12 pt-28 lg:pt-36 pb-4 lg:pb-24 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_440px] gap-10 lg:gap-16 items-center lg:min-h-[min(100svh,960px)]">
        {/* Left: the pitch */}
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

          {/* Phones: quick routes before the form */}
          <div className="mt-8 flex gap-3 lg:hidden">
            <a
              href="#request"
              className="flex-1 inline-flex items-center justify-center h-12 rounded-lg text-[11px] font-semibold uppercase tracking-[0.16em] text-on-accent"
              style={{ backgroundImage: 'linear-gradient(135deg, rgb(var(--cta-from)) 0%, rgb(var(--cta-mid)) 45%, rgb(var(--cta-to)) 100%)' }}
            >
              Check availability
            </a>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Chat on WhatsApp"
              className="inline-flex items-center justify-center gap-2 h-12 px-4 rounded-lg border border-white/20 text-[11px] font-semibold uppercase tracking-[0.16em] text-white"
            >
              <MessageCircle size={15} strokeWidth={2.25} aria-hidden="true" />
              WhatsApp
            </a>
          </div>
        </div>

        {/* Right: the booking box */}
        <div
          id="request"
          className="mt-[150px] lg:mt-0 -mx-4 sm:mx-0 scroll-mt-24 bg-surface rounded-2xl px-[15px] py-6 sm:p-7 shadow-[0_32px_80px_rgba(0,0,0,0.45)] border border-white/10"
        >
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-copper-600 mb-1.5">
            Check availability
          </p>
          <p className="font-display text-2xl text-ink tracking-[-0.015em] [text-wrap:balance] mb-5">Where and when do you need a car?</p>
          <CarRequestForm />
        </div>
      </div>
    </section>
  );
}
