import React, { useEffect, useState } from 'react';
import { DISH_SLIDES, DishSlide } from '../data/dishes';

interface HeroSlideshowProps {
  activeIndex: number;
  isPortrait: boolean;
}

interface SlideTransitionState {
  current: number;
  previous: number | null;
  transitionCount: number;
}

const DESKTOP_VIGNETTE_GRADIENT =
  'radial-gradient(ellipse 76% 74% at 55% 48%, rgba(26,5,10,0) 40%, rgba(50,8,19,0.20) 60%, rgba(34,6,14,0.46) 78%, rgba(16,4,8,0.68) 93%, rgba(11,3,6,0.78) 100%)';

const PORTRAIT_VIGNETTE_GRADIENT =
  'radial-gradient(ellipse 84% 74% at 50% 42%, rgba(26,5,10,0) 36%, rgba(50,8,19,0.20) 58%, rgba(34,6,14,0.46) 78%, rgba(16,4,8,0.70) 100%)';

export const HeroSlideshow: React.FC<HeroSlideshowProps> = ({
  activeIndex,
  isPortrait,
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

    // Unified full-screen hero food presentation across mobile, tablet, laptop, and desktop.
    // On portrait screens, object-[50%_42%] frames the central plated dish cleanly above the bottom-left messaging.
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
          className={`hero-food-image w-full h-full object-cover ${
            isPortrait ? 'object-[50%_42%]' : 'object-center'
          } brightness-[1.05] contrast-[1.03] saturate-[1.05] ${zoomClass}`}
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

      {/* Non-destructive outer cinematic burgundy & charcoal vignette + unified readability scrims */}
      {isPortrait ? (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[25]"
            style={{ background: PORTRAIT_VIGNETTE_GRADIENT }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[25]"
            style={{
              background:
                'linear-gradient(180deg, rgba(52,8,18,0.48) 0%, rgba(52,8,18,0.0) 16%, rgba(52,8,18,0.0) 48%, rgba(62,9,21,0.52) 68%, rgba(44,6,15,0.82) 100%)',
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
