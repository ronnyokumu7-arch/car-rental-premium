'use client';

import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'motion/react';
import { ArrowRight, CalendarX, MapPin, ShieldCheck, Sparkles } from 'lucide-react';
import { getFleetSize } from '../../lib/vehicles';
import pradoPhoto from '../../public/images/stock/prado-road.jpg';

/* ─────────────────────────────────────────────────────────────
   ABOUT SNAPSHOT
   Short "who we are" section — homepage only.

   Photo + reasons to hire (why Royride):
     • Left:  photo (stock for now: public/images/stock/CREDITS.md)
     • Right: headline, short intro, four promises, CTA

   Data-driven: fleet count and founding year come from lib/.
   ───────────────────────────────────────────────────────────── */

export function AboutSnapshot() {
  const fleetSize = getFleetSize();
  const promises = [
    { icon: ShieldCheck, title: 'Comprehensively insured', text: 'Every car, every hire.' },
    { icon: Sparkles, title: 'Clean and checked', text: 'Inspected and cleaned before each handover.' },
    { icon: MapPin, title: 'Delivered to you', text: 'Home, hotel, office or JKIA.' },
    { icon: CalendarX, title: 'Free cancellation', text: 'Up to 24 hours before pickup.' },
  ];

  return (
    <section className="relative bg-background pt-20 lg:pt-28 pb-16 lg:pb-24 px-6 lg:px-8 xl:px-12">
      <div className="max-w-site mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
        {/* Photo */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-6 relative aspect-[4/3] max-sm:-mx-4 rounded-2xl overflow-hidden shadow-[0_24px_64px_rgba(14,14,16,0.18)]"
        >
          <Image
            src={pradoPhoto}
            alt="A black Toyota Prado parked on a tree-lined road"
            fill
            placeholder="blur"
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover"
          />
          <div className="absolute left-5 bottom-5 rounded-lg bg-obsidian-950/80 backdrop-blur px-4 py-3 text-white">
            <p className="font-display text-2xl leading-none">{fleetSize}</p>
            <p className="text-[10px] uppercase tracking-[0.18em] text-white/60 mt-1">cars in the fleet</p>
          </div>
        </motion.div>

        {/* Reasons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-6"
        >
          <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-copper-600 mb-4">Why Royride</p>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl text-ink leading-[1.1] tracking-[-0.015em] mb-5">
            Built on trust.{' '}
            <span className="font-light text-copper-700">Driven by detail.</span>
          </h2>
          <p className="text-base lg:text-lg text-ink-muted leading-relaxed font-light mb-8 max-w-xl">
            Car rental for individuals, businesses and visitors across Nairobi. From economy saloons to the
            Toyota Prado, every car is kept to a standard we&apos;d want for our own family.
          </p>

          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-6 mb-8">
            {promises.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex gap-4">
                <span className="inline-flex items-center justify-center w-11 h-11 rounded-lg bg-copper-50 text-copper-600 shrink-0">
                  <Icon size={18} strokeWidth={2} aria-hidden="true" />
                </span>
                <span>
                  <span className="block text-sm font-semibold text-ink">{title}</span>
                  <span className="block text-sm text-ink-muted font-light">{text}</span>
                </span>
              </li>
            ))}
          </ul>

          <Link
            href="/about"
            className="group inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-ink hover:text-copper-600 transition-colors duration-300"
          >
            Read our story
            <ArrowRight
              size={14}
              strokeWidth={2.5}
              className="transition-transform duration-300 ease-lux group-hover:translate-x-1"
            />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
