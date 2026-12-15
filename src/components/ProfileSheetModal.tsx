import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, Plus, Quote, X } from 'lucide-react';
import { UserProfile } from '../data/communityData';
import { useTheme } from '../context/ThemeContext';
import { VerifiedBadge } from './VerifiedBadge';
import { ProfileStatRow } from './ProfileStatRow';

interface ProfileSheetModalProps {
  profile: UserProfile | null;
  isOpen: boolean;
  isFollowing: boolean;
  initialExpanded?: boolean;
  onToggleFollow: (id: string) => void;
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
      Math.abs(this.v) < 0.004 &&
      Math.abs(this.x - this.t) < 0.002
    );
  }
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (v: number, min: number, max: number) =>
  Math.max(min, Math.min(max, v));

export const ProfileSheetModal: React.FC<ProfileSheetModalProps> = ({
  profile,
  isOpen,
  isFollowing,
  initialExpanded = false,
  onToggleFollow,
  onClose,
  onBlurBackground,
}) => {
  const { isDark } = useTheme();
  const [renderedProfile, setRenderedProfile] = useState<UserProfile | null>(
    profile
  );
  const [quoteIdx, setQuoteIdx] = useState(0);

  const activeProfile = profile ?? renderedProfile;
  const activeQuotes = activeProfile?.quotes || [];
  const safeQuoteIdx = Math.min(quoteIdx, Math.max(0, activeQuotes.length - 1));

  const rootRef = useRef<HTMLDivElement>(null);
  const frostRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const faceRef = useRef<HTMLDivElement>(null);
  const skyRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const handleRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const avatarRef = useRef<HTMLDivElement>(null);
  const ctaRef = useRef<HTMLButtonElement>(null);
  const labelOneRef = useRef<HTMLSpanElement>(null);
  const labelTwoRef = useRef<HTMLSpanElement>(null);

  const springPRef = useRef(new SpringValue(initialExpanded ? 1 : 0, 170, 9));
  const springSRef = useRef(new SpringValue(isOpen ? 1 : 0, 240, 17));
  const isOpenRef = useRef(isOpen);
  const isDarkRef = useRef(isDark);
  const onCloseRef = useRef(onClose);
  const onBlurRef = useRef(onBlurBackground);

  isOpenRef.current = isOpen;
  isDarkRef.current = isDark;
  onCloseRef.current = onClose;
  onBlurRef.current = onBlurBackground;

  useEffect(() => {
    if (profile) {
      setRenderedProfile(profile);
      setQuoteIdx(0);
    }
  }, [profile]);

  // Sync open/close state with springs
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
  }, [isOpen, profile, initialExpanded]);

  // Escape key dismissal
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        const P = springPRef.current;
        if (P.t > 0.5 && !initialExpanded) {
          P.t = 0;
        } else {
          onCloseRef.current();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, initialExpanded]);

  // Continuous 60/120fps Spring Physics Render Loop
  useEffect(() => {
    let rafId = 0;
    let last = performance.now();
    const H0 = 468;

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
      const sky = skyRef.current;
      const scroll = scrollRef.current;
      const frost = frostRef.current;
      const handle = handleRef.current;
      const closeBtn = closeBtnRef.current;
      const avatar = avatarRef.current;
      const cta = ctaRef.current;
      const l1 = labelOneRef.current;
      const l2 = labelTwoRef.current;

      if (root && sheet && face && scroll) {
        const vh = root.clientHeight || window.innerHeight;
        const p = P.x;
        const s = clamp(S.x, 0, 1.05);
        const visible = s > 0.008 || isOpenRef.current;

        root.style.pointerEvents = visible ? 'auto' : 'none';
        root.style.visibility = visible ? 'visible' : 'hidden';

        const m = Math.max(0, lerp(10, 0, p));
        const R = Math.max(0, lerp(44, 0, clamp(p, 0, 1.05)));
        const H = Math.max(H0 * 0.72, lerp(H0, vh - m, p));

        sheet.style.left = `${m}px`;
        sheet.style.right = `${m}px`;
        sheet.style.bottom = `${m}px`;
        sheet.style.height = `${H}px`;

        const v = P.v;
        const sq = clamp(v * 0.028, -0.07, 0.09);
        const slideOffset = (1 - s) * (H + 64);
        sheet.style.transform = `translateY(${slideOffset}px) scale(${1 - sq * 0.45}, ${1 + sq})`;

        const Rv = R * (1 + clamp(v * 0.1, -0.25, 0.5));
        face.style.borderRadius = `${R}px ${R}px ${R}px ${R}px / ${Rv}px ${Rv}px ${R}px ${R}px`;

        if (sky) {
          sky.style.height = `${lerp(240, 360, clamp(p, 0, 1))}px`;
        }

        if (avatar) {
          const avScale = 1 + 0.22 * clamp(p, -0.1, 1.15);
          avatar.style.transform = `scale(${avScale})`;
          avatar.style.marginTop = `${lerp(28, 66, clamp(p, 0, 1))}px`;
          avatar.style.marginBottom = `${clamp(p, 0, 1) * 18}px`;
        }

        if (closeBtn) {
          const topPad = lerp(16, 52, clamp(p, 0, 1));
          closeBtn.style.top = `${topPad}px`;
        }

        if (handle) {
          handle.style.opacity = String(1 - clamp(p * 2.2, 0, 1));
        }

        const bt = clamp((p - 0.55) / 0.35, 0, 1);
        if (cta) {
          const restBg = isDarkRef.current ? '#24242A' : '#ECEEF2';
          cta.style.background = `color-mix(in srgb, #F5E400 ${bt * 100}%, ${restBg})`;
          cta.style.boxShadow =
            bt > 0.4
              ? `0 10px 28px rgba(245, 228, 0, ${0.28 * bt})`
              : 'inset 0 1px 0 rgba(255,255,255,0.22)';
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

        const exItems = scroll.querySelectorAll<HTMLElement>('.ex-i');
        exItems.forEach((el, idx) => {
          const q = clamp((p - 0.28 - idx * 0.1) / 0.38, 0, 1);
          el.style.opacity = String(q);
          el.style.transform = `translateY(${(1 - q) * 40}px)`;
        });

        scroll.style.overflowY = p > 0.92 ? 'auto' : 'hidden';

        if (frost) {
          frost.style.opacity = String(clamp(s, 0, 1));
        }

        onBlurRef.current?.(
          s > 0.01 ? clamp(s, 0, 1) * 12 : 0,
          s > 0.01 ? 1 + clamp(s, 0, 1) * 0.03 : 1
        );
      }

      rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const hasProfile = Boolean(activeProfile);

  // Touch & pointer spring drag engine
  useEffect(() => {
    const sheet = sheetRef.current;
    const scroll = scrollRef.current;
    const root = rootRef.current;
    if (!hasProfile || !sheet || !scroll || !root) return;

    const H0 = 468;
    let dragState: {
      y: number;
      p: number;
      s: number;
      vy: number;
      ly: number;
      lt: number;
    } | null = null;

    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest('button') || target?.closest('[data-quote-carousel]')) {
        return;
      }
      const P = springPRef.current;
      const S = springSRef.current;
      if (P.x > 0.9 && scroll.scrollTop > 0) return;

      dragState = {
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
      if (!dragState) return;
      const vh = root.clientHeight || window.innerHeight;
      const rng = Math.max(200, vh - H0);
      const dy = e.clientY - dragState.y;
      const dt = Math.max(1, e.timeStamp - dragState.lt);
      dragState.vy = ((e.clientY - dragState.ly) / dt) * 1000;
      dragState.ly = e.clientY;
      dragState.lt = e.timeStamp;

      const P = springPRef.current;
      const S = springSRef.current;

      if (dragState.p < 0.5 && dy > 0 && P.x <= 0.02) {
        S.drag = true;
        S.x = clamp(1 - dy / (H0 * 1.05), 0, 1);
        P.drag = true;
        P.x = 0;
      } else {
        P.drag = true;
        S.drag = false;
        S.x = 1;
        P.x = clamp(dragState.p - dy / rng, -0.08, 1.1);
      }
    };

    const onPointerUp = () => {
      if (!dragState) return;
      const vh = root.clientHeight || window.innerHeight;
      const rng = Math.max(200, vh - H0);
      const P = springPRef.current;
      const S = springSRef.current;

      if (S.drag) {
        S.drag = false;
        const shouldClose = S.x < 0.72 || dragState.vy > 850;
        S.t = shouldClose ? 0 : 1;
        S.v = -dragState.vy / (H0 * 1.05);
        if (shouldClose) {
          onCloseRef.current();
        }
      }
      P.drag = false;
      if (S.t !== 0) {
        const up = dragState.vy < -340;
        const dn = dragState.vy > 340;
        P.t = up ? 1 : dn ? 0 : P.x > 0.4 ? 1 : 0;
        P.v = -dragState.vy / rng;
      }
      dragState = null;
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
  }, [hasProfile]);

  if (!activeProfile) return null;

  const handleCloseClick = () => {
    const P = springPRef.current;
    if (P.t > 0.5 && !initialExpanded) {
      P.t = 0;
    } else {
      onClose();
    }
  };

  const handleCtaClick = () => {
    const P = springPRef.current;
    if (P.t < 0.5) {
      P.t = 1;
      P.v += 2.2;
    } else {
      ctaRef.current?.animate(
        [
          { transform: 'scale(1)' },
          { transform: 'scale(0.93)' },
          { transform: 'scale(1.03)' },
          { transform: 'scale(1)' },
        ],
        { duration: 360, easing: 'cubic-bezier(0.3, 1.6, 0.5, 1)' }
      );
      onToggleFollow(activeProfile.id);
    }
  };

  return (
    <div
      ref={rootRef}
      role="dialog"
      aria-modal="true"
      aria-label={`${activeProfile.name} profile`}
      className="fixed inset-0 z-50 overflow-hidden"
      style={{ pointerEvents: 'none', visibility: 'hidden' }}
    >
      {/* Frosted Scrim Behind Sheet */}
      <div
        ref={frostRef}
        onClick={handleCloseClick}
        className="absolute inset-0 bg-white/65 dark:bg-black/68 backdrop-blur-[12px]"
        style={{ opacity: 0 }}
      />

      {/* Spring-Animated Morphing Sheet Container */}
      <div
        ref={sheetRef}
        className="absolute will-change-[transform,height] origin-bottom touch-none"
        style={{ left: 10, right: 10, bottom: 10, height: 468 }}
      >
        <div
          ref={faceRef}
          className="relative w-full h-full overflow-hidden bg-[#F3F4F7] dark:bg-[#0E0E10] shadow-[0_30px_60px_-12px_rgba(0,0,0,0.22),0_8px_24px_rgba(0,0,0,0.12),inset_0_0_0_1px_rgba(255,255,255,0.72)] dark:shadow-[0_30px_70px_-12px_rgba(0,0,0,0.75),inset_0_0_0_1px_rgba(255,255,255,0.14)]"
          style={{ borderRadius: 44 }}
        >
          {/* Frosted Cover Atmospheric Sky + Seamless Black/White Mesh Bleed */}
          <div
            ref={skyRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 overflow-hidden"
            style={{ height: 240 }}
          >
            <img
              src={activeProfile.avatar}
              alt=""
              className="w-full h-full object-cover object-top scale-125 blur-[22px] saturate-[1.35] opacity-90 dark:opacity-75"
            />
            <div className="absolute inset-0 backdrop-blur-[8px] profile-mesh-light dark:profile-mesh-dark" />
          </div>

          {/* Drag Handle Pill */}
          <div
            ref={handleRef}
            className="pointer-events-none absolute top-[10px] left-1/2 -translate-x-1/2 z-20 w-[42px] h-[4px] rounded-full bg-white/90 dark:bg-white/45 shadow-[0_0_0_0.5px_rgba(0,0,0,0.08)]"
          />

          {/* Liquid Glass Close Button */}
          <button
            ref={closeBtnRef}
            type="button"
            onClick={handleCloseClick}
            aria-label="Close profile"
            className="liquid-glass-orb absolute right-[18px] z-30 w-9 h-9 rounded-full flex items-center justify-center text-neutral-800 dark:text-white cursor-pointer active:scale-90 transition-transform"
            style={{ top: 16 }}
          >
            <X className="w-4 h-4 stroke-[2.2]" />
          </button>

          {/* Scrollable Profile Body */}
          <div
            ref={scrollRef}
            className="relative z-10 w-full h-full overflow-hidden no-scrollbar px-[18px] pb-[118px] text-center"
          >
            <div className="w-full max-w-[420px] mx-auto">
              {/* Centered Morphing Avatar */}
              <div
                ref={avatarRef}
                className="w-[78px] h-[78px] rounded-full mx-auto p-[2px] bg-white/80 dark:bg-white/25 shadow-[0_10px_28px_rgba(0,0,0,0.18)] origin-top"
                style={{ marginTop: 28 }}
              >
                <img
                  src={activeProfile.avatar}
                  alt={activeProfile.name}
                  className="w-full h-full rounded-full object-cover"
                />
              </div>

              {/* Name & Handle */}
              <div className="mt-3 flex items-center justify-center gap-1.5">
                <h2 className="text-[21px] font-bold tracking-[-0.02em] text-neutral-900 dark:text-white">
                  {activeProfile.name}
                </h2>
                {activeProfile.verified && <VerifiedBadge />}
              </div>
              <div className="mt-0.5 text-[14px] text-neutral-500 dark:text-neutral-400 font-normal">
                {activeProfile.handle}
              </div>

              {/* Bio */}
              <p className="mt-2.5 mx-auto max-w-[300px] text-[15px] leading-[1.35] text-neutral-800 dark:text-neutral-200">
                {activeProfile.bio}
              </p>

              {/* 4-Column Stat Row (Matching existing design tokens + editorial serif numerals) */}
              <div className="mt-5">
                <ProfileStatRow stats={activeProfile.stats} serifNumbers />
              </div>

              {/* Mutual Shelfmates Row */}
              <div className="mt-5 flex items-center justify-center gap-2 text-[14px] text-neutral-500 dark:text-neutral-400">
                <div className="flex -space-x-2">
                  {activeProfile.mutualAvatars.map((src, i) => (
                    <img
                      key={`l-${i}`}
                      src={src}
                      alt=""
                      className="w-[26px] h-[26px] rounded-full object-cover ring-2 ring-[#F3F4F7] dark:ring-[#0E0E10]"
                    />
                  ))}
                </div>
                <span className="whitespace-nowrap">
                  {activeProfile.commonCount} shelfmates in common
                </span>
                <div className="flex -space-x-2">
                  {[...activeProfile.mutualAvatars].reverse().map((src, i) => (
                    <img
                      key={`r-${i}`}
                      src={src}
                      alt=""
                      className="w-[26px] h-[26px] rounded-full object-cover ring-2 ring-[#F3F4F7] dark:ring-[#0E0E10]"
                    />
                  ))}
                </div>
              </div>

              {/* Expanded Profile Sections (revealed smoothly on spring expand) */}
              <div className="mt-8 text-left">
                {/* 1. Quote Carousel ("I am calm, but...") — Contained with inset margins, never stuck to screen edge */}
                {activeQuotes.length > 0 && (
                  <div className="ex-i mb-7" data-quote-carousel>
                    <div className="flex items-center justify-between mb-2.5">
                      <h3 className="text-[11.5px] font-semibold uppercase tracking-[0.08em] text-neutral-500 dark:text-neutral-400">
                        In their words
                      </h3>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            setQuoteIdx((idx) =>
                              idx === 0 ? activeQuotes.length - 1 : idx - 1
                            )
                          }
                          aria-label="Previous quote"
                          className="w-7 h-7 rounded-full flex items-center justify-center bg-white dark:bg-[#1C1C20] border border-black/[0.06] dark:border-white/[0.08] text-neutral-600 dark:text-neutral-300 cursor-pointer active:scale-90 transition-transform"
                        >
                          <ChevronLeft className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setQuoteIdx((idx) => (idx + 1) % activeQuotes.length)
                          }
                          aria-label="Next quote"
                          className="w-7 h-7 rounded-full flex items-center justify-center bg-white dark:bg-[#1C1C20] border border-black/[0.06] dark:border-white/[0.08] text-neutral-600 dark:text-neutral-300 cursor-pointer active:scale-90 transition-transform"
                        >
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Framed Rounded Carousel Viewport (cleanly inset inside padded column) */}
                    <div className="relative overflow-hidden rounded-[24px] bg-white dark:bg-[#18181C] border border-black/[0.06] dark:border-white/[0.08] shadow-[0_6px_22px_rgba(0,0,0,0.04)] dark:shadow-none">
                      <div
                        className="flex transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                        style={{
                          transform: `translateX(-${safeQuoteIdx * 100}%)`,
                        }}
                      >
                        {activeQuotes.map((item) => (
                          <div
                            key={item.id}
                            className="w-full shrink-0 p-4.5 flex flex-col justify-between min-h-[136px]"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span
                                className="inline-flex items-center gap-1.5 text-[12px] font-semibold px-2.5 py-1 rounded-full"
                                style={{
                                  backgroundColor: isDark
                                    ? 'rgba(255,255,255,0.08)'
                                    : 'rgba(18,18,21,0.06)',
                                  color: isDark ? '#F5F5F8' : '#18181B',
                                }}
                              >
                                <span
                                  className="w-1.5 h-1.5 rounded-full"
                                  style={{ backgroundColor: item.accent }}
                                />
                                {item.prompt}
                              </span>
                              <Quote className="w-4 h-4 text-neutral-300 dark:text-neutral-600" />
                            </div>

                            <p className="mt-3 font-editorial text-[19px] leading-[1.32] text-neutral-900 dark:text-white tracking-[-0.01em]">
                              “{item.quote}”
                            </p>
                          </div>
                        ))}
                      </div>

                      {/* Subtle Pagination Dots inside Carousel Card */}
                      {activeQuotes.length > 1 && (
                        <div className="px-4.5 pb-3.5 flex items-center gap-1.5">
                          {activeQuotes.map((q, i) => (
                            <button
                              key={q.id}
                              type="button"
                              onClick={() => setQuoteIdx(i)}
                              aria-label={`View quote ${i + 1}`}
                              className={`h-1.5 rounded-full transition-all cursor-pointer ${
                                i === safeQuoteIdx
                                  ? 'w-5 bg-neutral-900 dark:bg-white'
                                  : 'w-1.5 bg-neutral-300 dark:bg-neutral-600'
                              }`}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* 2. Looking For Badges */}
                <div className="ex-i mb-6">
                  <h3 className="text-[11.5px] font-semibold uppercase tracking-[0.08em] text-neutral-500 dark:text-neutral-400 mb-2.5">
                    Looking for
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {activeProfile.lookingFor.map((item) => (
                      <span
                        key={item.label}
                        className="px-3.5 py-2 rounded-full text-[13.5px] font-semibold"
                        style={{
                          backgroundColor: isDark ? item.darkBg : item.lightBg,
                          color: isDark ? item.darkColor : item.lightColor,
                        }}
                      >
                        {item.label}
                      </span>
                    ))}
                  </div>
                </div>

                {/* 3. Personality Tags */}
                <div className="ex-i mb-6">
                  <h3 className="text-[11.5px] font-semibold uppercase tracking-[0.08em] text-neutral-500 dark:text-neutral-400 mb-2.5">
                    Tags
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {activeProfile.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-3.5 py-2 rounded-full text-[13.5px] font-semibold bg-[#ECECF1] dark:bg-[#1E1E24] text-neutral-800 dark:text-neutral-200"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                {/* 4. Recent Moments */}
                <div className="ex-i">
                  <h3 className="text-[11.5px] font-semibold uppercase tracking-[0.08em] text-neutral-500 dark:text-neutral-400 mb-2.5">
                    Recent moments
                  </h3>
                  <div className="flex flex-col gap-2.5">
                    <div className="rounded-[22px] p-3.5 bg-white dark:bg-[#18181C] border border-black/[0.04] dark:border-white/[0.06] shadow-[0_2px_0_rgba(0,0,0,0.03)] flex items-center gap-3">
                      <span className="w-11 h-11 rounded-[14px] bg-[#FFE3F0] dark:bg-[#F45B9A]/20 flex items-center justify-center text-[20px] shrink-0">
                        💌
                      </span>
                      <div className="min-w-0">
                        <p className="text-[14.5px] font-semibold text-neutral-900 dark:text-white truncate">
                          Note from Clara
                        </p>
                        <small className="text-[12.5px] text-neutral-500 dark:text-neutral-400 block truncate">
                          2 min ago · “that chapter hit hard 👀”
                        </small>
                      </div>
                    </div>

                    <div className="rounded-[22px] p-3.5 bg-white dark:bg-[#18181C] border border-black/[0.04] dark:border-white/[0.06] shadow-[0_2px_0_rgba(0,0,0,0.03)] flex items-center gap-3">
                      <span className="w-11 h-11 rounded-[14px] bg-[#D6F5EE] dark:bg-[#2EC4B6]/20 flex items-center justify-center text-[20px] shrink-0">
                        🎧
                      </span>
                      <div className="min-w-0">
                        <p className="text-[14.5px] font-semibold text-neutral-900 dark:text-white truncate">
                          Listened to Sunlit Whispers
                        </p>
                        <small className="text-[12.5px] text-neutral-500 dark:text-neutral-400 block truncate">
                          1 hr ago · Chapter 3 reflection
                        </small>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Sticky Bottom Morphing CTA Pill (View my Profile -> Follow / Following) */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 px-[18px] pt-5 pb-[max(var(--safe-bottom),16px)] bg-gradient-to-t from-[#F3F4F7] via-[#F3F4F7]/92 to-transparent dark:from-[#0E0E10] dark:via-[#0E0E10]/94 dark:to-transparent">
            <button
              ref={ctaRef}
              type="button"
              onClick={handleCtaClick}
              className="pointer-events-auto relative w-full h-[58px] rounded-full overflow-hidden border border-black/[0.05] dark:border-white/[0.1] font-medium text-[17px] cursor-pointer"
              style={{
                background: isDark ? '#24242A' : '#ECEEF2',
              }}
            >
              {/* Layer 1: Bottom Sheet Label */}
              <span
                ref={labelOneRef}
                className="absolute inset-0 flex items-center justify-center gap-2.5 text-neutral-600 dark:text-neutral-200 font-medium"
              >
                <img
                  src={activeProfile.avatar}
                  alt=""
                  className="w-8 h-8 rounded-full object-cover"
                />
                <span>View my Profile</span>
              </span>

              {/* Layer 2: Expanded Profile Action Label */}
              <span
                ref={labelTwoRef}
                className="absolute inset-0 flex items-center justify-center gap-2 text-[#121215] font-semibold"
                style={{ opacity: 0 }}
              >
                {isFollowing ? (
                  <>
                    <Check className="w-5 h-5 stroke-[2.5]" />
                    <span>Following</span>
                  </>
                ) : (
                  <>
                    <Plus className="w-5 h-5 stroke-[2.5]" />
                    <span>Follow</span>
                  </>
                )}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
