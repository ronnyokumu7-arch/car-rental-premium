import type { Metadata } from 'next';
import { Hero } from '../components/marketing/Hero';
import { FeaturedFleet } from '../components/marketing/FeaturedFleet';
import { AboutSnapshot } from '../components/marketing/AboutSnapshot';
import { LatestUpdates } from '../components/marketing/LatestUpdates';
import { ServicesGrid } from '../components/marketing/ServicesGrid';
import { AirportTransferBand } from '../components/marketing/AirportTransferBand';
import { Testimonials } from '../components/marketing/Testimonials';
import { FinalCTA } from '../components/marketing/FinalCTA';
import { FAQ } from '../components/marketing/FAQ';
import { buildPageMetadata } from '../lib/metadata';

/* ─────────────────────────────────────────────────────────────
   HOMEPAGE
   The full marketing narrative.

   Flow (a car rental sales page):
     1.  Hero             — photo, price, trust badges + booking box
                            (CarRequestForm emails each request)
     2.  FeaturedFleet    — cars and prices
     3.  ServicesGrid     — how it works
     4.  AboutSnapshot    — why Royride (photo + promises)
     5.  Testimonials     — reviews
     6.  AirportTransfer  — airport pickups
     7.  FAQ              — questions before booking
     8.  LatestUpdates    — stories and news
     9.  FinalCTA         — two ways + concierge line

   Removed:
     • TrustBar — redundant with hero + featured fleet
     • FleetPreview — replaced by FeaturedFleet right after tabs
     • BookingBar — replaced by the booking box in the hero (the old
       bar's availability check never sent the request anywhere)
   ───────────────────────────────────────────────────────────── */

export const metadata: Metadata = buildPageMetadata({
  title: 'Rental Cars for Short-Term Use',
  description:
    'Private car hire in Nairobi — short-term and long-term rentals. Self-drive and chauffeured vehicles, airport transfers from JKIA, and concierge delivery across Kenya.',
  path: '/',
  keywords: [
    'car hire Nairobi',
    'car rental Nairobi',
    'private car hire Kenya',
    'self-drive car hire Nairobi',
    'chauffeured car hire Kenya',
    'JKIA airport transfers',
    'rent a car Nairobi',
    'Royride',
  ],
});

export default function Home() {
  return (
    <>
      <Hero />
      <FeaturedFleet />
      <ServicesGrid />
      <AboutSnapshot />
      <Testimonials />
      <AirportTransferBand />
      <FAQ />
      <LatestUpdates />
      <FinalCTA />
    </>
  );
}
