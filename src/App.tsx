/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useState } from 'react';
import {
  ArrowRight,
  ChevronRight,
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  Utensils,
  X,
} from 'lucide-react';
import { BrandMark } from './components/BrandMark';
import { HeroSlideshow } from './components/HeroSlideshow';
import { MenuPage } from './components/MenuPage';
import { WhatsAppIcon } from './components/WhatsAppIcon';
import {
  MAPS_URL,
  PHONE_HREF,
  RESTAURANT_ADDRESS,
  RESTAURANT_DESCRIPTION,
  RESTAURANT_TAGLINE,
  WHATSAPP_NUMBER_DISPLAY,
  WHATSAPP_ORDER_URL,
} from './constants/restaurant';
import { DISH_SLIDES } from './data/dishes';

const SLIDE_INTERVAL_MS = 4000;

type PageRoute = 'home' | 'menu';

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

const getRouteFromLocation = (): PageRoute => {
  if (typeof window === 'undefined') return 'home';
  const normalizedPath = window.location.pathname.replace(/\/+$/, '');
  if (normalizedPath === '/menu' || window.location.hash === '#/menu') {
    return 'menu';
  }
  return 'home';
};

export default function App() {
  const [currentPage, setCurrentPage] = useState<PageRoute>(getRouteFromLocation);
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [viewport, setViewport] = useState<ViewportMetrics>(getViewportMetrics);

  // Sync browser back/forward history & document title
  useEffect(() => {
    const syncRoute = () => {
      setCurrentPage(getRouteFromLocation());
      setMobileMenuOpen(false);
    };

    window.addEventListener('popstate', syncRoute);
    window.addEventListener('hashchange', syncRoute);
    return () => {
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener('hashchange', syncRoute);
    };
  }, []);

  useEffect(() => {
    document.title =
      currentPage === 'menu'
        ? 'Our Menu — Appetite Restaurant'
        : 'Appetite Restaurant — Thrill Your Taste Buds!';
  }, [currentPage]);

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

  // Automatic smooth crossfade slideshow across all eight dish photographs while on homepage
  useEffect(() => {
    if (currentPage !== 'home') return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) return;

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % DISH_SLIDES.length);
    }, SLIDE_INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, [currentPage]);

  const navigateTo = useCallback((page: PageRoute) => {
    const targetPath = page === 'menu' ? '/menu' : '/';
    if (window.location.pathname !== targetPath) {
      window.history.pushState({ page }, '', targetPath);
    }
    setCurrentPage(page);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleLogoClick = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      setActiveIndex(0);
      navigateTo('home');
    },
    [navigateTo]
  );

  const { isCompactLandscape } = viewport;
  const isHomePage = currentPage === 'home';

  const mainContainerClasses = isHomePage
    ? isCompactLandscape
      ? 'h-[100dvh] overflow-hidden justify-between'
      : 'min-h-[100dvh] md:h-[100dvh] overflow-x-hidden md:overflow-hidden md:justify-between'
    : 'min-h-[100dvh] overflow-x-hidden';

  return (
    <main className={`relative w-full text-[#FFFFFF] flex flex-col bg-[#360915] ${mainContainerClasses}`}>
      {/* Subtle cherry-gold top framing accent line */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed md:absolute top-0 inset-x-0 h-[2px] z-[60] bg-gradient-to-r from-[#C21E3B] via-[#D4AF6A] to-[#C21E3B]"
      />

      {/* Sleek Mobile Header with Hamburger Navigation (< 768px only) */}
      {!isCompactLandscape && (
        <>
          <header
            className={`no-select-ui md:hidden fixed top-[2px] inset-x-0 z-50 px-3 min-[360px]:px-3.5 min-[390px]:px-4 pt-[max(0.45rem,env(safe-area-inset-top))] pb-2 flex items-center justify-between gap-2 border-b transition-colors duration-200 ${
              mobileMenuOpen
                ? 'bg-[#320814]/96 border-[#D4AF6A]/25 backdrop-blur-lg'
                : 'bg-[#320814]/86 border-[#D4AF6A]/18 backdrop-blur-md'
            }`}
          >
            <a
              href="/"
              onClick={handleLogoClick}
              aria-label="Appetite Restaurant Home"
              className="focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F0CF88] rounded-sm shrink-0"
            >
              <BrandMark />
            </a>

            <div className="flex items-center gap-1.5 shrink-0">
              <a
                href={WHATSAPP_ORDER_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center min-h-[34px] px-3 py-1.5 rounded-md bg-gradient-to-b from-[#D92344] to-[#B01632] hover:from-[#EB2C4E] hover:to-[#C21A38] active:scale-[0.98] text-[#FFFFFF] border border-[#F2D18B]/50 text-[11.5px] font-semibold tracking-wide transition-all duration-150 whitespace-nowrap shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_4px_12px_rgba(18,3,7,0.3)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F0CF88]"
              >
                Order Now
              </a>

              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                aria-expanded={mobileMenuOpen}
                aria-controls="mobile-navigation-drawer"
                className="inline-flex items-center justify-center min-h-[38px] min-w-[38px] rounded-md text-[#FAF5EE] hover:bg-[#FAF5EE]/10 active:bg-[#FAF5EE]/16 transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F0CF88]"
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
            className={`no-select-ui md:hidden fixed top-[calc(max(0.45rem,env(safe-area-inset-top))+50px)] inset-x-3 z-50 rounded-lg bg-[#320814]/96 backdrop-blur-xl border border-[#D4AF6A]/25 shadow-[0_18px_42px_rgba(12,2,5,0.6)] overflow-hidden transition-all duration-200 ease-out origin-top ${
              mobileMenuOpen
                ? 'opacity-100 translate-y-0 scale-100 pointer-events-auto'
                : 'opacity-0 -translate-y-2 scale-[0.98] pointer-events-none'
            }`}
          >
            <div className="divide-y divide-[#FAF5EE]/10">
              {!isHomePage && (
                <button
                  type="button"
                  tabIndex={mobileMenuOpen ? 0 : -1}
                  onClick={() => navigateTo('home')}
                  className="w-full min-h-[48px] px-4 py-3 flex items-center justify-between text-left text-[14.5px] font-medium text-[#FAF5EE] hover:bg-[#FAF5EE]/8 active:bg-[#FAF5EE]/12 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#F0CF88]"
                >
                  <span>Home</span>
                  <ChevronRight className="w-4 h-4 text-[#F2D18B]/80 shrink-0" aria-hidden="true" />
                </button>
              )}

              <button
                type="button"
                tabIndex={mobileMenuOpen ? 0 : -1}
                onClick={() => navigateTo('menu')}
                className={`w-full min-h-[48px] px-4 py-3 flex items-center justify-between text-left text-[14.5px] font-medium transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#F0CF88] ${
                  !isHomePage
                    ? 'text-[#ECC778] bg-[#FAF5EE]/6'
                    : 'text-[#FAF5EE] hover:bg-[#FAF5EE]/8 active:bg-[#FAF5EE]/12'
                }`}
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
                href={WHATSAPP_ORDER_URL}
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

      {/* Desktop & Compact Landscape Header (Preserved intact on Homepage) */}
      <header
        className={`no-select-ui ${
          isCompactLandscape ? 'flex' : 'hidden md:flex'
        } relative z-30 w-full max-w-[1640px] mx-auto px-8 lg:px-14 pt-5 pb-2 items-center justify-between gap-8 min-w-0`}
      >
        <a
          href="/"
          onClick={handleLogoClick}
          aria-label="Appetite Restaurant Home"
          className="focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F0CF88] rounded-sm shrink-0"
        >
          <BrandMark />
        </a>

        <nav
          aria-label="Primary navigation"
          className="flex items-center gap-7 text-[13px] font-semibold text-[#FFFFFF] drop-shadow-[0_1px_8px_rgba(16,3,7,0.75)] min-w-0"
        >
          {!isHomePage && (
            <button
              type="button"
              onClick={() => navigateTo('home')}
              className="text-[#FFFFFF] hover:text-[#FFF3D6] border-b border-transparent hover:border-[#F0CF88] py-1 transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F0CF88]"
            >
              Home
            </button>
          )}
          <button
            type="button"
            onClick={() => navigateTo('menu')}
            className={`${
              !isHomePage
                ? 'text-[#FFF3D6] border-[#F0CF88]'
                : 'text-[#FFFFFF] hover:text-[#FFF3D6] border-transparent hover:border-[#F0CF88]'
            } border-b py-1 transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F0CF88]`}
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
            href={WHATSAPP_ORDER_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#FFFFFF] hover:text-[#FFF3D6] border-b border-transparent hover:border-[#F0CF88] py-1 transition-colors duration-200 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F0CF88]"
          >
            Contact Us
          </a>
        </nav>

        <div className="shrink-0">
          <a
            href={WHATSAPP_ORDER_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-sm bg-gradient-to-b from-[#D42140] to-[#AD1731] hover:from-[#E32849] hover:to-[#BF1B37] text-[#FFFFFF] border border-[#F0CF88]/65 text-xs font-semibold tracking-wide transition-colors duration-200 whitespace-nowrap shrink-0 shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_6px_18px_rgba(18,3,7,0.45)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F0CF88]"
          >
            <span>Order Now</span>
          </a>
        </div>
      </header>

      {isHomePage ? (
        <>
          {/* Food Slideshow (Full background of mobile hero; full-screen backdrop on desktop) */}
          <HeroSlideshow activeIndex={activeIndex} isCompactLandscape={isCompactLandscape} />

          {/* Hero Foreground Content & Contact Area */}
          <section
            aria-label="Appetite Restaurant Hero"
            className={`relative z-30 w-full max-w-[1640px] mx-auto ${
              isCompactLandscape
                ? 'px-8 pb-[max(0.65rem,env(safe-area-inset-bottom))] pt-1 flex flex-col justify-end mt-auto'
                : 'flex flex-col flex-1 md:flex-initial justify-start md:justify-end md:mt-auto px-3 min-[375px]:px-4 min-[390px]:px-5 sm:px-8 lg:px-14 pb-[max(1.25rem,env(safe-area-inset-bottom))] md:pb-9 lg:pb-12'
            }`}
          >
            {/* Mobile: Centred Hero Block keeping exact tall-phone position while scaling gracefully on shorter phones; Desktop: Bottom-left Editorial Column */}
            <div
              className={`w-full ${
                isCompactLandscape
                  ? 'max-w-[660px] flex flex-col'
                  : 'min-h-[clamp(440px,83dvh,760px)] pt-16 pb-6 flex flex-col justify-end items-center text-center md:min-h-0 md:pt-0 md:pb-0 md:max-w-[660px] md:items-start md:text-left'
              }`}
            >
              {/* Restaurant Name */}
              <h1
                className={`no-select-ui font-bold text-[#FFFFFF] uppercase drop-shadow-[0_2px_12px_rgba(14,2,6,0.82)] ${
                  isCompactLandscape
                    ? 'text-xl sm:text-2xl leading-[1.04] tracking-[0.04em]'
                    : 'text-[clamp(1.36rem,5.8vw,2rem)] md:text-[clamp(2.4rem,4.4vw,3.85rem)] leading-[1.08] md:leading-[1.04] tracking-[0.03em] md:tracking-[0.04em] max-w-full'
                }`}
                style={{ fontFamily: 'var(--font-display)' }}
              >
                APPETITE RESTAURANT
              </h1>

              {/* Tagline */}
              <p
                className={`no-select-ui italic font-semibold text-[#ECC778] md:text-[#FFF2D8] leading-tight drop-shadow-[0_2px_10px_rgba(14,2,6,0.8)] ${
                  isCompactLandscape
                    ? 'text-sm sm:text-base mt-0.5'
                    : 'text-[clamp(1.1rem,4.3vw,1.35rem)] md:text-[clamp(1.25rem,2.15vw,1.8rem)] mt-1.5 md:mt-1.5'
                }`}
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {RESTAURANT_TAGLINE}
              </p>

              {/* Introductory Description */}
              <p
                className={`no-select-ui text-[#FAF5EE] md:text-[#FFFBF5] font-normal md:font-medium leading-[1.48] md:leading-relaxed max-w-[34ch] sm:max-w-xl drop-shadow-[0_1px_8px_rgba(14,2,6,0.8)] ${
                  isCompactLandscape
                    ? 'text-xs mt-1 line-clamp-1'
                    : 'text-[13px] min-[390px]:text-[13.5px] md:text-[15.5px] mt-2.5 md:mt-3.5 px-1 md:px-0'
                }`}
              >
                &ldquo;{RESTAURANT_DESCRIPTION}&rdquo;
              </p>

              {/* CTA Buttons — Horizontally Side-by-Side on One Line on Mobile */}
              <div
                className={`no-select-ui flex items-center ${
                  isCompactLandscape
                    ? 'flex-wrap gap-2.5 mt-2'
                    : 'flex-nowrap md:flex-wrap justify-center md:justify-start gap-1.5 min-[375px]:gap-2 min-[390px]:gap-2.5 md:gap-3.5 mt-4.5 md:mt-6 max-w-full'
                }`}
              >
                <button
                  type="button"
                  onClick={() => navigateTo('menu')}
                  className={`no-select-ui inline-flex items-center justify-center gap-1 min-[375px]:gap-1.5 md:gap-2 px-2 min-[360px]:px-2.5 min-[390px]:px-3 min-[414px]:px-3.5 md:px-5 ${
                    isCompactLandscape
                      ? 'min-h-[40px] rounded-sm'
                      : 'min-h-[40px] h-[40px] md:h-auto md:min-h-[46px] rounded-lg md:rounded-sm'
                  } bg-gradient-to-b from-[#D92344] to-[#B01632] hover:from-[#EB2C4E] hover:to-[#C21A38] active:scale-[0.985] text-[#FFFFFF] border border-[#F2D18B]/60 text-[10px] min-[360px]:text-[11px] min-[390px]:text-[12px] md:text-sm font-semibold tracking-wide shadow-[inset_0_1px_0_rgba(255,255,255,0.24),0_6px_16px_rgba(18,3,7,0.38)] transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F0CF88]`}
                >
                  <Utensils
                    className="md:hidden w-3 h-3 min-[375px]:w-3.5 min-[375px]:h-3.5 text-[#FFFFFF] shrink-0"
                    aria-hidden="true"
                  />
                  <span>Explore Our Menu</span>
                  <ArrowRight
                    className="w-3 h-3 min-[375px]:w-3.5 min-[375px]:h-3.5 md:w-4 md:h-4 text-[#FFFFFF] md:text-[#FFF2D8] shrink-0"
                    aria-hidden="true"
                  />
                </button>

                <a
                  href={WHATSAPP_ORDER_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`no-select-ui inline-flex items-center justify-center gap-1 min-[375px]:gap-1.5 md:gap-2 px-2 min-[360px]:px-2.5 min-[390px]:px-3 min-[414px]:px-3.5 md:px-6 ${
                    isCompactLandscape
                      ? 'min-h-[40px] rounded-sm'
                      : 'min-h-[40px] h-[40px] md:h-auto md:min-h-[46px] rounded-lg md:rounded-sm'
                  } bg-gradient-to-b from-[#1AA650] to-[#127D3B] hover:from-[#1FB85A] hover:to-[#158F44] active:scale-[0.985] text-[#FFFFFF] border border-[#7CEEA6]/55 md:border-[#7CEEA6]/75 text-[10px] min-[360px]:text-[11px] min-[390px]:text-[12px] md:text-sm font-semibold tracking-wide shadow-[inset_0_1px_0_rgba(255,255,255,0.26),0_6px_16px_rgba(6,34,16,0.4)] transition-all duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7CEEA6]`}
                >
                  <WhatsAppIcon className="md:hidden w-3.5 h-3.5 text-[#FFFFFF] shrink-0" />
                  <MessageCircle className="hidden md:block w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Order Now on WhatsApp</span>
                </a>
              </div>
            </div>

            {/* Contact Section: 2 Columns with Gold Divider/Icons on Mobile; Preserved Single-Row on Desktop */}
            <div
              className={`no-select-ui w-full ${
                isCompactLandscape
                  ? 'max-w-[660px] mt-2 pt-1.5 border-t border-[#FAF5EE]/30 flex flex-row flex-wrap items-center gap-x-6 gap-y-1 text-[12px] font-medium text-[#FFFBF5] drop-shadow-[0_1px_8px_rgba(14,2,6,0.75)]'
                  : 'max-w-[520px] mx-auto md:mx-0 md:max-w-[660px] pt-3.5 pb-4 md:mt-6 md:pt-4 md:pb-0 md:border-t md:border-[#FAF5EE]/30 font-medium text-[#FAF5EE] md:text-[#FFFBF5] drop-shadow-[0_1px_8px_rgba(14,2,6,0.75)]'
              }`}
            >
              {/* Subtle Horizontal Gold/Burgundy Divider on Mobile */}
              {!isCompactLandscape && (
                <div
                  aria-hidden="true"
                  className="md:hidden w-full h-px mb-4 bg-gradient-to-r from-[#531022]/30 via-[#D4AF6A]/55 to-[#531022]/30"
                />
              )}

              <div
                className={
                  isCompactLandscape
                    ? 'contents'
                    : 'grid grid-cols-1 min-[350px]:grid-cols-[1.15fr_1px_1fr] items-start gap-3.5 min-[350px]:gap-3 md:flex md:flex-row md:flex-wrap md:items-center md:gap-x-6 md:gap-y-1.5 text-[12px] min-[390px]:text-[12.5px] md:text-[13px]'
                }
              >
                {/* Location Column */}
                <a
                  href={MAPS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={
                    isCompactLandscape
                      ? 'inline-flex items-center gap-1.5 hover:text-[#FFF2D8] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F0CF88]'
                      : 'flex flex-col items-center text-center gap-1.5 px-1 md:px-0 md:inline-flex md:flex-row md:items-center md:text-left hover:text-[#FFF2D8] active:text-[#ECC778] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F0CF88]'
                  }
                >
                  <MapPin
                    className="w-4 h-4 md:w-3.5 md:h-3.5 text-[#ECC778] md:text-[#F2D18B] shrink-0"
                    aria-hidden="true"
                  />
                  <span className="leading-[1.45] md:leading-normal">{RESTAURANT_ADDRESS}</span>
                </a>

                {/* Subtle Vertical Gold Divider on Mobile Two-Column Layout */}
                {!isCompactLandscape && (
                  <div
                    aria-hidden="true"
                    className="hidden min-[350px]:block md:hidden w-px self-stretch bg-gradient-to-b from-transparent via-[#D4AF6A]/45 to-transparent"
                  />
                )}

                {/* Telephone Column */}
                <div
                  className={
                    isCompactLandscape
                      ? 'inline-flex items-center gap-1.5 shrink-0'
                      : 'flex flex-col items-center text-center gap-1 px-1 md:px-0 md:inline-flex md:flex-row md:items-center md:text-left md:gap-1.5 shrink-0'
                  }
                >
                  <Phone
                    className="w-4 h-4 md:w-3.5 md:h-3.5 text-[#ECC778] md:text-[#F2D18B] shrink-0"
                    aria-hidden="true"
                  />

                  {!isCompactLandscape && (
                    <>
                      <a
                        href={WHATSAPP_ORDER_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="md:hidden text-[11px] font-semibold uppercase tracking-[0.12em] text-[#ECC778] hover:text-[#FFF2D8] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F0CF88]"
                      >
                        Call/WhatsApp
                      </a>
                      <a
                        href={PHONE_HREF}
                        className="md:hidden text-[12.5px] font-semibold text-[#FFFFFF] hover:text-[#ECC778] tabular-nums whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F0CF88]"
                      >
                        {WHATSAPP_NUMBER_DISPLAY}
                      </a>
                    </>
                  )}

                  <a
                    href={PHONE_HREF}
                    className={`${
                      isCompactLandscape ? 'inline' : 'hidden md:inline'
                    } hover:text-[#FFF2D8] transition-colors tabular-nums whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F0CF88]`}
                  >
                    Call/WhatsApp: {WHATSAPP_NUMBER_DISPLAY}
                  </a>
                </div>
              </div>
            </div>
          </section>
        </>
      ) : (
        <MenuPage
          onBackHome={() => navigateTo('home')}
          isCompactLandscape={isCompactLandscape}
        />
      )}
    </main>
  );
}
