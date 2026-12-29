'use client';

import { useRef, useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import { ArrowRight, Star } from 'lucide-react';
import { TestimonialCard } from './TestimonialCard';
import { getFeaturedTestimonials, TRUST_STATS } from '../../lib/testimonials';

/* ─────────────────────────────────────────────────────────────
   TESTIMONIALS
   Social proof section — used on homepage and /about.

   Layout:
     • Mobile:  swipe carousel, one card at a time with the next peeking in
     • Desktop: static 3-column grid

   Data comes from lib/testimonials.ts — never hardcoded here.
   ───────────────────────────────────────────────────────────── */

const AUTOPLAY_INTERVAL = 6000;

export function Testimonials() {
  const featured = getFeaturedTestimonials(6);
  const carouselRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  /* Set once the visitor touches the carousel: from then on they are in control. */
  const userTookOver = useRef(false);

  /* Scroll position of card i: cards are narrower than the screen,
     so measure them instead of using the screen width. */
  const cardLeft = useCallback((index: number) => {
    const carousel = carouselRef.current;
    const cards = carousel?.children;
    if (!carousel || !cards || !cards[index]) return 0;
    return (cards[index] as HTMLElement).offsetLeft - (cards[0] as HTMLElement).offsetLeft;
  }, []);

  const isCarousel = () => {
    const c = carouselRef.current;
    return !!c && c.scrollWidth > c.clientWidth + 1;
  };

  /* ── Auto-advance: phones only, only while on screen, stops for good
        once the visitor swipes or taps, never with reduced motion ── */
  useEffect(() => {
    const carousel = carouselRef.current;
    if (!carousel) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let onScreen = false;
    const observer = new IntersectionObserver(
      ([entry]) => {
        onScreen = entry.isIntersecting;
      },
      { threshold: 0.6 }
    );
    observer.observe(carousel);

    const takeOver = () => {
      userTookOver.current = true;
    };
    carousel.addEventListener('pointerdown', takeOver, { passive: true });
    carousel.addEventListener('touchstart', takeOver, { passive: true });
    carousel.addEventListener('wheel', takeOver, { passive: true });

    const timer = window.setInterval(() => {
      if (userTookOver.current || !onScreen || document.hidden || !isCarousel()) return;
      /* -1 when resting at the far right (last card can't reach the edge): wrap to 0 */
      const current = Array.from(carousel.children).findIndex(
        (_, i) => Math.abs(cardLeft(i) - carousel.scrollLeft) < 8
      );
      const next = current < 0 ? 0 : (current + 1) % featured.length;
      carousel.scrollTo({ left: cardLeft(next), behavior: 'smooth' });
    }, AUTOPLAY_INTERVAL);

    return () => {
      window.clearInterval(timer);
      observer.disconnect();
      carousel.removeEventListener('pointerdown', takeOver);
      carousel.removeEventListener('touchstart', takeOver);
      carousel.removeEventListener('wheel', takeOver);
    };
  }, [featured.length, cardLeft]);

  /* ── Dots follow the card nearest the left edge ── */
  useEffect(() => {
    const carousel = carouselRef.current;
    if (!carousel) return;

    const handleScroll = () => {
      let nearest = 0;
      let best = Infinity;
      for (let i = 0; i < carousel.children.length; i++) {
        const d = Math.abs(cardLeft(i) - carousel.scrollLeft);
        if (d < best) {
          best = d;
          nearest = i;
        }
      }
      /* At the far right the last card may not reach the left edge. */
      if (carousel.scrollLeft + carousel.clientWidth >= carousel.scrollWidth - 2) {
        nearest = carousel.children.length - 1;
      }
      setActiveIndex(nearest);
    };

    carousel.addEventListener('scroll', handleScroll, { passive: true });
    return () => carousel.removeEventListener('scroll', handleScroll);
  }, [cardLeft]);

  const scrollToIndex = useCallback(
    (index: number) => {
      const carousel = carouselRef.current;
      if (!carousel) return;
      userTookOver.current = true;
      carousel.scrollTo({ left: cardLeft(index), behavior: 'smooth' });
    },
    [cardLeft]
  );

  return (
    <section className="relative bg-background pt-20 lg:pt-28 pb-16 lg:pb-24 px-6 lg:px-8 xl:px-12">
      <div className="relative max-w-site mx-auto">

        {/* ═══ Section header ═══ */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-12 lg:mb-16">
          <div className="max-w-3xl">
            <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-copper-600 mb-4">
              Testimonials
            </p>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl text-ink leading-[1.1] tracking-[-0.015em] mb-5">
              Trusted by travellers across Kenya.
            </h2>
            <p className="text-base lg:text-lg text-ink-muted leading-relaxed font-light max-w-2xl">
              Real reviews from real customers — business travellers,
              families, and visitors who chose Royride for their journey.
            </p>
          </div>

          <Link
            href="/testimonials"
            className="hidden md:inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-ink hover:text-copper-600 transition-colors duration-300 group whitespace-nowrap"
          >
            Read all {TRUST_STATS.reviewCount} reviews
            <ArrowRight
              size={14}
              strokeWidth={2.5}
              className="transition-transform duration-300 ease-lux group-hover:translate-x-1"
            />
          </Link>
        </div>

        {/* ═══ Cards — swipe carousel on phones (next card peeks in), grid from md ═══ */}
        <motion.div
          ref={carouselRef}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: '-60px' }}
          className="
            flex md:grid md:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-6
            overflow-x-auto md:overflow-visible overscroll-x-contain
            snap-x snap-mandatory md:snap-none scroll-px-6 md:scroll-px-0
            pb-4 md:pb-0
            scrollbar-hide
            -mx-6 px-6 md:mx-0 md:px-0
          "
        >
          {featured.map((testimonial, index) => (
            <div
              key={testimonial.id}
              className="flex shrink-0 w-[86%] sm:w-[70%] snap-start snap-always md:w-auto [&>*]:w-full"
            >
              <TestimonialCard
                testimonial={testimonial}
                index={index}
              />
            </div>
          ))}
        </motion.div>

        {/* ═══ Dot indicators — mobile only ═══ */}
        <div className="md:hidden mt-6 flex items-center justify-center gap-2">
          {featured.map((_, index) => (
            <button
              key={index}
              type="button"
              onClick={() => scrollToIndex(index)}
              aria-label={`Show testimonial ${index + 1} of ${featured.length}`}
              aria-current={index === activeIndex}
              className={`
                h-1 rounded-full transition-all duration-300 ease-lux
                ${
                  index === activeIndex
                    ? 'w-8 bg-copper-500'
                    : 'w-2 bg-border-strong hover:bg-copper-500/60'
                }
              `}
            />
          ))}
        </div>

        {/* ═══ Trust strip ═══ */}
        <div className="mt-16 lg:mt-20 pt-12 border-t border-border">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-8 text-center">
            <TrustStat
              value={`${TRUST_STATS.rating}/5`}
              label="Average Rating"
              icon={
                <div className="flex justify-center gap-0.5">
                  {[0, 1, 2, 3, 4].map((i) => (
                    <Star
                      key={i}
                      size={14}
                      className="fill-copper-500 text-copper-500"
                    />
                  ))}
                </div>
              }
            />
            <TrustStat
              value={`${TRUST_STATS.reviewCount}+`}
              label="Google Reviews"
            />
            <TrustStat
              value={`Since ${TRUST_STATS.founded}`}
              label="Serving Nairobi"
            />
            <TrustStat
              value={`${TRUST_STATS.yearsOperating} yrs`}
              label="On the Road"
            />
          </div>
        </div>

        {/* ═══ Mobile CTA ═══ */}
        <div className="md:hidden mt-10">
          <Link
            href="/testimonials"
            className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-copper-600 hover:text-copper-700 transition-colors duration-300 group"
          >
            Read all {TRUST_STATS.reviewCount} reviews
            <ArrowRight
              size={14}
              strokeWidth={2.5}
              className="transition-transform duration-300 ease-lux group-hover:translate-x-1"
            />
          </Link>
        </div>
      </div>
    </section>
  );
}

/* ═══ TrustStat ═══ */
function TrustStat({
  value,
  label,
  icon,
}: {
  value: string;
  label: string;
  icon?: React.ReactNode;
}) {
  return (
    <div>
      {icon && <div className="mb-2">{icon}</div>}
      <p className="font-display text-3xl lg:text-4xl text-ink leading-none mb-2 tabular-nums">
        {value}
      </p>
      <p className="text-[10px] uppercase tracking-[0.18em] text-ink-subtle">
        {label}
      </p>
    </div>
  );
}
