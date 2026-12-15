import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';

export interface FireworkBurstEvent {
  id: number;
  x: number;
  y: number;
  targetName: string;
}

interface FireworksSpotlightBurstProps {
  burst: FireworkBurstEvent | null;
}

const PARTICLE_ANGLES = Array.from({ length: 14 }, (_, i) => ({
  angle: (i / 14) * Math.PI * 2,
  distance: 62 + (i % 3) * 28,
  size: i % 2 === 0 ? 7 : 5,
  color: ['#25c7a8', '#f6f600', '#f5589e', '#fb8a2e', '#2fa8f5'][i % 5],
}));

export const FireworksSpotlightBurst: React.FC<FireworksSpotlightBurstProps> = ({
  burst,
}) => {
  const [visibleBurst, setVisibleBurst] = useState<FireworkBurstEvent | null>(
    null
  );

  useEffect(() => {
    if (!burst) return;
    setVisibleBurst(burst);
    const t = window.setTimeout(() => {
      setVisibleBurst((curr) => (curr?.id === burst.id ? null : curr));
    }, 1500);
    return () => window.clearTimeout(t);
  }, [burst]);

  return (
    <AnimatePresence>
      {visibleBurst && (
        <div
          key={visibleBurst.id}
          aria-hidden="true"
          data-glass-skip=""
          className="pointer-events-none fixed inset-0 z-[9995] overflow-hidden"
        >
          {/* Radial Spotlight Glow at Tap Origin */}
          <motion.div
            initial={{ scale: 0.2, opacity: 0.9 }}
            animate={{ scale: 3.4, opacity: 0 }}
            transition={{ duration: 0.95, ease: [0.16, 1, 0.3, 1] }}
            className="absolute w-32 h-32 -ml-16 -mt-16 rounded-full"
            style={{
              left: visibleBurst.x,
              top: visibleBurst.y,
              background:
                'radial-gradient(circle, rgba(37,199,168,0.55) 0%, rgba(246,246,0,0.28) 45%, transparent 72%)',
            }}
          />

          {/* Radiating Particle Sparks */}
          {PARTICLE_ANGLES.map((p, i) => (
            <motion.span
              key={i}
              initial={{ x: 0, y: 0, scale: 0.4, opacity: 1 }}
              animate={{
                x: Math.cos(p.angle) * p.distance,
                y: Math.sin(p.angle) * p.distance - 18,
                scale: [0.4, 1.25, 0],
                opacity: [1, 1, 0],
              }}
              transition={{
                duration: 0.85,
                delay: (i % 3) * 0.03,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="absolute rounded-full"
              style={{
                left: visibleBurst.x,
                top: visibleBurst.y,
                width: p.size,
                height: p.size,
                marginLeft: -p.size / 2,
                marginTop: -p.size / 2,
                backgroundColor: p.color,
                boxShadow: `0 0 10px ${p.color}`,
              }}
            />
          ))}

          {/* Front & Center Luminous Pill Banner */}
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.94 }}
            transition={{ type: 'spring', stiffness: 420, damping: 28 }}
            className="fixed top-[calc(var(--safe-top)+14px)] left-1/2 -translate-x-1/2 px-4 py-2 rounded-full bg-[#14151a]/92 dark:bg-white/95 text-white dark:text-[#14151a] text-[13px] font-semibold shadow-xl flex items-center gap-2 whitespace-nowrap backdrop-blur-xl"
          >
            <span className="w-2.5 h-2.5 rounded-full bg-[#25c7a8] shadow-[0_0_10px_#25c7a8]" />
            <span>
              Fireworks! You’re front &amp; center for {visibleBurst.targetName}
            </span>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
