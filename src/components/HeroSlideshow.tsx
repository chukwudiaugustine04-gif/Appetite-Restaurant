import React, { useEffect, useState } from 'react';
import { DISH_SLIDES, DishSlide } from '../data/dishes';

interface HeroSlideshowProps {
  activeIndex: number;
  isPortrait: boolean;
  isUltraWide: boolean;
}

interface SlideTransitionState {
  current: number;
  previous: number | null;
  transitionCount: number;
}

const DESKTOP_VIGNETTE_GRADIENT =
  'radial-gradient(ellipse 76% 74% at 55% 48%, rgba(26,5,10,0) 40%, rgba(50,8,19,0.20) 60%, rgba(34,6,14,0.46) 78%, rgba(16,4,8,0.68) 93%, rgba(11,3,6,0.78) 100%)';

const PORTRAIT_STAGE_VIGNETTE_GRADIENT =
  'radial-gradient(ellipse 80% 76% at 50% 48%, rgba(26,5,10,0) 42%, rgba(50,8,19,0.22) 64%, rgba(30,5,12,0.48) 84%, rgba(14,4,7,0.68) 100%)';

export const HeroSlideshow: React.FC<HeroSlideshowProps> = ({
  activeIndex,
  isPortrait,
  isUltraWide,
}) => {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [readyImages, setReadyImages] = useState<Record<number, boolean>>({ 0: true });
  const [slideState, setSlideState] = useState<SlideTransitionState>({
    current: activeIndex,
    previous: null,
    transitionCount: 0,
  });

  // Preload and decode all eight original high-resolution photographs before transitions begin
  useEffect(() => {
    let cancelled = false;

    DISH_SLIDES.forEach((slide, index) => {
      const img = new Image();
      img.decoding = 'async';
      img.src = slide.image;

      const markReady = () => {
        if (cancelled) return;
        setReadyImages((prev) => (prev[index] ? prev : { ...prev, [index]: true }));
      };

      if (img.complete) {
        if (typeof img.decode === 'function') {
          img.decode().then(markReady, markReady);
        } else {
          markReady();
        }
      } else {
        img.onload = () => {
          if (typeof img.decode === 'function') {
            img.decode().then(markReady, markReady);
          } else {
            markReady();
          }
        };
        img.onerror = markReady;
      }
    });

    return () => {
      cancelled = true;
    };
  }, []);

  // Only start the visual transition once the incoming photograph is loaded and ready
  useEffect(() => {
    if (!readyImages[activeIndex]) return;

    setSlideState((prev) => {
      if (prev.current === activeIndex) return prev;
      return {
        current: activeIndex,
        previous: prev.current,
        transitionCount: prev.transitionCount + 1,
      };
    });
  }, [activeIndex, readyImages]);

  const markFailed = (id: string) => {
    setFailedImages((prev) => (prev[id] ? prev : { ...prev, [id]: true }));
  };

  const renderDishVisual = (
    slide: DishSlide,
    index: number,
    isCurrent: boolean,
    isVisible: boolean
  ) => {
    if (failedImages[slide.id]) {
      return (
        <div
          aria-hidden="true"
          className="w-full h-full bg-[radial-gradient(circle_at_64%_46%,#8B1832_0%,#530D1E_54%,#2E0711_100%)]"
        />
      );
    }

    const zoomClass = isVisible ? 'hero-zoom-active' : '';

    if (isPortrait) {
      // Portrait mobile, foldable & portrait iPad intelligent fitting:
      // Subtle blurred extension of the exact same photograph fills the outer frame,
      // while the sharp foreground image keeps its exact 16:9 ratio (never cropped or zoomed excessively).
      return (
        <div className="relative w-full h-full bg-[#360915] overflow-hidden">
          <img
            src={slide.image}
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            loading="eager"
            decoding="async"
            className="absolute inset-0 w-full h-full object-cover scale-110 blur-2xl opacity-75 brightness-95 saturate-110"
          />
          <div className="relative z-10 w-full pt-[calc(52px+env(safe-area-inset-top))] sm:pt-[64px] px-0 flex justify-center">
            <div className="relative w-[min(100%,calc(38dvh*1.7778))] aspect-video overflow-hidden shadow-[0_14px_36px_rgba(30,4,10,0.45)] border-y border-[#D4AF6A]/30">
              <img
                src={slide.image}
                alt={slide.alt}
                referrerPolicy="no-referrer"
                loading="eager"
                decoding={index === 0 ? 'sync' : 'async'}
                fetchPriority={index === 0 && isCurrent ? 'high' : 'auto'}
                onError={() => markFailed(slide.id)}
                className={`hero-food-image w-full h-full object-cover object-center transform-gpu brightness-[1.06] contrast-[1.045] saturate-[1.07] ${zoomClass}`}
              />
              {/* Non-destructive cinematic burgundy edge vignette over the foreground frame */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{ background: PORTRAIT_STAGE_VIGNETTE_GRADIENT }}
              />
            </div>
          </div>
        </div>
      );
    }

    if (isUltraWide) {
      // Ultra-wide monitor fitting (> 21:9): avoid vertical slicing by pairing crisp centered 16:9 with subtle blurred extension
      return (
        <div className="relative w-full h-full bg-[#360915] overflow-hidden flex items-center justify-center">
          <img
            src={slide.image}
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            loading="eager"
            decoding="async"
            className="absolute inset-0 w-full h-full object-cover scale-110 blur-2xl opacity-75 brightness-95 saturate-110"
          />
          <div className="relative z-10 h-full aspect-video max-w-full overflow-hidden">
            <img
              src={slide.image}
              alt={slide.alt}
              referrerPolicy="no-referrer"
              loading="eager"
              decoding={index === 0 ? 'sync' : 'async'}
              fetchPriority={index === 0 && isCurrent ? 'high' : 'auto'}
              onError={() => markFailed(slide.id)}
              className={`hero-food-image w-full h-full object-cover object-center transform-gpu brightness-[1.06] contrast-[1.045] saturate-[1.07] ${zoomClass}`}
            />
          </div>
        </div>
      );
    }

    // Standard desktop, laptop & landscape tablet fitting: full-bleed 16:9 original food photography
    return (
      <div className="relative w-full h-full bg-[#360915] overflow-hidden">
        <img
          src={slide.image}
          alt={slide.alt}
          referrerPolicy="no-referrer"
          loading="eager"
          decoding={index === 0 ? 'sync' : 'async'}
          fetchPriority={index === 0 && isCurrent ? 'high' : 'auto'}
          onError={() => markFailed(slide.id)}
          className={`hero-food-image w-full h-full object-cover object-center transform-gpu brightness-[1.06] contrast-[1.045] saturate-[1.07] ${zoomClass}`}
        />
      </div>
    );
  };

  const revealVariant = slideState.transitionCount % 4;
  const sweepClass =
    slideState.transitionCount % 2 === 0 ? 'hero-light-sweep-ltr' : 'hero-light-sweep-rtl';

  return (
    <div
      className="absolute inset-0 bg-[#360915] overflow-hidden select-none no-select-ui"
      aria-live="off"
    >
      {DISH_SLIDES.map((slide, index) => {
        const isCurrent = index === slideState.current;
        const isPrevious = index === slideState.previous;
        const isVisible = isCurrent || isPrevious;

        let layerClasses = 'opacity-0 z-0 pointer-events-none';
        if (isCurrent) {
          layerClasses =
            slideState.transitionCount > 0
              ? `z-20 hero-reveal-${revealVariant} will-change-[opacity,transform,clip-path]`
              : 'opacity-100 z-20';
        } else if (isPrevious) {
          layerClasses = 'opacity-100 z-10 pointer-events-none';
        }

        return (
          <div key={slide.id} className={`absolute inset-0 ${layerClasses}`}>
            {renderDishVisual(slide, index, isCurrent, isVisible)}
          </div>
        );
      })}

      {/* Subtle cinematic light sweep during transitions */}
      {slideState.transitionCount > 0 && (
        <div
          key={`sweep-${slideState.transitionCount}`}
          aria-hidden="true"
          className={`pointer-events-none absolute inset-y-0 -inset-x-1/2 z-[22] ${sweepClass}`}
          style={{
            background:
              'linear-gradient(108deg, transparent 36%, rgba(255, 242, 214, 0.05) 46%, rgba(255, 248, 232, 0.11) 50%, rgba(255, 242, 214, 0.04) 54%, transparent 64%)',
          }}
        />
      )}

      {/* Non-destructive outer cinematic burgundy & charcoal vignette + measured readability scrims */}
      {isPortrait ? (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[25]"
            style={{
              background:
                'radial-gradient(ellipse 88% 78% at 50% 42%, rgba(26,5,10,0) 42%, rgba(44,6,15,0.28) 70%, rgba(16,4,8,0.62) 100%)',
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[25]"
            style={{
              background:
                'linear-gradient(180deg, rgba(58,9,20,0.46) 0%, rgba(58,9,20,0.0) 16%, rgba(58,9,20,0.0) 44%, rgba(68,10,24,0.84) 55%, rgba(44,6,15,0.92) 100%)',
            }}
          />
        </>
      ) : (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[25]"
            style={{ background: DESKTOP_VIGNETTE_GRADIENT }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[25]"
            style={{
              background:
                'linear-gradient(90deg, rgba(64,9,22,0.84) 0%, rgba(78,12,27,0.58) 34%, rgba(64,9,22,0.14) 60%, rgba(64,9,22,0.0) 82%)',
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[25]"
            style={{
              background:
                'linear-gradient(180deg, rgba(52,8,18,0.40) 0%, rgba(52,8,18,0.0) 16%, rgba(52,8,18,0.0) 78%, rgba(44,6,15,0.42) 100%)',
            }}
          />
        </>
      )}
    </div>
  );
};
