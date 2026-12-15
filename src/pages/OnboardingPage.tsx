import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ONBOARDING_SLIDES } from '../data/onboardingSlides';
import { ROUTES } from '../routes/routes';
import { BrandMark } from '../components/BrandMark';
import { LiquidWaveCrest } from '../components/LiquidWaveCrest';
import { LiquidBackdropBlobs } from '../components/LiquidBackdropBlobs';
import { LiquidButton } from '../components/LiquidButton';

export const OnboardingPage: React.FC = () => {
  const navigate = useNavigate();
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [surgeCount, setSurgeCount] = useState(0);
  const [dragImpulse, setDragImpulse] = useState(0);
  const [isLeaving, setIsLeaving] = useState(false);

  const pointerStartX = useRef<number | null>(null);
  const pointerDeltaX = useRef(0);

  const slide = ONBOARDING_SLIDES[activeIndex];
  const isLastSlide = activeIndex === ONBOARDING_SLIDES.length - 1;

  // Preload all 3 animated GIFs immediately for seamless transitions
  useEffect(() => {
    ONBOARDING_SLIDES.forEach((item) => {
      const img = new Image();
      img.src = item.gifUrl;
    });
  }, []);

  // Sync mobile status bar theme-color meta tag for native-feeling APK draw-under
  useEffect(() => {
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', slide.canvasBg);
    }
  }, [slide.canvasBg]);

  const goToSlide = useCallback(
    (nextIndex: number) => {
      if (nextIndex < 0 || nextIndex >= ONBOARDING_SLIDES.length || nextIndex === activeIndex) {
        return;
      }
      setDirection(nextIndex > activeIndex ? 1 : -1);
      setActiveIndex(nextIndex);
      setSurgeCount((c) => c + 1);
    },
    [activeIndex]
  );

  const handlePrimaryAction = useCallback(() => {
    if (isLeaving) return;

    if (!isLastSlide) {
      goToSlide(activeIndex + 1);
      return;
    }

    // Final slide: trigger dramatic upward liquid surge before entering the router destination
    setSurgeCount((c) => c + 1);
    setIsLeaving(true);
    window.setTimeout(() => {
      navigate(ROUTES.ENTER);
    }, 360);
  }, [activeIndex, goToSlide, isLastSlide, isLeaving, navigate]);

  // Keyboard navigation support
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') goToSlide(activeIndex + 1);
      if (e.key === 'ArrowLeft') goToSlide(activeIndex - 1);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeIndex, goToSlide]);

  // Touch & pointer swipe physics feeding live slosh impulse into the liquid wave
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    pointerStartX.current = e.clientX;
    pointerDeltaX.current = 0;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointerStartX.current === null) return;
    const dx = e.clientX - pointerStartX.current;
    pointerDeltaX.current = dx;
    setDragImpulse(Math.max(-1, Math.min(1, dx / 120)));
  };

  const handlePointerEnd = () => {
    if (pointerStartX.current === null) return;
    const dx = pointerDeltaX.current;
    pointerStartX.current = null;
    pointerDeltaX.current = 0;
    setDragImpulse(0);

    if (dx < -48 && activeIndex < ONBOARDING_SLIDES.length - 1) {
      goToSlide(activeIndex + 1);
    } else if (dx > 48 && activeIndex > 0) {
      goToSlide(activeIndex - 1);
    }
  };

  return (
    <main
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
      className="relative w-full h-[100dvh] overflow-hidden flex flex-col justify-between select-none touch-pan-y transition-colors duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
      style={{ backgroundColor: slide.canvasBg }}
    >
      {/* Top-to-Upper-Middle Full-Bleed Animated GIF Canvas (draws seamlessly under APK notch) */}
      <div className="relative flex-1 w-full overflow-hidden">
        <AnimatePresence initial={false} custom={direction}>
          <motion.div
            key={slide.id}
            custom={direction}
            initial={{
              opacity: 0,
              scale: 1.1,
              x: direction > 0 ? 36 : -36,
              filter: 'blur(6px)',
            }}
            animate={{
              opacity: 1,
              scale: 1,
              x: 0,
              filter: 'blur(0px)',
            }}
            exit={{
              opacity: 0,
              scale: 0.96,
              x: direction > 0 ? -36 : 36,
              filter: 'blur(6px)',
            }}
            transition={{
              duration: 0.52,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="absolute inset-0 w-full h-[112%] flex items-start justify-center"
          >
            <img
              src={slide.gifUrl}
              alt={slide.headlineLine1}
              referrerPolicy="no-referrer"
              draggable={false}
              className="w-full h-full max-w-[540px] object-cover object-[50%_38%] sm:object-center"
            />
          </motion.div>
        </AnimatePresence>

        {/* Subtle legibility gradient behind header on dark/patterned top frames */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-0 top-0 h-28 transition-opacity duration-300 ${
            slide.headerTheme === 'dark' ? 'opacity-100' : 'opacity-0'
          }`}
          style={{
            background: `linear-gradient(to bottom, ${slide.canvasBg}CC 0%, ${slide.canvasBg}55 55%, transparent 100%)`,
          }}
        />

        {/* Centered Brand Header positioned cleanly below APK draw-under notch space */}
        <header className="relative z-20 pt-safe-notch pb-2 px-6 flex items-center justify-center">
          <BrandMark theme={slide.headerTheme} />
        </header>
      </div>

      {/* Bottom Floating Rounded Liquid Card (1:1 proportions with reference) */}
      <section
        aria-label="Onboarding step"
        className="relative z-30 w-full px-[10px] pb-[var(--safe-bottom)]"
      >
        <motion.div
          animate={{
            backgroundColor: slide.cardBg,
            y: isLeaving ? -18 : 0,
            scale: isLeaving ? 1.03 : 1,
          }}
          transition={{
            backgroundColor: { duration: 0.45, ease: [0.16, 1, 0.3, 1] },
            y: { duration: 0.36, ease: [0.16, 1, 0.3, 1] },
            scale: { duration: 0.36, ease: [0.16, 1, 0.3, 1] },
          }}
          className="relative w-full max-w-[460px] mx-auto rounded-[30px] px-6 pt-8 pb-6 shadow-[0_-10px_40px_rgba(0,0,0,0.14)]"
        >
          {/* Aggressive Gooey Liquid Crest + Droplets along the card's upper rim */}
          <LiquidWaveCrest
            fillColor={slide.cardBg}
            accentColor={slide.cardAccent}
            surgeTrigger={surgeCount}
            dragImpulse={dragImpulse}
          />

          {/* Ambient Liquid Blobs inside the card */}
          <LiquidBackdropBlobs
            accentColor={slide.cardAccent}
            deepColor={slide.cardDeep}
            surgeTrigger={surgeCount}
          />

          {/* Card Content: Headline, Description, Full-Width White CTA Button */}
          <div className="relative z-10 flex flex-col items-center text-center">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={slide.id}
                initial={{ opacity: 0, y: 18, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -14, scale: 0.97 }}
                transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
                className="w-full flex flex-col items-center"
              >
                <h1 className="font-display text-[26px] sm:text-[28px] font-bold leading-[1.18] tracking-[-0.02em] text-white text-balance">
                  <span className="block">{slide.headlineLine1}</span>
                  <span className="block">{slide.headlineLine2}</span>
                </h1>

                <p className="mt-3 text-[13.5px] sm:text-[14px] leading-[1.52] text-white/88 max-w-[300px] text-balance">
                  {slide.description}
                </p>
              </motion.div>
            </AnimatePresence>

            <div className="mt-6 w-full">
              <LiquidButton
                label={slide.ctaLabel}
                accentColor={slide.cardBg}
                onClick={handlePrimaryAction}
              />
            </div>
          </div>
        </motion.div>
      </section>
    </main>
  );
};
