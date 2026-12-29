'use client';

import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'motion/react';
import { Check, ArrowRight, Plane } from 'lucide-react';
import jkiaPickup from '../../public/images/clients/jkia-pickup.jpg';

/* ─────────────────────────────────────────────────────────────
   AIRPORT TRANSFER BAND
   A real Royride pickup at JKIA (the clients' own photo) melts into
   the dark section, the same way the hero photo does.

     • Phones:   the whole photo on top, fading down into the words
     • Computer: words on the left; the whole photo (never cropped, so
                 nobody is cut off) sits on the right and fades into the
                 dark on its left, top and bottom edges
   The price sits in a slim glass strip under the benefits.
   ───────────────────────────────────────────────────────────── */

const BENEFITS = [
  'Real-time flight tracking',
  'Punctual airport pickups',
  'Clean, comfortable vehicles',
  'Direct drop-off to hotel or residence',
] as const;

const EASE = [0.22, 1, 0.36, 1] as const;

export function AirportTransferBand() {
  return (
    <section className="relative bg-obsidian-950 overflow-hidden">
      {/* ── The photo ── */}
      <div className="relative aspect-[1360/764] lg:absolute lg:right-0 lg:top-1/2 lg:-translate-y-1/2 lg:w-[66%]">
        <Image
          src={jkiaPickup}
          alt="A Royride driver meeting guests with their car at JKIA"
          fill
          placeholder="blur"
          sizes="(min-width: 1024px) 66vw, 100vw"
          className="object-cover saturate-[0.92]"
        />
        {/* Melt into the section: the bottom on phones; left, top and bottom on computers */}
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-obsidian-950 via-obsidian-950/25 via-[45%] to-obsidian-950/10 lg:hidden" />
        <div aria-hidden="true" className="absolute inset-0 hidden lg:block bg-gradient-to-r from-obsidian-950 via-obsidian-950/30 via-[22%] to-transparent to-[40%]" />
        <div aria-hidden="true" className="absolute inset-0 hidden lg:block bg-gradient-to-b from-obsidian-950 to-transparent to-[18%]" />
        <div aria-hidden="true" className="absolute inset-0 hidden lg:block bg-gradient-to-t from-obsidian-950 to-transparent to-[18%]" />

        {/* Caption: a real pickup, not stock */}
        <p className="absolute right-4 top-4 lg:right-8 lg:top-auto lg:bottom-[20%] inline-flex items-center gap-2 px-3 py-1.5 rounded-md bg-obsidian-950/60 backdrop-blur-md border border-white/10 text-[10px] font-semibold uppercase tracking-[0.18em] text-white/80">
          <span className="w-1.5 h-1.5 rounded-full bg-copper-400" aria-hidden="true" />
          A Royride pickup at JKIA
        </p>
      </div>

      {/* Ambient warmth + grain, over photo and words alike */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 800px 600px at 0% 100%, rgb(var(--accent-500) / 0.12) 0%, transparent 60%)',
        }}
      />
      <div className="grain-overlay absolute inset-0 opacity-[0.08] mix-blend-overlay pointer-events-none" />
      <div aria-hidden="true" className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-copper-500/25 to-transparent" />
      <div aria-hidden="true" className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-copper-500/25 to-transparent" />

      {/* ── The words ── */}
      <div className="relative max-w-site mx-auto px-6 lg:px-8 xl:px-12 -mt-10 pb-20 sm:-mt-16 lg:mt-0 lg:py-32">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6, ease: EASE }}
          className="lg:max-w-[36%]"
        >
          <div className="inline-flex items-center gap-2.5 mb-6">
            <span className="flex items-center justify-center w-6 h-6 rounded-full bg-copper-500/[0.12] border border-copper-500/25">
              <Plane size={12} strokeWidth={2.5} className="text-copper-300" />
            </span>
            <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-copper-400">
              Airport Transfers
            </p>
          </div>

          <h2 className="font-display text-4xl sm:text-5xl lg:text-6xl text-white leading-[1.05] tracking-[-0.02em] mb-6">
            Landing at{' '}
            <span className="font-light text-copper-200">JKIA?</span>
          </h2>

          <p className="text-base lg:text-lg text-white/65 leading-relaxed font-light mb-8 max-w-xl">
            Your chauffeur meets you on arrival, helps with the baggage,
            and drives you straight to your hotel, residence, or office.
          </p>

          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-x-6 gap-y-3.5 mb-10">
            {BENEFITS.map((item) => (
              <li key={item} className="flex items-start gap-3 text-white/75 text-sm lg:text-[15px]">
                <Check size={14} strokeWidth={3} className="text-copper-400 shrink-0 mt-1" />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          {/* Price strip */}
          <div className="relative flex flex-col sm:flex-row sm:items-center lg:flex-col lg:items-stretch xl:flex-row xl:items-center gap-6 p-6 lg:p-7 rounded-2xl bg-white/[0.04] backdrop-blur-md border border-white/[0.10] overflow-hidden max-sm:-mx-4 max-sm:px-[15px]">
            <div aria-hidden="true" className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-copper-500/40 to-transparent" />
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-copper-400 mb-2">
                Starting from
              </p>
              <p className="font-display text-4xl lg:text-5xl text-white leading-none tabular-nums tracking-[-0.02em] mb-2">
                USD 50
              </p>
              <p className="text-white/55 text-[13px] leading-relaxed font-light">
                JKIA to any hotel or residence in Nairobi. VIP and group transfers on request.
              </p>
            </div>
            <Link href="/quote?service=airport-transfer" className="btn btn-primary max-sm:w-full sm:ml-auto lg:ml-0 xl:ml-auto shrink-0">
              Schedule a Transfer
              <ArrowRight size={14} strokeWidth={2.5} className="btn-arrow btn-arrow-right" />
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
