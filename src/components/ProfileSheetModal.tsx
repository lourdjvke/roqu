import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronLeft, ChevronRight, Send, X } from 'lucide-react';
import { UserProfile } from '../data/communityData';
import { useTheme } from '../context/ThemeContext';
import { triggerGatherRipple } from '../utils/gatherRipple';
import { triggerHaptic } from '../utils/machBridge';
import { VerifiedBadge } from './VerifiedBadge';
import { ProfileStatRow } from './ProfileStatRow';

interface ProfileSheetModalProps {
  profile: UserProfile | null;
  isOpen: boolean;
  isBumped: boolean;
  isFireworked?: boolean;
  isRequested?: boolean;
  initialExpanded?: boolean;
  onToggleBump: (id: string) => void;
  onSendFireworks?: (
    profile: UserProfile,
    origin: { x: number; y: number }
  ) => void;
  onSendRequest?: (profile: UserProfile, message: string) => void;
  onClose: () => void;
  onBlurBackground?: (blurAmount: number, scaleAmount: number) => void;
}

class SpringValue {
  x: number;
  t: number;
  v = 0;
  k: number;
  c: number;
  drag = false;

  constructor(initial: number, stiffness: number, damping: number) {
    this.x = initial;
    this.t = initial;
    this.k = stiffness;
    this.c = damping;
  }

  step(dt: number) {
    if (this.drag) return;
    const a = this.k * (this.t - this.x) - this.c * this.v;
    this.v += a * dt;
    this.x += this.v * dt;
  }

  get settled() {
    return (
      !this.drag &&
      Math.abs(this.v) < 0.002 &&
      Math.abs(this.x - this.t) < 0.0008
    );
  }
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (v: number, min: number, max: number) =>
  Math.max(min, Math.min(max, v));

const QUICK_OPENERS = [
  'Loved your energy 👀',
  'Down for ramen tonight?',
  'Your third photo is a vibe',
];

export const ProfileSheetModal: React.FC<ProfileSheetModalProps> = ({
  profile,
  isOpen,
  isBumped,
  isFireworked = false,
  isRequested = false,
  initialExpanded = false,
  onToggleBump,
  onSendFireworks,
  onSendRequest,
  onClose,
  onBlurBackground,
}) => {
  const { isDark } = useTheme();
  const [renderedProfile, setRenderedProfile] = useState<UserProfile | null>(
    profile
  );
  const [quoteIdx, setQuoteIdx] = useState(0);
  const [photoIdx, setPhotoIdx] = useState(0);
  const [photoDir, setPhotoDir] = useState(1);
  const [isComposerOpen, setIsComposerOpen] = useState(false);
  const [requestDraft, setRequestDraft] = useState('');

  const activeProfile = profile ?? renderedProfile;
  const activePhotos = activeProfile?.photos?.length
    ? activeProfile.photos
    : activeProfile?.avatar
    ? [activeProfile.avatar]
    : [];
  const activeQuotes = activeProfile?.quotes || [];
  const safeQuoteIdx = Math.min(quoteIdx, Math.max(0, activeQuotes.length - 1));
  const safePhotoIdx = Math.min(photoIdx, Math.max(0, activePhotos.length - 1));

  const rootRef = useRef<HTMLDivElement>(null);
  const frostRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const faceRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLDivElement>(null);
  const heroFadeRef = useRef<HTMLDivElement>(null);
  const indicatorsRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const handleRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const avatarWrapRef = useRef<HTMLDivElement>(null);
  const headerSpacerRef = useRef<HTMLDivElement>(null);
  const ctaRef = useRef<HTMLButtonElement>(null);
  const labelOneRef = useRef<HTMLSpanElement>(null);
  const labelTwoRef = useRef<HTMLSpanElement>(null);
  const wavePathRef = useRef<SVGPathElement>(null);
  const exItemsRef = useRef<HTMLElement[]>([]);

  const springPRef = useRef(new SpringValue(initialExpanded ? 1 : 0, 170, 9));
  const springSRef = useRef(new SpringValue(isOpen ? 1 : 0, 240, 17));
  const isOpenRef = useRef(isOpen);
  const isDarkRef = useRef(isDark);
  const onCloseRef = useRef(onClose);
  const onBlurRef = useRef(onBlurBackground);
  const wakeLoopRef = useRef<() => void>(() => {});

  // Tinder-like horizontal photo swipe tracking
  const photoTouchRef = useRef<{ x: number; y: number; locked?: 'h' | 'v' } | null>(
    null
  );

  isOpenRef.current = isOpen;
  isDarkRef.current = isDark;
  onCloseRef.current = onClose;
  onBlurRef.current = onBlurBackground;

  useEffect(() => {
    if (profile) {
      setRenderedProfile(profile);
      setQuoteIdx(0);
      setPhotoIdx(0);
      setPhotoDir(1);
      setIsComposerOpen(false);
      setRequestDraft('');
    }
  }, [profile]);

  // Cache .ex-i elements when profile mounts/changes instead of querying per frame
  useEffect(() => {
    const scroll = scrollRef.current;
    if (!scroll) return;
    exItemsRef.current = Array.from(scroll.querySelectorAll<HTMLElement>('.ex-i'));
  }, [activeProfile?.id]);

  // Sync open/close state with springs and wake loop
  useEffect(() => {
    const P = springPRef.current;
    const S = springSRef.current;

    if (isOpen && profile) {
      S.t = 1;
      if (initialExpanded) {
        P.t = 1;
        P.x = 1;
        S.x = 1;
      } else if (S.x < 0.05) {
        P.x = 0;
        P.t = 0;
        P.v = 0;
        S.v += 1.2;
      }
      if (scrollRef.current) {
        scrollRef.current.scrollTop = 0;
      }
    } else if (!isOpen) {
      S.t = 0;
      P.t = 0;
    }
    wakeLoopRef.current();
  }, [isOpen, profile, initialExpanded]);

  // Wake frame once whenever theme flips while open
  useEffect(() => {
    wakeLoopRef.current();
  }, [isDark]);

  // Escape dismissal
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        const P = springPRef.current;
        if (P.t > 0.5 && !initialExpanded) {
          P.t = 0;
          wakeLoopRef.current();
        } else {
          onCloseRef.current();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, initialExpanded]);

  // Optimized Spring Render Loop (sleeps automatically when settled!)
  useEffect(() => {
    let rafId = 0;
    let running = false;
    let last = performance.now();
    const H0 = 468;

    const getSafeTop = () => {
      const val = getComputedStyle(document.documentElement)
        .getPropertyValue('--safe-top')
        .trim();
      const parsed = parseFloat(val);
      return Number.isFinite(parsed) && parsed > 0 ? parsed : 44;
    };

    const renderFrame = (now: number) => {
      const dt = Math.min(0.032, (now - last) / 1000);
      last = now;

      const P = springPRef.current;
      const S = springSRef.current;
      P.step(dt);
      S.step(dt);

      const root = rootRef.current;
      const sheet = sheetRef.current;
      const face = faceRef.current;
      const hero = heroRef.current;
      const heroFade = heroFadeRef.current;
      const indicators = indicatorsRef.current;
      const scroll = scrollRef.current;
      const frost = frostRef.current;
      const handle = handleRef.current;
      const closeBtn = closeBtnRef.current;
      const avatarWrap = avatarWrapRef.current;
      const headerSpacer = headerSpacerRef.current;
      const cta = ctaRef.current;
      const l1 = labelOneRef.current;
      const l2 = labelTwoRef.current;
      const wp = wavePathRef.current;

      if (root && sheet && face && scroll) {
        const vh = root.clientHeight || window.innerHeight;
        const p = P.x;
        const clampedP = clamp(p, 0, 1);
        const s = S.x;
        const clampedS = clamp(s, 0, 1.08);
        const visible = clampedS > 0.008 || isOpenRef.current;

        root.style.pointerEvents = visible ? 'auto' : 'none';
        root.style.visibility = visible ? 'visible' : 'hidden';

        const m = Math.max(0, lerp(10, 0, p));
        const R = Math.max(0, lerp(46, 0, clamp(p, 0, 1.05)));
        const H = Math.max(H0 * 0.7, lerp(H0, vh - m, p));

        sheet.style.left = `${m}px`;
        sheet.style.right = `${m}px`;
        sheet.style.bottom = `${m}px`;
        sheet.style.height = `${H}px`;

        const v = P.v;
        const sq = clamp(v * 0.028, -0.07, 0.09);
        sheet.style.transform = `translateY(${(1 - s) * (H + 60)}px) scale(${1 - sq * 0.45}, ${1 + sq})`;

        const Rv = R * (1 + clamp(v * 0.1, -0.25, 0.5));
        face.style.borderRadius = `${R}px ${R}px ${R}px ${R}px / ${Rv}px ${Rv}px ${R}px ${R}px`;

        if (wp) {
          const crest = clamp(-v * 6.5, -18, 22) * (1 - clamp(p * 1.4, 0, 1));
          const w = sheet.clientWidth || 380;
          if (Math.abs(crest) > 0.6) {
            const baseY = 42;
            const ctrlY = baseY - crest;
            wp.setAttribute(
              'd',
              `M${R},${baseY} Q${w * 0.5},${ctrlY} ${w - R},${baseY} L${w - R},${baseY + 2} L${R},${baseY + 2} Z`
            );
          } else {
            wp.setAttribute('d', '');
          }
        }

        const safeTop = getSafeTop();

        // Top hero image expands seamlessly into Tinder-style portrait hero when open
        if (hero) {
          hero.style.height = `${lerp(248, 390, clampedP)}px`;
        }
        if (heroFade) {
          const surface = isDarkRef.current ? '#111216' : '#f3f4f7';
          heroFade.style.background = `linear-gradient(180deg, rgba(0,0,0,${lerp(0.18, 0.28, clampedP)}) 0%, rgba(0,0,0,0.02) 38%, ${surface} 98%)`;
        }
        if (indicators) {
          indicators.style.opacity = String(clamp((p - 0.15) / 0.5, 0.25, 1));
          indicators.style.top = `${lerp(76, safeTop + 68, clampedP)}px`;
        }

        // In docked mode show floating avatar; when open the hero photo IS the top background!
        if (avatarWrap) {
          const avOpacity = 1 - clamp(p * 1.8, 0, 1);
          avatarWrap.style.opacity = String(avOpacity);
          avatarWrap.style.transform = `scale(${lerp(1, 0.72, clampedP)})`;
          avatarWrap.style.marginTop = `${lerp(26, safeTop + 6, clampedP)}px`;
        }
        if (headerSpacer) {
          headerSpacer.style.height = `${lerp(14, safeTop + 146, clampedP)}px`;
        }

        if (closeBtn) {
          closeBtn.style.top = `${lerp(18, Math.max(18, safeTop + 4), clampedP)}px`;
        }

        if (handle) {
          handle.style.opacity = String(1 - clamp(p * 2, 0, 1));
        }

        const bt = clamp((p - 0.55) / 0.35, 0, 1);
        if (cta) {
          const restBg = isDarkRef.current ? '#23252f' : '#eceef2';
          cta.style.background = `color-mix(in srgb, #f6f600 ${bt * 100}%, ${restBg})`;
        }
        if (l1) {
          l1.style.opacity = String(1 - bt);
          l1.style.transform = `translateY(${-bt * 12}px)`;
          l1.style.pointerEvents = bt > 0.5 ? 'none' : 'auto';
        }
        if (l2) {
          l2.style.opacity = String(bt);
          l2.style.transform = `translateY(${(1 - bt) * 12}px)`;
          l2.style.pointerEvents = bt > 0.5 ? 'auto' : 'none';
        }

        exItemsRef.current.forEach((el, idx) => {
          const q = clamp((p - 0.28 - idx * 0.11) / 0.38, 0, 1);
          el.style.opacity = String(q);
          el.style.transform = `translateY(${(1 - q) * 42}px)`;
        });

        scroll.style.overflowY = p > 0.94 ? 'auto' : 'hidden';

        if (frost) {
          frost.style.opacity = String(clamp(s, 0, 1));
        }

        onBlurRef.current?.(
          s > 0.01 ? clamp(s, 0, 1.05) * 12 : 0,
          s > 0.01 ? 1 + 0.035 * clamp(s, 0, 1.05) : 1
        );
      }

      if (!P.settled || !S.settled) {
        rafId = requestAnimationFrame(renderFrame);
      } else {
        running = false;
      }
    };

    const wake = () => {
      if (running) return;
      running = true;
      last = performance.now();
      rafId = requestAnimationFrame(renderFrame);
    };

    wakeLoopRef.current = wake;
    wake();

    return () => {
      running = false;
      cancelAnimationFrame(rafId);
    };
  }, []);

  const stepPhoto = useCallback(
    (delta: number) => {
      if (activePhotos.length <= 1) return;
      triggerHaptic('light');
      setPhotoDir(delta >= 0 ? 1 : -1);
      setPhotoIdx(
        (prev) => (prev + delta + activePhotos.length) % activePhotos.length
      );
    },
    [activePhotos.length]
  );

  const selectPhoto = useCallback(
    (nextIdx: number) => {
      if (nextIdx === safePhotoIdx) return;
      triggerHaptic('light');
      setPhotoDir(nextIdx > safePhotoIdx ? 1 : -1);
      setPhotoIdx(nextIdx);
    },
    [safePhotoIdx]
  );

  const hasProfile = Boolean(activeProfile);

  // Combined Touch & Pointer Sheet Drag + Tinder Photo Swipe
  useEffect(() => {
    const sheet = sheetRef.current;
    const scroll = scrollRef.current;
    const root = rootRef.current;
    if (!hasProfile || !sheet || !scroll || !root) return;

    const H0 = 468;
    let d: {
      y: number;
      p: number;
      s: number;
      vy: number;
      ly: number;
      lt: number;
    } | null = null;

    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target?.closest('button') ||
        target?.closest('input') ||
        target?.closest('textarea') ||
        target?.closest('[data-quote-carousel]')
      ) {
        return;
      }

      if (target?.closest('[data-photo-hero]')) {
        photoTouchRef.current = { x: e.clientX, y: e.clientY };
      } else {
        photoTouchRef.current = null;
      }

      const P = springPRef.current;
      const S = springSRef.current;
      if (P.x > 0.9 && scroll.scrollTop > 0 && !target?.closest('[data-photo-hero]')) {
        return;
      }

      d = {
        y: e.clientY,
        p: P.x,
        s: S.x,
        vy: 0,
        ly: e.clientY,
        lt: e.timeStamp,
      };
      try {
        sheet.setPointerCapture(e.pointerId);
      } catch {
        // Ignore capture failure on synthetic pointers
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (photoTouchRef.current) {
        const dx = e.clientX - photoTouchRef.current.x;
        const dy = e.clientY - photoTouchRef.current.y;
        if (!photoTouchRef.current.locked && (Math.abs(dx) > 12 || Math.abs(dy) > 12)) {
          photoTouchRef.current.locked =
            Math.abs(dx) > Math.abs(dy) ? 'h' : 'v';
        }
        if (photoTouchRef.current.locked === 'h') {
          return; // Let horizontal Tinder photo swipe handle this gesture
        }
      }

      if (!d) return;
      const vh = root.clientHeight || window.innerHeight;
      const rng = Math.max(200, vh - H0);
      const dy = e.clientY - d.y;
      const dt = Math.max(1, e.timeStamp - d.lt);
      d.vy = ((e.clientY - d.ly) / dt) * 1000;
      d.ly = e.clientY;
      d.lt = e.timeStamp;

      const P = springPRef.current;
      const S = springSRef.current;

      if (d.p < 0.5 && dy > 0 && P.x <= 0.02) {
        S.drag = true;
        S.x = clamp(1 - dy / (H0 * 1.1), 0, 1);
        P.drag = true;
        P.x = 0;
      } else {
        P.drag = true;
        S.drag = false;
        S.x = 1;
        P.x = clamp(d.p - dy / rng, -0.08, 1.1);
      }
      wakeLoopRef.current();
    };

    const onPointerUp = (e: PointerEvent) => {
      if (photoTouchRef.current?.locked === 'h') {
        const dx = e.clientX - photoTouchRef.current.x;
        if (dx < -32) stepPhoto(1);
        else if (dx > 32) stepPhoto(-1);
        photoTouchRef.current = null;
        d = null;
        return;
      }
      photoTouchRef.current = null;

      if (!d) return;
      const vh = root.clientHeight || window.innerHeight;
      const rng = Math.max(200, vh - H0);
      const P = springPRef.current;
      const S = springSRef.current;

      if (S.drag) {
        S.drag = false;
        const shouldClose = S.x < 0.7 || d.vy > 900;
        S.t = shouldClose ? 0 : 1;
        S.v = -d.vy / (H0 * 1.1);
        if (shouldClose) {
          onCloseRef.current();
        }
      }
      P.drag = false;
      if (S.t !== 0) {
        const up = d.vy < -350;
        const dn = d.vy > 350;
        P.t = up ? 1 : dn ? 0 : P.x > 0.4 ? 1 : 0;
        P.v = -d.vy / rng;
      }
      d = null;
      wakeLoopRef.current();
    };

    sheet.addEventListener('pointerdown', onPointerDown);
    sheet.addEventListener('pointermove', onPointerMove);
    sheet.addEventListener('pointerup', onPointerUp);
    sheet.addEventListener('pointercancel', onPointerUp);
    return () => {
      sheet.removeEventListener('pointerdown', onPointerDown);
      sheet.removeEventListener('pointermove', onPointerMove);
      sheet.removeEventListener('pointerup', onPointerUp);
      sheet.removeEventListener('pointercancel', onPointerUp);
    };
  }, [hasProfile, stepPhoto]);

  if (!activeProfile) return null;

  const handleCloseClick = () => {
    const P = springPRef.current;
    if (P.t > 0.5 && !initialExpanded) {
      P.t = 0;
      wakeLoopRef.current();
    } else {
      onClose();
    }
  };

  const handleBumpAction = (
    e: React.MouseEvent<HTMLButtonElement>,
    originEl?: HTMLElement | null
  ) => {
    const rect = (originEl || e.currentTarget).getBoundingClientRect();
    const x = e.clientX || rect.left + rect.width / 2;
    const y = e.clientY || rect.top + rect.height / 2;
    triggerHaptic('medium');
    triggerGatherRipple({ x, y }, { keep: originEl || e.currentTarget, span: 440 });
    onToggleBump(activeProfile.id);
  };

  const handleCtaClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    const P = springPRef.current;
    if (P.t < 0.5) {
      P.t = 1;
      P.v += 2.2;
      wakeLoopRef.current();
    } else {
      ctaRef.current?.animate(
        [
          { transform: 'scale(1)' },
          { transform: 'scale(0.93)' },
          { transform: 'scale(1.04)' },
          { transform: 'scale(1)' },
        ],
        { duration: 380, easing: 'cubic-bezier(0.3, 1.6, 0.5, 1)' }
      );
      handleBumpAction(e, ctaRef.current);
    }
  };

  const handleSubmitRequest = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = requestDraft.trim() || QUICK_OPENERS[0];
    triggerHaptic('medium');
    if (ctaRef.current) {
      const r = ctaRef.current.getBoundingClientRect();
      triggerGatherRipple(
        { x: r.left + r.width / 2, y: r.top + r.height / 2 },
        { keep: ctaRef.current, span: 360 }
      );
    }
    onSendRequest?.(activeProfile, trimmed);
    setRequestDraft('');
    setIsComposerOpen(false);
  };

  return (
    <div
      ref={rootRef}
      role="dialog"
      aria-modal="true"
      aria-label={`${activeProfile.name} profile`}
      className="fixed inset-0 z-50 overflow-hidden font-tight text-[#14151a] dark:text-[#f5f6fa]"
      style={{ pointerEvents: 'none', visibility: 'hidden' }}
    >
      {/* Frosted Scrim Behind Sheet */}
      <div
        ref={frostRef}
        onClick={handleCloseClick}
        className="absolute inset-0 bg-[#fffc] dark:bg-black/75 backdrop-blur-[10px]"
        style={{ opacity: 0 }}
      />

      {/* Morphing Bottom Sheet -> Full Profile Container */}
      <div
        ref={sheetRef}
        className="absolute will-change-[transform,height] origin-bottom touch-none max-w-[460px] mx-auto"
        style={{ left: 10, right: 10, bottom: 10, height: 468 }}
      >
        {/* Dynamic Liquid Wave Crest SVG */}
        <svg
          aria-hidden="true"
          preserveAspectRatio="none"
          className="pointer-events-none absolute left-0 -top-[40px] w-full h-[42px] overflow-visible"
        >
          <defs>
            <linearGradient id="spark-wave-grad" x1="0" x2="1">
              <stop offset="0" stopColor="#8aa6d1" />
              <stop offset="1" stopColor="#9db3da" />
            </linearGradient>
          </defs>
          <path ref={wavePathRef} fill="url(#spark-wave-grad)" />
        </svg>

        <div
          ref={faceRef}
          className="relative w-full h-full bg-[#f3f4f7] dark:bg-[#111216] overflow-hidden transition-colors duration-300"
          style={{
            borderRadius: 46,
            boxShadow: isDark
              ? '0 30px 70px -12px rgba(0,0,0,0.85), inset 0 0 0 1px rgba(255,255,255,0.12)'
              : '0 30px 60px -12px #0000002e, 0 8px 24px #0000001a, inset 0 0 0 1px #ffffffb0',
          }}
        >
          {/* Swipeable Full-Bleed Top Hero Image Backdrop (Default Background on Open!) */}
          <div
            ref={heroRef}
            data-photo-hero
            className="absolute left-0 right-0 top-0 overflow-hidden select-none z-0"
            style={{ height: 248 }}
          >
            <AnimatePresence initial={false} custom={photoDir}>
              <motion.img
                key={`${activeProfile.id}-photo-${safePhotoIdx}`}
                src={activePhotos[safePhotoIdx]}
                alt={`${activeProfile.name} photo ${safePhotoIdx + 1}`}
                custom={photoDir}
                initial={{
                  opacity: 0,
                  y: photoDir > 0 ? 28 : -28,
                  scale: 1.05,
                }}
                animate={{
                  opacity: 1,
                  y: 0,
                  scale: 1,
                }}
                exit={{
                  opacity: 0,
                  y: photoDir > 0 ? -24 : 24,
                  scale: 0.98,
                }}
                transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
                className="absolute inset-0 w-full h-full object-cover object-top"
              />
            </AnimatePresence>

            {/* Tap left / right edges on photo hero for instant Tinder photo flip */}
            {activePhotos.length > 1 && (
              <div className="absolute inset-0 z-10 flex">
                <button
                  type="button"
                  aria-label="Previous photo"
                  onClick={() => stepPhoto(-1)}
                  className="w-1/3 h-full bg-transparent border-0 cursor-pointer"
                />
                <div className="w-1/3 h-full pointer-events-none" />
                <button
                  type="button"
                  aria-label="Next photo"
                  onClick={() => stepPhoto(1)}
                  className="w-1/3 h-full bg-transparent border-0 cursor-pointer"
                />
              </div>
            )}

            {/* Seamless top-to-sheet atmospheric fade */}
            <div
              ref={heroFadeRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-10"
            />
          </div>

          {/* Right-Side Ultra-Thin Vertical Tinder Photo Indicators */}
          {activePhotos.length > 1 && (
            <div
              ref={indicatorsRef}
              className="absolute right-[14px] z-30 flex flex-col items-center gap-[5px] py-1.5 px-1 rounded-full bg-black/20 backdrop-blur-md"
              style={{ top: 76 }}
            >
              {activePhotos.map((_, idx) => {
                const isActive = idx === safePhotoIdx;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => selectPhoto(idx)}
                    aria-label={`View photo ${idx + 1} of ${activePhotos.length}`}
                    className={`w-[2.5px] rounded-full transition-all duration-300 cursor-pointer ${
                      isActive
                        ? 'h-[22px] bg-[#f6f600] shadow-[0_0_8px_rgba(246,246,0,0.85)]'
                        : 'h-[11px] bg-white/45 hover:bg-white/75'
                    }`}
                  />
                );
              })}
            </div>
          )}

          {/* Top Drag Handle */}
          <div
            ref={handleRef}
            className="pointer-events-none absolute top-[10px] left-1/2 -ml-[21px] z-20 w-[42px] h-[4px] rounded-[9px] bg-[#fffffff0] shadow-[0_0_0_0.5px_#0001]"
          />

          {/* Close Circle Button */}
          <button
            ref={closeBtnRef}
            type="button"
            onClick={handleCloseClick}
            aria-label="Close"
            className="absolute right-[18px] z-30 w-9 h-9 rounded-full bg-white/90 dark:bg-[#1e2028]/90 backdrop-blur-md grid place-items-center border border-black/5 dark:border-white/15 shadow-[0_2px_10px_rgba(0,0,0,0.16)] text-[#2a2c35] dark:text-white cursor-pointer active:scale-90 transition-transform"
            style={{ top: 18 }}
          >
            <X className="w-4 h-4 stroke-[2]" />
          </button>

          {/* Scrollable Profile Content */}
          <div
            ref={scrollRef}
            className="relative z-10 w-full h-full overflow-hidden no-scrollbar px-[18px] pb-[140px] text-center pointer-events-auto"
          >
            {/* Docked Floating Avatar (fades into full-bleed photo hero when open) */}
            <div
              ref={avatarWrapRef}
              className="w-[78px] h-[78px] rounded-full mx-auto overflow-hidden origin-top shadow-[0_6px_22px_rgba(0,0,0,0.22)] ring-2 ring-white/85 dark:ring-white/30"
              style={{ marginTop: 26 }}
            >
              <img
                src={activeProfile.avatar}
                alt={activeProfile.name}
                className="w-full h-full object-cover"
              />
            </div>

            {/* Spacer expanding smoothly so content sits cleanly over the photo fade */}
            <div ref={headerSpacerRef} style={{ height: 14 }} />

            {/* Name + Verified Hexagon + Photo counter chip */}
            <div className="text-[22px] font-bold tracking-[-0.02em] text-[#14151a] dark:text-white flex gap-[6px] justify-center items-center">
              <span>{activeProfile.name}</span>
              {activeProfile.verified && <VerifiedBadge />}
            </div>

            {/* Handle + Distance */}
            <div className="mt-[3px] text-[14px] text-[#7a7d89] dark:text-[#989ca9] font-normal flex items-center justify-center gap-2">
              <span>{activeProfile.handle}</span>
              <span>·</span>
              <span>{activeProfile.distanceKm}</span>
            </div>

            {/* Bio */}
            <div className="mt-[10px] mx-auto max-w-[300px] text-[15px] leading-[1.32] text-[#2a2c35] dark:text-[#d5d7e0] font-normal">
              {activeProfile.bio}
            </div>

            {/* 3 Interactive CTAs ONLY: Request (Message), Bump (Gather Ripple), Fireworks (Front & Center) */}
            <ProfileStatRow
              isBumped={isBumped}
              isFireworked={isFireworked}
              isRequested={isRequested}
              onBump={(e) => handleBumpAction(e)}
              onFireworks={(e) => {
                const r = e.currentTarget.getBoundingClientRect();
                const origin = {
                  x: e.clientX || r.left + r.width / 2,
                  y: e.clientY || r.top + r.height / 2,
                };
                triggerHaptic('heavy');
                onSendFireworks?.(activeProfile, origin);
              }}
              onRequest={() => {
                triggerHaptic('light');
                if (springPRef.current.t < 0.5) {
                  springPRef.current.t = 1;
                  springPRef.current.v += 2;
                  wakeLoopRef.current();
                }
                setIsComposerOpen((o) => !o);
              }}
            />

            {/* Inline Message Request Drawer */}
            <AnimatePresence>
              {isComposerOpen && (
                <motion.form
                  onSubmit={handleSubmitRequest}
                  initial={{ opacity: 0, height: 0, marginTop: 0 }}
                  animate={{ opacity: 1, height: 'auto', marginTop: 14 }}
                  exit={{ opacity: 0, height: 0, marginTop: 0 }}
                  className="overflow-hidden text-left"
                >
                  <div className="rounded-[22px] p-3.5 bg-white dark:bg-[#1b1d24] border border-black/[0.06] dark:border-white/[0.1] shadow-sm">
                    <div className="flex flex-wrap gap-1.5 mb-2.5">
                      {QUICK_OPENERS.map((q) => (
                        <button
                          key={q}
                          type="button"
                          onClick={() => setRequestDraft(q)}
                          className="px-2.5 py-1 rounded-full text-[11.5px] font-medium bg-[#f3f4f7] dark:bg-white/[0.08] text-[#2a2c35] dark:text-neutral-200 cursor-pointer"
                        >
                          {q}
                        </button>
                      ))}
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={requestDraft}
                        onChange={(e) => setRequestDraft(e.target.value)}
                        placeholder={`Send a message request to ${activeProfile.name}...`}
                        className="flex-1 h-10 px-3.5 rounded-full bg-[#f3f4f7] dark:bg-white/[0.06] text-[13.5px] text-[#14151a] dark:text-white placeholder:text-[#8d8f9a] outline-none"
                      />
                      <button
                        type="submit"
                        aria-label="Send message request"
                        className="w-10 h-10 rounded-full bg-[#f5589e] text-white grid place-items-center shrink-0 cursor-pointer active:scale-90 transition-transform"
                      >
                        <Send className="w-4 h-4 -ml-0.5" />
                      </button>
                    </div>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>

            {/* Mutuals Nearby Row */}
            <div className="flex items-center justify-center gap-[8px] mt-[18px] text-[14.5px] text-[#868894] dark:text-[#989ca9] font-light">
              <div className="flex">
                {activeProfile.mutualAvatars.map((src, i) => (
                  <img
                    key={`ml-${i}`}
                    src={src}
                    alt=""
                    className={`w-[26px] h-[26px] rounded-full object-cover border-2 border-[#f3f4f7] dark:border-[#111216] ${
                      i === 0 ? 'ml-0' : '-ml-[9px]'
                    }`}
                  />
                ))}
              </div>
              <span className="whitespace-nowrap">
                {activeProfile.commonCount} mutuals nearby
              </span>
              <div className="flex">
                {[...activeProfile.mutualAvatars].reverse().map((src, i) => (
                  <img
                    key={`mr-${i}`}
                    src={src}
                    alt=""
                    className={`w-[26px] h-[26px] rounded-full object-cover border-2 border-[#f3f4f7] dark:border-[#111216] ${
                      i === 0 ? 'ml-0' : '-ml-[9px]'
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Expanded Sections */}
            <div className="mt-[30px] text-left">
              {/* Retained Inset Quote Carousel ("I am calm, but...") */}
              {activeQuotes.length > 0 && (
                <div className="ex-i mb-[24px]" data-quote-carousel>
                  <div className="flex items-center justify-between mb-[10px]">
                    <h3 className="text-[12px] tracking-[0.08em] uppercase text-[#8d8f9a] font-semibold">
                      In their words
                    </h3>
                    {activeQuotes.length > 1 && (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            setQuoteIdx((idx) =>
                              idx === 0 ? activeQuotes.length - 1 : idx - 1
                            )
                          }
                          aria-label="Previous quote"
                          className="w-7 h-7 rounded-full flex items-center justify-center bg-white dark:bg-[#1d1f27] shadow-[0_2px_0_#ececf0] dark:shadow-none text-[#14151a] dark:text-white cursor-pointer active:scale-90 transition-transform"
                        >
                          <ChevronLeft className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setQuoteIdx((idx) => (idx + 1) % activeQuotes.length)
                          }
                          aria-label="Next quote"
                          className="w-7 h-7 rounded-full flex items-center justify-center bg-white dark:bg-[#1d1f27] shadow-[0_2px_0_#ececf0] dark:shadow-none text-[#14151a] dark:text-white cursor-pointer active:scale-90 transition-transform"
                        >
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Cleanly Inset Rounded Card */}
                  <div className="relative overflow-hidden rounded-[22px] bg-white dark:bg-[#191b22] border border-black/[0.04] dark:border-white/[0.08] shadow-[0_2px_0_#ececf0] dark:shadow-none">
                    <div
                      className="flex transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                      style={{ transform: `translateX(-${safeQuoteIdx * 100}%)` }}
                    >
                      {activeQuotes.map((q) => (
                        <div
                          key={q.id}
                          className="w-full shrink-0 p-[16px] flex flex-col justify-between min-h-[124px]"
                        >
                          <div className="flex items-center gap-2">
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#f3f4f7] dark:bg-white/[0.08] text-[12px] font-semibold text-[#14151a] dark:text-white">
                              <span
                                className="w-1.5 h-1.5 rounded-full"
                                style={{ backgroundColor: q.accent }}
                              />
                              {q.prompt}
                            </span>
                          </div>
                          <p className="mt-3 font-instrument text-[23px] leading-[1.2] text-[#14151a] dark:text-white tracking-[-0.01em]">
                            “{q.quote}”
                          </p>
                        </div>
                      ))}
                    </div>
                    {activeQuotes.length > 1 && (
                      <div className="px-[16px] pb-[14px] flex items-center gap-1.5">
                        {activeQuotes.map((q, i) => (
                          <button
                            key={q.id}
                            type="button"
                            onClick={() => setQuoteIdx(i)}
                            aria-label={`Quote ${i + 1}`}
                            className={`h-1.5 rounded-full transition-all cursor-pointer ${
                              i === safeQuoteIdx
                                ? 'w-5 bg-[#14151a] dark:bg-white'
                                : 'w-1.5 bg-[#d4d6de] dark:bg-white/25'
                            }`}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Looking For */}
              <div className="ex-i">
                <h3 className="text-[12px] tracking-[0.08em] uppercase text-[#8d8f9a] font-semibold mb-[10px]">
                  Looking for
                </h3>
                <div className="flex flex-wrap gap-[8px] mb-[24px]">
                  {activeProfile.lookingFor.map((item) => (
                    <span
                      key={item.label}
                      className="px-[14px] py-[9px] rounded-full font-semibold text-[14px]"
                      style={{
                        background: isDark ? 'rgba(255,255,255,0.08)' : item.bg,
                        color: isDark ? '#f5f6fa' : item.color,
                      }}
                    >
                      {item.label}
                    </span>
                  ))}
                </div>
              </div>

              {/* Tags */}
              <div className="ex-i">
                <h3 className="text-[12px] tracking-[0.08em] uppercase text-[#8d8f9a] font-semibold mb-[10px]">
                  Tags
                </h3>
                <div className="flex flex-wrap gap-[8px] mb-[24px]">
                  {activeProfile.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-[14px] py-[9px] rounded-full font-semibold text-[14px] bg-[#ececf1] dark:bg-[#1f212a] text-[#14151a] dark:text-[#eceef4]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              {/* Recent Sparks */}
              <div className="ex-i">
                <h3 className="text-[12px] tracking-[0.08em] uppercase text-[#8d8f9a] font-semibold mb-[10px]">
                  Recent sparks
                </h3>
                <div>
                  {activeProfile.recentSparks.map((spark) => (
                    <div
                      key={spark.id}
                      className="bg-white dark:bg-[#191b22] border border-black/[0.03] dark:border-white/[0.07] rounded-[22px] p-[14px] flex gap-[12px] items-center mb-[10px] shadow-[0_2px_0_#ececf0] dark:shadow-none"
                    >
                      <b
                        className="w-[44px] h-[44px] rounded-[14px] grid place-items-center text-[22px] flex-none font-normal"
                        style={{
                          background: isDark ? 'rgba(255,255,255,0.08)' : spark.bg,
                        }}
                      >
                        {spark.emoji}
                      </b>
                      <div className="min-w-0">
                        <p className="text-[15px] font-semibold text-[#14151a] dark:text-white truncate">
                          {spark.title}
                        </p>
                        <small className="text-[#8d8f9a] text-[13px] font-normal block truncate">
                          {spark.subtitle}
                        </small>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Sticky Action Bar (View my Profile -> Bump w/ Gather Ripple) */}
          <div
            className="pointer-events-none absolute left-0 right-0 bottom-0 z-20 px-[18px] pt-[16px] flex justify-between items-center"
            style={{
              paddingBottom: 'max(var(--safe-bottom), 18px)',
              background: isDark
                ? 'linear-gradient(rgba(17,18,22,0), #111216 38%)'
                : 'linear-gradient(#f3f4f700, #f3f4f7 38%)',
            }}
          >
            <button
              ref={ctaRef}
              type="button"
              onClick={handleCtaClick}
              className="pointer-events-auto relative w-full h-[60px] border-0 rounded-full bg-[#eceef2] dark:bg-[#23252f] text-[18px] font-medium text-[#9a9ca7] dark:text-[#b4b7c4] overflow-hidden cursor-pointer"
            >
              <span
                ref={labelOneRef}
                className="absolute inset-0 flex items-center justify-center gap-[10px]"
              >
                <span className="w-[34px] h-[34px] rounded-full overflow-hidden grid place-items-center">
                  <img
                    src={activeProfile.avatar}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                </span>
                <span>View my Profile</span>
              </span>

              <span
                ref={labelTwoRef}
                className="absolute inset-0 flex items-center justify-center gap-[10px] text-[#111] font-semibold"
                style={{ opacity: 0 }}
              >
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 20 20"
                  fill="#111"
                  aria-hidden="true"
                >
                  <circle cx="7" cy="10" r="4.8" />
                  <circle cx="13" cy="10" r="4.8" fillOpacity=".6" />
                </svg>
                <span>{isBumped ? 'Bumped' : 'Bump'}</span>
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
