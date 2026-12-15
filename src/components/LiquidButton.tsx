import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface LiquidButtonProps {
  label: string;
  accentColor: string;
  onClick: () => void;
}

interface Ripple {
  id: number;
  x: number;
  y: number;
}

export const LiquidButton: React.FC<LiquidButtonProps> = ({
  label,
  accentColor,
  onClick,
}) => {
  const [ripples, setRipples] = useState<Ripple[]>([]);

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX ? e.clientX - rect.left : rect.width / 2;
    const y = e.clientY ? e.clientY - rect.top : rect.height / 2;
    const id = Date.now() + Math.random();
    setRipples((prev) => [...prev.slice(-2), { id, x, y }]);
    window.setTimeout(() => {
      setRipples((prev) => prev.filter((r) => r.id !== id));
    }, 650);
  };

  return (
    <motion.button
      type="button"
      onPointerDown={handlePointerDown}
      onClick={onClick}
      whileTap={{ scaleX: 0.97, scaleY: 0.94 }}
      transition={{ type: 'spring', stiffness: 520, damping: 24, mass: 0.6 }}
      className="relative w-full min-h-[54px] px-6 py-3.5 rounded-[16px] bg-white overflow-hidden shadow-[0_8px_24px_rgba(0,0,0,0.16)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 cursor-pointer select-none"
      style={{ color: accentColor }}
    >
      {/* Subtle glossy liquid sheen sweep */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/60 to-transparent opacity-35 animate-liquid-shimmer"
      />

      {/* Viscous coordinate-based liquid tap ripple */}
      <AnimatePresence>
        {ripples.map((ripple) => (
          <motion.span
            key={ripple.id}
            aria-hidden="true"
            initial={{ scale: 0, opacity: 0.35 }}
            animate={{ scale: 14, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-none absolute rounded-full w-10 h-10 -ml-5 -mt-5"
            style={{
              left: ripple.x,
              top: ripple.y,
              backgroundColor: accentColor,
            }}
          />
        ))}
      </AnimatePresence>

      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={label}
          initial={{ opacity: 0, y: 8, filter: 'blur(3px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          exit={{ opacity: 0, y: -8, filter: 'blur(3px)' }}
          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-10 block font-display text-[15px] font-bold tracking-[-0.01em] whitespace-nowrap"
        >
          {label}
        </motion.span>
      </AnimatePresence>
    </motion.button>
  );
};
