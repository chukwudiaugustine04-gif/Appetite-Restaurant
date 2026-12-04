/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronRight, MapPin, Menu, MessageCircle, Phone, X } from 'lucide-react';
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
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [viewport, setViewport] = useState<ViewportMetrics>(getViewportMetrics);
  const lastManualAdvanceRef = useRef<number>(0);

  // Track viewport dimensions & automatically close mobile drawer when switching to desktop layout
  useEffect(() => {
    const updateViewportMode = () => {
      setViewport(getViewportMetrics());
      if (window.innerWidth >= 768) {
        setMobileMenuOpen(false);
      }
    };

    updateViewportMode();
    window.addEventListener('resize', updateViewportMode, { passive: true });
    window.addEventListener('orientationchange', updateViewportMode, { passive: true });
    return () => {
      window.removeEventListener('resize', updateViewportMode);
      window.removeEventListener('orientationchange', updateViewportMode);
    };
  }, []);

  // Close mobile menu cleanly with Escape key
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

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
    if (now - lastManualAdvanceRef.current < 850) return;
    lastManualAdvanceRef.current = now;
    setActiveIndex((prev) => (prev + 1) % DISH_SLIDES.length);
  }, []);

  const handleMobileMenuSlide = useCallback(() => {
    advanceSlideshow();
    setMobileMenuOpen(false);
  }, [advanceSlideshow]);

  const resetToStart = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    lastManualAdvanceRef.current = Date.now();
    setActiveIndex(0);
    setMobileMenuOpen(false);
  }, []);

  const { isCompactLandscape } = viewport;

  return (
    <main
      className={`relative w-full text-[#FFFFFF] flex flex-col ${
        isCompactLandscape
          ? 'h-[100dvh] overflow-hidden bg-[#360915] justify-between'
          : 'min-h-[100dvh] md:h-[100dvh] overflow-x-hidden md:overflow-hidden bg-[#360A16] md:bg-[#360915] md:justify-between'
      }`}
    >
      {/* Subtle cherry-gold top framing accent line */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed md:absolute top-0 inset-x-0 h-[2px] z-[60] bg-gradient-to-r from-[#C21E3B] via-[#D4AF6A] to-[#C21E3B]"
      />

      {/* Sleek Mobile Header with Hamburger Navigation (< 768px) */}
      {!isCompactLandscape && (
        <>
          <header
            className={`no-select-ui md:hidden fixed top-[2px] inset-x-0 z-50 px-4 pt-[max(0.45rem,env(safe-area-inset-top))] pb-2 flex items-center justify-between gap-2.5 border-b transition-colors duration-200 ${
              mobileMenuOpen
                ? 'bg-[#2B0712]/95 border-[#F2D18B]/20 backdrop-blur-lg'
                : 'bg-[#24060E]/68 border-[#FAF5EE]/10 backdrop-blur-md'
            }`}
          >
            <a
              href="#top"
              onClick={resetToStart}
              aria-label="Appetite Restaurant"
              className="focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F0CF88] rounded-sm shrink-0"
            >
              <BrandMark />
            </a>

            <div className="flex items-center gap-1.5 shrink-0">
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center min-h-[36px] px-3 py-1.5 rounded-[5px] bg-gradient-to-b from-[#D62242] to-[#AC1631] hover:from-[#E62B4D] hover:to-[#BF1B37] active:scale-[0.98] text-[#FFFFFF] border border-[#F2D18B]/55 text-[11.5px] font-semibold tracking-wide transition-all duration-150 whitespace-nowrap shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_4px_12px_rgba(18,3,7,0.3)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F0CF88]"
              >
                Order Now
              </a>

              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                aria-expanded={mobileMenuOpen}
                aria-controls="mobile-navigation-drawer"
                className="inline-flex items-center justify-center min-h-[40px] min-w-[40px] rounded-md text-[#FAF5EE] hover:bg-[#FAF5EE]/10 active:bg-[#FAF5EE]/16 transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F0CF88]"
              >
                {mobileMenuOpen ? (
                  <X className="w-5 h-5" aria-hidden="true" />
                ) : (
                  <Menu className="w-5 h-5" aria-hidden="true" />
                )}
              </button>
            </div>
          </header>

          {/* Mobile Drawer Backdrop */}
          <div
            aria-hidden="true"
            onClick={() => setMobileMenuOpen(false)}
            className={`md:hidden fixed inset-0 z-40 bg-[#18040A]/55 backdrop-blur-[2px] transition-opacity duration-200 ${
              mobileMenuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
            }`}
          />

          {/* Smooth Animated Mobile Navigation Drawer */}
          <nav
            id="mobile-navigation-drawer"
            aria-label="Mobile navigation"
            aria-hidden={!mobileMenuOpen}
            className={`no-select-ui md:hidden fixed top-[calc(max(0.45rem,env(safe-area-inset-top))+50px)] inset-x-3 z-50 rounded-lg bg-[#2E0813]/96 backdrop-blur-xl border border-[#F2D18B]/20 shadow-[0_18px_42px_rgba(12,2,5,0.6)] overflow-hidden transition-all duration-200 ease-out origin-top ${
              mobileMenuOpen
                ? 'opacity-100 translate-y-0 scale-100 pointer-events-auto'
                : 'opacity-0 -translate-y-2 scale-[0.98] pointer-events-none'
            }`}
          >
            <div className="divide-y divide-[#FAF5EE]/10">
              <button
                type="button"
                tabIndex={mobileMenuOpen ? 0 : -1}
                onClick={handleMobileMenuSlide}
                className="w-full min-h-[48px] px-4 py-3 flex items-center justify-between text-left text-[14.5px] font-medium text-[#FAF5EE] hover:bg-[#FAF5EE]/8 active:bg-[#FAF5EE]/12 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#F0CF88]"
              >
                <span>Menu</span>
                <ChevronRight className="w-4 h-4 text-[#F2D18B]/80 shrink-0" aria-hidden="true" />
              </button>

              <a
                href={MAPS_URL}
                target="_blank"
                rel="noopener noreferrer"
                tabIndex={mobileMenuOpen ? 0 : -1}
                onClick={() => setMobileMenuOpen(false)}
                className="w-full min-h-[48px] px-4 py-3 flex items-center justify-between text-[14.5px] font-medium text-[#FAF5EE] hover:bg-[#FAF5EE]/8 active:bg-[#FAF5EE]/12 transition-colors focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#F0CF88]"
              >
                <span>Location</span>
                <ChevronRight className="w-4 h-4 text-[#F2D18B]/80 shrink-0" aria-hidden="true" />
              </a>

              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                tabIndex={mobileMenuOpen ? 0 : -1}
                onClick={() => setMobileMenuOpen(false)}
                className="w-full min-h-[48px] px-4 py-3 flex items-center justify-between text-[14.5px] font-medium text-[#FAF5EE] hover:bg-[#FAF5EE]/8 active:bg-[#FAF5EE]/12 transition-colors focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#F0CF88]"
              >
                <span>Contact Us</span>
                <ChevronRight className="w-4 h-4 text-[#F2D18B]/80 shrink-0" aria-hidden="true" />
              </a>
            </div>
          </nav>
        </>
      )}

      {/* Desktop & Compact Landscape Header (Preserved intact) */}
      <header
        className={`no-select-ui ${
          isCompactLandscape ? 'flex' : 'hidden md:flex'
        } relative z-30 w-full max-w-[1640px] mx-auto px-8 lg:px-14 pt-5 pb-2 items-center justify-between gap-8 min-w-0`}
      >
        <a
          href="#top"
          onClick={resetToStart}
          aria-label="Appetite Restaurant"
          className="focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F0CF88] rounded-sm shrink-0"
        >
          <BrandMark />
        </a>

        <nav
          aria-label="Primary navigation"
          className="flex items-center gap-7 text-[13px] font-semibold text-[#FFFFFF] drop-shadow-[0_1px_8px_rgba(16,3,7,0.75)] min-w-0"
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

        <div className="shrink-0">
          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-sm bg-gradient-to-b from-[#D42140] to-[#AD1731] hover:from-[#E32849] hover:to-[#BF1B37] text-[#FFFFFF] border border-[#F0CF88]/65 text-xs font-semibold tracking-wide transition-colors duration-200 whitespace-nowrap shrink-0 shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_6px_18px_rgba(18,3,7,0.45)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F0CF88]"
          >
            <span>Order Now</span>
          </a>
        </div>
      </header>

      {/* Atmospheric Food Slideshow (Integrated upper-mid backdrop on mobile; full-screen backdrop on desktop) */}
      <HeroSlideshow activeIndex={activeIndex} isCompactLandscape={isCompactLandscape} />

      {/* Unified Hero Editorial Composition */}
      <section
        aria-label="Appetite Restaurant Hero"
        className={`relative z-30 w-full max-w-[1640px] mx-auto ${
          isCompactLandscape
            ? 'px-8 pb-[max(0.65rem,env(safe-area-inset-bottom))] pt-1 flex flex-col justify-end mt-auto'
            : 'pt-[clamp(260px,50dvh,470px)] md:pt-2 md:mt-auto flex flex-col justify-start md:justify-end px-4 min-[390px]:px-5 sm:px-8 lg:px-14 pb-[max(1.5rem,env(safe-area-inset-bottom))] md:pb-9 lg:pb-12'
        }`}
      >
        {/* Soft tonal ambient warmth behind mobile text block, none on desktop */}
        {!isCompactLandscape && (
          <div
            aria-hidden="true"
            className="md:hidden pointer-events-none absolute inset-x-0 bottom-0 top-[clamp(225px,44dvh,415px)] -z-10"
            style={{
              background:
                'radial-gradient(ellipse 92% 60% at 22% 24%, rgba(126,24,49,0.28) 0%, transparent 72%), linear-gradient(180deg, transparent 0%, rgba(54,10,22,0.92) 15%, #310914 68%, #25070F 100%)',
            }}
          />
        )}

        {/* Primary Editorial Column */}
        <div className="w-full max-w-[660px] flex flex-col">
          {/* Restaurant Name */}
          <h1
            className={`no-select-ui font-bold text-[#FFFFFF] uppercase drop-shadow-[0_2px_12px_rgba(14,2,6,0.72)] ${
              isCompactLandscape
                ? 'text-xl sm:text-2xl leading-[1.04] tracking-[0.04em]'
                : 'text-[clamp(1.38rem,5.7vw,1.9rem)] md:text-[clamp(2.4rem,4.4vw,3.85rem)] leading-[1.1] md:leading-[1.04] tracking-[0.025em] md:tracking-[0.04em]'
            }`}
            style={{ fontFamily: 'var(--font-display)' }}
          >
            APPETITE RESTAURANT
          </h1>

          {/* Tagline */}
          <p
            className={`no-select-ui italic font-semibold text-[#F5D692] md:text-[#FFF2D8] leading-tight drop-shadow-[0_2px_10px_rgba(14,2,6,0.68)] ${
              isCompactLandscape
                ? 'text-sm sm:text-base mt-0.5'
                : 'text-[clamp(1.08rem,4.3vw,1.3rem)] md:text-[clamp(1.25rem,2.15vw,1.8rem)] mt-1 md:mt-1.5'
            }`}
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Thrill Your Taste Buds!
          </p>

          {/* Introductory Description */}
          <p
            className={`no-select-ui text-[#EFE6DC]/90 md:text-[#FFFBF5] font-normal md:font-medium leading-[1.52] md:leading-relaxed max-w-[34ch] sm:max-w-xl drop-shadow-[0_1px_8px_rgba(14,2,6,0.65)] ${
              isCompactLandscape
                ? 'text-xs mt-1 line-clamp-1'
                : 'text-[13px] sm:text-[14.5px] md:text-[15.5px] mt-2 md:mt-3.5'
            }`}
          >
            &ldquo;Craving something delicious and satisfying? We&apos;ve got you covered!&rdquo;
          </p>

          {/* Proportionate Inline Primary & Secondary CTAs */}
          <div
            className={`no-select-ui flex flex-wrap items-center ${
              isCompactLandscape
                ? 'gap-2.5 mt-2'
                : 'gap-2 min-[390px]:gap-2.5 md:gap-3.5 mt-4 md:mt-6'
            }`}
          >
            <button
              type="button"
              onClick={advanceSlideshow}
              className={`no-select-ui inline-flex items-center justify-center gap-1.5 md:gap-2 px-3 min-[390px]:px-4 md:px-5 ${
                isCompactLandscape
                  ? 'min-h-[40px] rounded-sm'
                  : 'min-h-[40px] md:min-h-[46px] rounded-[5px] md:rounded-sm'
              } bg-gradient-to-b from-[#D62242] to-[#AC1631] hover:from-[#E62B4D] hover:to-[#BF1B37] active:scale-[0.985] text-[#FFFFFF] border border-[#F2D18B]/60 text-[12px] min-[390px]:text-[12.5px] md:text-sm font-semibold tracking-wide shadow-[inset_0_1px_0_rgba(255,255,255,0.24),0_6px_18px_rgba(18,3,7,0.36)] transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F0CF88]`}
            >
              <span>Explore Our Menu</span>
              <ArrowRight className="w-3.5 h-3.5 md:w-4 md:h-4 text-[#FFF2D8] shrink-0" aria-hidden="true" />
            </button>

            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={`no-select-ui inline-flex items-center justify-center gap-1.5 md:gap-2 px-3 min-[390px]:px-4 md:px-5 ${
                isCompactLandscape
                  ? 'min-h-[40px] rounded-sm'
                  : 'min-h-[40px] md:min-h-[46px] rounded-[5px] md:rounded-sm'
              } bg-[#167A40]/92 hover:bg-[#198C49] active:scale-[0.985] text-[#F5FFF8] border border-[#6FE29D]/40 md:border-[#7CEEA6]/70 text-[12px] min-[390px]:text-[12.5px] md:text-sm font-semibold tracking-wide shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_4px_14px_rgba(6,34,16,0.3)] transition-all duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7CEEA6]`}
            >
              <MessageCircle className="w-3.5 h-3.5 md:w-4 md:h-4 shrink-0" aria-hidden="true" />
              <span>Order Now on WhatsApp</span>
            </a>
          </div>

          {/* Connected Hospitality Contact Details */}
          <div
            className={`no-select-ui ${
              isCompactLandscape
                ? 'mt-2 pt-1.5 border-t border-[#FAF5EE]/28 flex flex-row flex-wrap items-center gap-x-6 gap-y-1 text-[12px]'
                : 'mt-4 pt-3.5 md:mt-6 md:pt-4 border-t border-[#F2D18B]/22 md:border-[#FAF5EE]/30 flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-1.5 sm:gap-x-6 sm:gap-y-2 text-[12.5px] md:text-[13px]'
            } font-medium text-[#FAF5EE]/95 md:text-[#FFFBF5] drop-shadow-[0_1px_6px_rgba(14,2,6,0.6)]`}
          >
            <a
              href={MAPS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-start sm:items-center gap-1.5 py-0.5 leading-snug hover:text-[#F5D692] active:text-[#F5D692] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F0CF88]"
            >
              <MapPin className="w-3.5 h-3.5 text-[#F2D18B] shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
              <span>37 King Perekule Road, GRA Phase 2, Port Harcourt City.</span>
            </a>

            <a
              href={PHONE_HREF}
              className="inline-flex items-center gap-1.5 py-0.5 hover:text-[#F5D692] active:text-[#F5D692] transition-colors tabular-nums whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F0CF88]"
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
