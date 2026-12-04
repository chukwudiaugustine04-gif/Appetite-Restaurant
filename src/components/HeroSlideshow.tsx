import React, { useEffect, useRef, useState } from 'react';
import { DISH_SLIDES, DishSlide } from '../data/dishes';

interface HeroSlideshowProps {
  activeIndex: number;
  isCompactLandscape: boolean;
}

interface SlideTransitionState {
  current: number;
  previous: number | null;
  transitionCount: number;
}

const DESKTOP_VIGNETTE_GRADIENT =
  'radial-gradient(ellipse 76% 74% at 55% 48%, rgba(28,6,12,0) 42%, rgba(52,9,20,0.18) 62%, rgba(34,6,14,0.42) 80%, rgba(18,4,9,0.62) 94%, rgba(12,3,6,0.72) 100%)';

const MOBILE_VIGNETTE_GRADIENT =
  'radial-gradient(ellipse 88% 82% at 50% 42%, rgba(26,5,11,0) 48%, rgba(44,7,17,0.18) 76%, rgba(22,4,9,0.38) 100%)';

export const HeroSlideshow: React.FC<HeroSlideshowProps> = ({
  activeIndex,
  isCompactLandscape,
}) => {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [readyImages, setReadyImages] = useState<Record<number, boolean>>({ 0: true });
  const startedPreloadRef = useRef<Record<number, boolean>>({});
  const [slideState, setSlideState] = useState<SlideTransitionState>({
    current: activeIndex,
    previous: null,
    transitionCount: 0,
  });

  const preloadSlide = (index: number, onDone?: () => void) => {
    if (startedPreloadRef.current[index]) {
      onDone?.();
      return;
    }
    startedPreloadRef.current[index] = true;

    const slide = DISH_SLIDES[index];
    if (!slide) {
      onDone?.();
      return;
    }

    const img = new Image();
    img.decoding = 'async';
    img.src = slide.image;

    let finished = false;
    const markReady = () => {
      if (finished) return;
      finished = true;
      setReadyImages((prev) => (prev[index] ? prev : { ...prev, [index]: true }));
      onDone?.();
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
  };

  // Prioritize Slide 0 first, then gently preload the rest so mobile initial load stays snappy
  useEffect(() => {
    let cancelled = false;
    let backgroundTimer: number | undefined;

    preloadSlide(0, () => {
      if (cancelled) return;
      preloadSlide(1);
      preloadSlide(2);

      let cursor = 3;
      const loadRemaining = () => {
        if (cancelled || cursor >= DISH_SLIDES.length) return;
        const idx = cursor++;
        preloadSlide(idx, () => {
          if (!cancelled) {
            backgroundTimer = window.setTimeout(loadRemaining, 160);
          }
        });
      };

      backgroundTimer = window.setTimeout(loadRemaining, 220);
    });

    return () => {
      cancelled = true;
      if (backgroundTimer !== undefined) {
        window.clearTimeout(backgroundTimer);
      }
    };
  }, []);

  // Ensure the active slide and next two upcoming slides are always preloaded immediately
  useEffect(() => {
    const total = DISH_SLIDES.length;
    preloadSlide(activeIndex);
    preloadSlide((activeIndex + 1) % total);
    preloadSlide((activeIndex + 2) % total);
  }, [activeIndex]);

  // Only start the visual transition once the incoming photograph is loaded and decoded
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
          className="w-full h-full bg-[radial-gradient(circle_at_60%_46%,#8E1A35_0%,#530D1E_54%,#320813_100%)]"
        />
      );
    }

    const zoomClass = isVisible ? 'hero-zoom-active' : '';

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
          className={`hero-food-image w-full h-full object-cover object-center ${zoomClass}`}
        />
      </div>
    );
  };

  const revealVariant = slideState.transitionCount % 4;
  const sweepClass =
    slideState.transitionCount % 2 === 0 ? 'hero-light-sweep-ltr' : 'hero-light-sweep-rtl';
  const nextIndex = (slideState.current + 1) % DISH_SLIDES.length;

  const containerPositionClasses = isCompactLandscape
    ? 'absolute inset-0'
    : 'absolute top-0 inset-x-0 h-[clamp(535px,86dvh,790px)] md:h-full md:max-h-none md:min-h-0 md:inset-0';

  const mobileStageClasses = isCompactLandscape
    ? 'absolute inset-0'
    : 'absolute inset-x-0 top-[24px] h-[78%] md:inset-0 md:h-full mobile-hero-fade-mask overflow-hidden';

  return (
    <div
      className={`${containerPositionClasses} bg-[#360915] overflow-hidden select-none no-select-ui`}
      aria-live="off"
    >
      <div className={mobileStageClasses}>
        {DISH_SLIDES.map((slide, index) => {
          const isCurrent = index === slideState.current;
          const isPrevious = index === slideState.previous;
          const isVisible = isCurrent || isPrevious;
          const shouldMount = isVisible || index === nextIndex || index === 0;

          if (!shouldMount) return null;

          let layerClasses = 'opacity-0 z-0 pointer-events-none';
          if (isCurrent) {
            layerClasses =
              slideState.transitionCount > 0
                ? `z-20 hero-reveal-${revealVariant} will-change-[opacity,transform]`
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
      </div>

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

      {/* Mobile Subtle Readability Gradient & Natural Burgundy Transition */}
      {!isCompactLandscape && (
        <div className="md:hidden pointer-events-none absolute inset-0 z-[25]">
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{ background: MOBILE_VIGNETTE_GRADIENT }}
          />
          <div
            aria-hidden="true"
            className="absolute top-0 inset-x-0 h-16"
            style={{
              background:
                'linear-gradient(180deg, rgba(28,5,12,0.46) 0%, rgba(28,5,12,0.12) 65%, rgba(28,5,12,0) 100%)',
            }}
          />
          <div
            aria-hidden="true"
            className="absolute bottom-0 inset-x-0 h-[46%]"
            style={{
              background:
                'linear-gradient(180deg, rgba(44,7,17,0) 0%, rgba(44,7,17,0.38) 38%, rgba(52,8,19,0.84) 74%, #360915 100%)',
            }}
          />
        </div>
      )}

      {/* Desktop & Compact Landscape Vignette + Left Editorial Scrim */}
      <div
        className={`${
          isCompactLandscape ? 'block' : 'hidden md:block'
        } pointer-events-none absolute inset-0 z-[25]`}
      >
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{ background: DESKTOP_VIGNETTE_GRADIENT }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, rgba(64,9,22,0.82) 0%, rgba(78,12,27,0.55) 34%, rgba(64,9,22,0.12) 60%, rgba(64,9,22,0.0) 82%)',
          }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(48,8,17,0.38) 0%, rgba(48,8,17,0.0) 16%, rgba(48,8,17,0.0) 78%, rgba(40,6,14,0.40) 100%)',
          }}
        />
      </div>
    </div>
  );
};
