import React, { useState } from 'react';
import { ArrowLeft, MapPin, Phone, Utensils } from 'lucide-react';
import { DISH_SLIDES } from '../data/dishes';
import {
  MAPS_URL,
  PHONE_HREF,
  RESTAURANT_ADDRESS,
  RESTAURANT_DESCRIPTION,
  RESTAURANT_TAGLINE,
  WHATSAPP_NUMBER_DISPLAY,
  WHATSAPP_ORDER_URL,
} from '../constants/restaurant';
import { WhatsAppIcon } from './WhatsAppIcon';

interface MenuPageProps {
  onBackHome: () => void;
  isCompactLandscape: boolean;
}

export const MenuPage: React.FC<MenuPageProps> = ({
  onBackHome,
  isCompactLandscape,
}) => {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const markFailed = (id: string) => {
    setFailedImages((prev) => (prev[id] ? prev : { ...prev, [id]: true }));
  };

  return (
    <div className="no-select-ui relative flex-1 w-full bg-[#360915] text-[#FFFFFF]">
      {/* Subtle cherry-burgundy ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[420px]"
        style={{
          background:
            'radial-gradient(ellipse 80% 55% at 50% 0%, rgba(168, 24, 52, 0.34) 0%, rgba(76, 11, 27, 0.14) 55%, rgba(54, 9, 21, 0) 100%)',
        }}
      />

      <div
        className={`relative z-10 w-full max-w-[1440px] mx-auto px-4 min-[390px]:px-5 sm:px-8 lg:px-14 ${
          isCompactLandscape
            ? 'pt-5'
            : 'pt-[calc(max(0.45rem,env(safe-area-inset-top))+68px)] md:pt-8'
        } pb-[max(2.5rem,env(safe-area-inset-bottom))]`}
      >
        {/* Top Back to Homepage Control */}
        <div className="flex items-center justify-between gap-4 mb-6 sm:mb-8">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-lg md:rounded-sm bg-[#280710]/90 hover:bg-[#420B19] active:scale-[0.985] text-[#FAF5EE] border border-[#D4AF6A]/35 hover:border-[#F0CF88]/70 text-xs sm:text-[13px] font-semibold tracking-wide transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer shadow-[0_6px_16px_rgba(14,2,6,0.3)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F0CF88]"
          >
            <ArrowLeft className="w-4 h-4 text-[#ECC778] shrink-0" aria-hidden="true" />
            <span>Back to Home</span>
          </button>
        </div>

        {/* Menu Header Presentation */}
        <header className="max-w-2xl mx-auto text-center mb-9 sm:mb-12">
          <h1
            className="font-bold text-[#FFFFFF] uppercase text-[clamp(2rem,6.5vw,3.35rem)] leading-[1.06] tracking-[0.04em] drop-shadow-[0_2px_12px_rgba(14,2,6,0.75)]"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Our Menu
          </h1>

          <div
            aria-hidden="true"
            className="w-20 h-px mx-auto my-3 sm:my-3.5 bg-gradient-to-r from-transparent via-[#D4AF6A] to-transparent"
          />

          <p
            className="italic font-semibold text-[#ECC778] text-[clamp(1.2rem,4vw,1.65rem)] leading-tight"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {RESTAURANT_TAGLINE}
          </p>

          <p className="text-[#FAF5EE]/95 text-[14px] sm:text-[15.5px] leading-relaxed mt-2.5 max-w-xl mx-auto">
            &ldquo;{RESTAURANT_DESCRIPTION}&rdquo;
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <a
              href={WHATSAPP_ORDER_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 min-h-[46px] px-6 py-2.5 rounded-lg md:rounded-sm bg-gradient-to-b from-[#1AA650] to-[#127D3B] hover:from-[#1FB85A] hover:to-[#158F44] active:scale-[0.985] text-[#FFFFFF] border border-[#7CEEA6]/65 text-sm font-semibold tracking-wide shadow-[inset_0_1px_0_rgba(255,255,255,0.26),0_8px_20px_rgba(6,34,16,0.42)] transition-all duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7CEEA6]"
            >
              <WhatsAppIcon className="w-4 h-4 text-[#FFFFFF] shrink-0" />
              <span>Order Now on WhatsApp</span>
            </a>
          </div>
        </header>

        {/* Responsive Menu Grid (All 8 Supplied Dishes) */}
        <section aria-label="Appetite Restaurant Dishes">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
            {DISH_SLIDES.map((dish, idx) => {
              const dishNumber = String(idx + 1).padStart(2, '0');
              const isFailed = Boolean(failedImages[dish.id]);

              return (
                <article
                  key={dish.id}
                  className="group rounded-xl md:rounded-lg overflow-hidden bg-[#26060F] border border-[#D4AF6A]/22 hover:border-[#D4AF6A]/55 shadow-[0_12px_28px_rgba(12,2,6,0.42)] transition-all duration-200 flex flex-col"
                >
                  {/* 16:9 Dish Image matching natural supplied photography ratio */}
                  <div className="relative aspect-video w-full overflow-hidden bg-[#1D040B]">
                    {isFailed ? (
                      <div
                        aria-hidden="true"
                        className="w-full h-full flex flex-col items-center justify-center gap-2 bg-[radial-gradient(circle_at_50%_42%,#7B152C_0%,#3D0815_65%,#24050D_100%)] p-4 text-center"
                      >
                        <Utensils className="w-7 h-7 text-[#D4AF6A]/85" />
                        <span
                          className="text-lg font-semibold text-[#FAF5EE]"
                          style={{ fontFamily: 'var(--font-display)' }}
                        >
                          {dish.name}
                        </span>
                      </div>
                    ) : (
                      <img
                        src={dish.image}
                        alt={dish.alt}
                        referrerPolicy="no-referrer"
                        loading={idx < 4 ? 'eager' : 'lazy'}
                        decoding="async"
                        onError={() => markFailed(dish.id)}
                        className="w-full h-full object-cover object-center transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                      />
                    )}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#26060F]/70 via-transparent to-transparent"
                    />
                  </div>

                  {/* Clean Dish Presentation Footer */}
                  <div className="px-4 py-3.5 sm:px-5 sm:py-4 flex items-baseline justify-between gap-3 border-t border-[#D4AF6A]/15 bg-[#26060F]">
                    <h2
                      className="text-[1.4rem] sm:text-[1.45rem] font-bold text-[#FFFFFF] leading-tight tracking-[0.01em]"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      {dish.name}
                    </h2>
                    <span className="text-xs font-semibold text-[#ECC778]/85 tabular-nums tracking-[0.14em] shrink-0">
                      {dishNumber}
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Bottom Order & Return Navigation Bar */}
        <div className="mt-10 sm:mt-12 pt-8 border-t border-[#D4AF6A]/22 flex flex-col items-center text-center gap-5">
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 w-full sm:w-auto">
            <a
              href={WHATSAPP_ORDER_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[46px] px-6 py-2.5 rounded-lg md:rounded-sm bg-gradient-to-b from-[#1AA650] to-[#127D3B] hover:from-[#1FB85A] hover:to-[#158F44] active:scale-[0.985] text-[#FFFFFF] border border-[#7CEEA6]/65 text-sm font-semibold tracking-wide shadow-[inset_0_1px_0_rgba(255,255,255,0.26),0_8px_20px_rgba(6,34,16,0.42)] transition-all duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7CEEA6]"
            >
              <WhatsAppIcon className="w-4 h-4 text-[#FFFFFF] shrink-0" />
              <span>Order Now on WhatsApp</span>
            </a>

            <button
              type="button"
              onClick={onBackHome}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[46px] px-6 py-2.5 rounded-lg md:rounded-sm bg-gradient-to-b from-[#D92344] to-[#B01632] hover:from-[#EB2C4E] hover:to-[#C21A38] active:scale-[0.985] text-[#FFFFFF] border border-[#F2D18B]/60 text-sm font-semibold tracking-wide shadow-[inset_0_1px_0_rgba(255,255,255,0.24),0_6px_16px_rgba(18,3,7,0.38)] transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F0CF88]"
            >
              <ArrowLeft className="w-4 h-4 text-[#FFFFFF] shrink-0" aria-hidden="true" />
              <span>Back to Home</span>
            </button>
          </div>

          {/* Restaurant Contact Details */}
          <div className="w-full max-w-[680px] pt-4 border-t border-[#FAF5EE]/15 flex flex-col sm:flex-row items-center justify-center gap-y-2.5 gap-x-6 text-[12.5px] sm:text-[13px] font-medium text-[#FAF5EE]/90">
            <a
              href={MAPS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 hover:text-[#FFF2D8] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F0CF88]"
            >
              <MapPin className="w-4 h-4 text-[#ECC778] shrink-0" aria-hidden="true" />
              <span>{RESTAURANT_ADDRESS}</span>
            </a>

            <div className="inline-flex items-center justify-center gap-1.5 shrink-0">
              <Phone className="w-4 h-4 text-[#ECC778] shrink-0" aria-hidden="true" />
              <a
                href={WHATSAPP_ORDER_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#ECC778] hover:text-[#FFF2D8] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F0CF88]"
              >
                Call/WhatsApp:
              </a>
              <a
                href={PHONE_HREF}
                className="text-[#FFFFFF] hover:text-[#ECC778] tabular-nums whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F0CF88]"
              >
                {WHATSAPP_NUMBER_DISPLAY}
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
