/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, MapPin, MessageCircle, Phone } from 'lucide-react';
import { BrandMark } from './components/BrandMark';
import { HeroSlideshow } from './components/HeroSlideshow';
import { DISH_SLIDES } from './data/dishes';

const WHATSAPP_URL = 'https://wa.me/2349164446527';
const PHONE_HREF = 'tel:+2349164446527';
const MAPS_URL =
  'https://www.google.com/maps/search/?api=1&query=37+King+Perekule+Road,+GRA+Phase+2,+Port+Harcourt+City';

const SLIDE_INTERVAL_MS = 4000;

interface ViewportMetrics {
  isPortrait: boolean;
  isCompactLandscape: boolean;
}

const getViewportMetrics = (): ViewportMetrics => {
  if (typeof window === 'undefined') {
    return { isPortrait: false, isCompactLandscape: false };
  }
  const w = window.innerWidth;
  const h = window.innerHeight;
  const isPortrait = h > w;
  return {
    isPortrait,
    isCompactLandscape: !isPortrait && h < 520,
  };
};

export default function App() {
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [viewport, setViewport] = useState<ViewportMetrics>(getViewportMetrics);
  const lastManualAdvanceRef = useRef<number>(0);

  // Track viewport orientation cleanly across phones, foldables, tablets, laptops & desktops
  useEffect(() => {
    const updateViewportMode = () => {
      setViewport(getViewportMetrics());
    };

    updateViewportMode();
    window.addEventListener('resize', updateViewportMode, { passive: true });
    window.addEventListener('orientationchange', updateViewportMode, { passive: true });
    return () => {
      window.removeEventListener('resize', updateViewportMode);
      window.removeEventListener('orientationchange', updateViewportMode);
    };
  }, []);

  // Automatic smooth crossfade slideshow across all eight dish photographs
  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) return;

    const timer = window.setInterval(() => {
      if (Date.now() - lastManualAdvanceRef.current < SLIDE_INTERVAL_MS) return;
      setActiveIndex((prev) => (prev + 1) % DISH_SLIDES.length);
    }, SLIDE_INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, []);

  const advanceSlideshow = useCallback(() => {
    const now = Date.now();
    // Guard rapid double-taps mid-900ms dissolve to prevent opacity snaps while staying responsive
    if (now - lastManualAdvanceRef.current < 850) return;
    lastManualAdvanceRef.current = now;
    setActiveIndex((prev) => (prev + 1) % DISH_SLIDES.length);
  }, []);

  const resetToStart = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    lastManualAdvanceRef.current = Date.now();
    setActiveIndex(0);
  }, []);

  const { isPortrait, isCompactLandscape } = viewport;

  return (
    <main className="relative h-[100dvh] w-full overflow-hidden bg-[#360915] text-[#FFFFFF] flex flex-col justify-between">
      {/* Stationary vibrant cherry-burgundy subtle top framing accent line */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 inset-x-0 h-[2px] z-40 bg-gradient-to-r from-[#C21E3B] via-[#D4AF6A] to-[#C21E3B]"
      />

      {/* Full-screen cinematic automatic food slideshow */}
      <HeroSlideshow activeIndex={activeIndex} isPortrait={isPortrait} />

      {/* Top Navigation Bar — Stationary, identical structure across all screen sizes, zero hamburger menu */}
      <header className="no-select-ui relative z-30 w-full max-w-[1640px] mx-auto px-3 min-[390px]:px-4 sm:px-8 lg:px-14 pt-[max(0.75rem,env(safe-area-inset-top))] sm:pt-5 pb-2 flex items-center justify-between gap-1.5 min-[390px]:gap-2.5 sm:gap-8 min-w-0">
        {/* Zone 1: Restaurant Brand Lockup */}
        <a
          href="#top"
          onClick={resetToStart}
          aria-label="Appetite Restaurant"
          className="focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F0CF88] rounded-sm shrink-0"
        >
          <BrandMark />
        </a>

        {/* Zone 2: Clean Single-Line Text Navigation Links (preserved across desktop & mobile) */}
        <nav
          aria-label="Primary navigation"
          className="flex items-center gap-2 min-[360px]:gap-2.5 min-[410px]:gap-4 sm:gap-7 text-[10px] min-[375px]:text-[11px] min-[410px]:text-[12px] sm:text-[13px] font-semibold text-[#FFFFFF] drop-shadow-[0_1px_8px_rgba(16,3,7,0.75)] min-w-0"
        >
          <button
            type="button"
            onClick={advanceSlideshow}
            className="text-[#FFFFFF] hover:text-[#FFF3D6] border-b border-transparent hover:border-[#F0CF88] py-1 transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F0CF88]"
          >
            Menu
          </button>
          <a
            href={MAPS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#FFFFFF] hover:text-[#FFF3D6] border-b border-transparent hover:border-[#F0CF88] py-1 transition-colors duration-200 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F0CF88]"
          >
            Location
          </a>
          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#FFFFFF] hover:text-[#FFF3D6] border-b border-transparent hover:border-[#F0CF88] py-1 transition-colors duration-200 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F0CF88]"
          >
            Contact Us
          </a>
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="shrink-0">
          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-2 min-[375px]:px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-sm bg-gradient-to-b from-[#D42140] to-[#AD1731] hover:from-[#E32849] hover:to-[#BF1B37] text-[#FFFFFF] border border-[#F0CF88]/65 text-[10px] min-[375px]:text-[11px] sm:text-xs font-semibold tracking-wide transition-colors duration-200 whitespace-nowrap shrink-0 shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_6px_18px_rgba(18,3,7,0.45)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F0CF88]"
          >
            <span>Order Now</span>
          </a>
        </div>
      </header>

      {/* Hero Foreground Content — Grouped bottom-left directly over the hero across all devices */}
      <section
        aria-label="Appetite Restaurant Hero"
        className={`relative z-30 w-full max-w-[1640px] mx-auto px-4 min-[390px]:px-5 sm:px-8 lg:px-14 ${
          isCompactLandscape
            ? 'pb-[max(0.65rem,env(safe-area-inset-bottom))] pt-1'
            : 'pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:pb-9 lg:pb-12 pt-2'
        } flex flex-col justify-end mt-auto`}
      >
        {/* Primary Editorial Column */}
        <div className="w-full max-w-[660px] flex flex-col">
          {/* Restaurant Name */}
          <h1
            className={`no-select-ui font-bold tracking-[0.04em] text-[#FFFFFF] uppercase leading-[1.04] text-balance drop-shadow-[0_2px_14px_rgba(14,2,6,0.75)] ${
              isCompactLandscape
                ? 'text-xl sm:text-2xl'
                : 'text-[clamp(1.65rem,4.4vw,3.85rem)]'
            }`}
            style={{ fontFamily: 'var(--font-display)' }}
          >
            APPETITE RESTAURANT
          </h1>

          {/* Tagline */}
          <p
            className={`no-select-ui italic font-semibold text-[#FFF2D8] leading-tight drop-shadow-[0_2px_10px_rgba(14,2,6,0.7)] ${
              isCompactLandscape
                ? 'text-sm sm:text-base mt-0.5'
                : 'text-[clamp(1.125rem,2.15vw,1.8rem)] mt-1 sm:mt-1.5'
            }`}
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Thrill Your Taste Buds!
          </p>

          {/* Supporting Copy */}
          <p
            className={`no-select-ui text-[#FFFBF5] font-medium leading-relaxed max-w-xl drop-shadow-[0_1px_8px_rgba(14,2,6,0.75)] ${
              isCompactLandscape
                ? 'text-xs mt-1 line-clamp-1'
                : 'text-[13.5px] sm:text-[15.5px] mt-1.5 sm:mt-3.5'
            }`}
          >
            &ldquo;Craving something delicious and satisfying? We&apos;ve got you covered!&rdquo;
          </p>

          {/* Primary & Secondary Action Buttons */}
          <div
            className={`no-select-ui flex flex-wrap items-center gap-2.5 sm:gap-3.5 ${
              isCompactLandscape ? 'mt-2' : 'mt-4 sm:mt-6'
            }`}
          >
            <button
              type="button"
              onClick={advanceSlideshow}
              className={`no-select-ui inline-flex items-center justify-center gap-1.5 sm:gap-2 px-4 sm:px-5 ${
                isCompactLandscape ? 'min-h-[40px]' : 'min-h-[44px] sm:min-h-[46px]'
              } rounded-sm bg-gradient-to-b from-[#DC2646] to-[#B01632] hover:from-[#EE2F51] hover:to-[#C41C3A] text-[#FFFFFF] border border-[#F2D18B]/70 text-[12.5px] sm:text-sm font-semibold tracking-wide shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_8px_22px_rgba(18,3,7,0.42)] transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F0CF88]`}
            >
              <span>Explore Our Menu</span>
              <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#FFF2D8] shrink-0" aria-hidden="true" />
            </button>

            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={`no-select-ui inline-flex items-center justify-center gap-1.5 sm:gap-2 px-4.5 sm:px-6 ${
                isCompactLandscape ? 'min-h-[40px]' : 'min-h-[44px] sm:min-h-[46px]'
              } rounded-sm bg-gradient-to-b from-[#1AA650] via-[#158C42] to-[#0F7335] hover:from-[#1FB85A] hover:to-[#13853E] text-[#FFFFFF] border border-[#7CEEA6]/75 text-[12.5px] sm:text-sm font-semibold tracking-wide shadow-[inset_0_1px_0_rgba(255,255,255,0.34),0_10px_28px_rgba(6,34,16,0.52)] transition-all duration-200 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7CEEA6]`}
            >
              <MessageCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" aria-hidden="true" />
              <span>Order Now on WhatsApp</span>
            </a>
          </div>

          {/* Stationary Location & Call/WhatsApp Details */}
          <div
            className={`no-select-ui ${
              isCompactLandscape ? 'mt-2 pt-1.5' : 'mt-4 sm:mt-6 pt-3 sm:pt-4'
            } border-t border-[#FAF5EE]/30 flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-1.5 sm:gap-x-6 sm:gap-y-1.5 text-[12px] sm:text-[13px] font-medium text-[#FFFBF5] drop-shadow-[0_1px_8px_rgba(14,2,6,0.75)]`}
          >
            <a
              href={MAPS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-[#FFF2D8] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F0CF88]"
            >
              <MapPin className="w-3.5 h-3.5 text-[#F2D18B] shrink-0" aria-hidden="true" />
              <span>37 King Perekule Road, GRA Phase 2, Port Harcourt City.</span>
            </a>

            <a
              href={PHONE_HREF}
              className="inline-flex items-center gap-1.5 hover:text-[#FFF2D8] transition-colors tabular-nums whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F0CF88]"
            >
              <Phone className="w-3.5 h-3.5 text-[#F2D18B] shrink-0" aria-hidden="true" />
              <span>Call/WhatsApp: +234 916 444 6527</span>
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
