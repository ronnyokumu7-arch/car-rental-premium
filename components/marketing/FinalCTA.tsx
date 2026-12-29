'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, MessageCircle, Key, UserCheck } from 'lucide-react';
import { motion } from 'motion/react';
import { BRAND } from '../../lib/constants';
import { CONTACT } from '../../lib/contact';
import tsavoGate from '../../public/images/clients/tsavo-gate.jpg';

/* ─────────────────────────────────────────────────────────────
   FINAL CTA — "The Two Desks"
   The last 20 seconds with a visitor. Two paths, one number.

   Structure:
     1. Headline — one line, declarative
     2. Two-path fork — self-drive OR chauffeured
     3. Concierge line — "or simply call" with number at scale

   No brand strip. By the time they're here, they know the fleet.

   It opens with real Royride guests at the Tsavo East gate (their own
   photo). The photo melts down into the dark and the headline rises
   into the melt, so the picture becomes the section's background.
   ───────────────────────────────────────────────────────────── */

const PATHS = [
  {
    key: 'self-drive',
    icon: Key,
    eyebrow: 'I want to drive',
    title: 'Self-drive hire',
    description:
      'Full control, delivered to your door. Keys in hand, no middleman.',
    cta: 'Explore the fleet',
    href: '/vehicles',
    mode: 'primary' as const,
  },
  {
    key: 'chauffeured',
    icon: UserCheck,
    eyebrow: 'I want a chauffeur',
    title: 'Chauffeur-driven',
    description:
      'Airport transfers, corporate travel, events. Sit back — we drive.',
    cta: 'Request a quote',
    href: '/quote',
    mode: 'secondary' as const,
  },
];

export function FinalCTA() {
  return (
    <section className="relative bg-obsidian-950 overflow-hidden">

      {/* ═══════════════════════════════════════════
          Real guests at Tsavo East — melts into the dark
          ═══════════════════════════════════════════ */}
      <div className="relative h-[400px] sm:h-[520px] lg:h-[660px]">
        <Image
          src={tsavoGate}
          alt="Royride guests with their Land Cruiser Prado at the Tsavo East National Park gate"
          fill
          placeholder="blur"
          sizes="100vw"
          className="object-cover object-[60%_62%] sm:object-[50%_62%] saturate-[0.9] contrast-[1.04]"
        />
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-b from-obsidian-950/55 via-transparent via-[28%] to-transparent" />
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[62%] bg-gradient-to-t from-obsidian-950 via-obsidian-950/80 via-[38%] to-transparent" />
        <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_40%,transparent_50%,rgb(7_7_8/0.5)_100%)]" />
        <p className="absolute right-6 top-6 lg:right-10 lg:top-10 inline-flex items-center gap-2 px-3 py-1.5 rounded-md bg-obsidian-950/55 backdrop-blur-md border border-white/10 text-[10px] font-semibold uppercase tracking-[0.18em] text-white/80">
          <span className="w-1.5 h-1.5 rounded-full bg-copper-400" aria-hidden="true" />
          Royride guests at Tsavo East
        </p>
      </div>

      {/* ═══════════════════════════════════════════
          Ambient lighting
          ═══════════════════════════════════════════ */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 1000px 700px at 50% 0%, rgb(var(--accent-500) / 0.16) 0%, transparent 55%)',
        }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 700px 500px at 100% 100%, rgba(63,63,70,0.32) 0%, transparent 60%)',
        }}
      />

      {/* Grain */}
      <div className="grain-overlay absolute inset-0 opacity-[0.08] mix-blend-overlay pointer-events-none" />

      {/* Copper top hairline */}
      <div
        aria-hidden="true"
        className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-copper-500/30 to-transparent"
      />

      {/* ═══════════════════════════════════════════
          CONTENT
          ═══════════════════════════════════════════ */}
      <div className="relative max-w-6xl mx-auto px-6 lg:px-8 -mt-28 sm:-mt-36 lg:-mt-48 pb-24 lg:pb-32">

        {/* ── Headline block ── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="text-center mb-16 lg:mb-20"
        >
          <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-copper-400 mb-5">
            Ready when you are
          </p>
          <h2 className="font-display text-4xl sm:text-5xl lg:text-6xl text-white leading-[1.05] tracking-[-0.02em] max-w-3xl mx-auto">
            Two ways to{' '}
            <span className="font-light text-copper-200">
              drive away.
            </span>
          </h2>
        </motion.div>

        {/* ═══════════════════════════════════════════
            THE FORK — two paths
            ═══════════════════════════════════════════ */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 lg:gap-6 mb-16 lg:mb-20">
          {PATHS.map((path, i) => (
            <PathCard key={path.key} path={path} index={i} />
          ))}
        </div>

        {/* ═══════════════════════════════════════════
            CONCIERGE LINE — "or simply call"
            ═══════════════════════════════════════════ */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{
            duration: 0.6,
            delay: 0.15,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="relative max-w-2xl mx-auto text-center"
        >
          {/* Label */}
          <div className="flex items-center justify-center gap-3 mb-6">
            <span
              aria-hidden="true"
              className="w-8 h-px bg-copper-500/40"
            />
            <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-white/40">
              Or simply call
            </p>
            <span
              aria-hidden="true"
              className="w-8 h-px bg-copper-500/40"
            />
          </div>

          {/* Phone — big, tappable, the hero of this block */}
          <a
            href={`tel:${BRAND.phones[0].replace(/\s/g, '')}`}
            className="group inline-block font-display text-3xl sm:text-4xl lg:text-5xl text-white leading-none tracking-[-0.01em] hover:text-copper-200 transition-colors duration-400 ease-lux tabular-nums"
          >
            {BRAND.phones[0]}
          </a>

          {/* Hours + WhatsApp */}
          <p className="text-[11px] uppercase tracking-[0.18em] text-white/40 mt-5 mb-6">
            Mon–Sat · 8am – 6pm · Concierge on standby
          </p>

          <a
            href={`https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(
              CONTACT.whatsappMessage
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-secondary-dark btn-sm"
          >
            <MessageCircle
              size={13}
              strokeWidth={2.5}
              className="text-copper-400"
            />
            Prefer WhatsApp
            <ArrowRight size={12} strokeWidth={2.5} className="btn-arrow btn-arrow-right" />
          </a>
        </motion.div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────────
   PATH CARD
   Two-up fork. Primary (self-drive) gets the copper CTA.
   Secondary (chauffeur) gets a ghost CTA.
   ───────────────────────────────────────────────────────────── */

function PathCard({
  path,
  index,
}: {
  path: (typeof PATHS)[number];
  index: number;
}) {
  const Icon = path.icon;
  const isPrimary = path.mode === 'primary';

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{
        duration: 0.6,
        delay: index * 0.1,
        ease: [0.22, 1, 0.36, 1],
      }}
      className="
        group relative flex flex-col
        bg-white/[0.02] backdrop-blur-sm
        border border-white/[0.08] rounded-2xl
        p-8 lg:p-10 max-sm:-mx-4 max-sm:px-[15px]
        transition-all duration-500 ease-lux
        hover:border-copper-500/30 hover:-translate-y-1
        hover:bg-white/[0.03]
      "
    >
      {/* Icon */}
      <div className="mb-6">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-copper-500/[0.10] border border-copper-500/25 text-copper-300">
          <Icon size={20} strokeWidth={2} />
        </div>
      </div>

      {/* Eyebrow */}
      <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-copper-400 mb-3">
        {path.eyebrow}
      </p>

      {/* Title */}
      <h3 className="font-display text-2xl lg:text-3xl text-white leading-tight tracking-[-0.01em] mb-3">
        {path.title}
      </h3>

      {/* Description */}
      <p className="text-sm lg:text-base text-white/60 leading-relaxed font-light mb-8 flex-1">
        {path.description}
      </p>

      {/* CTA */}
      <Link
        href={path.href}
        className={`btn btn-block ${isPrimary ? 'btn-primary' : 'btn-secondary-dark'}`}
      >
        {path.cta}
        <ArrowRight size={14} strokeWidth={2.5} className="btn-arrow btn-arrow-right" />
      </Link>
    </motion.div>
  );
}
