import React from 'react';
import { motion } from 'motion/react';

interface LiquidBackdropBlobsProps {
  accentColor: string;
  deepColor: string;
  surgeTrigger: number;
}

export const LiquidBackdropBlobs: React.FC<LiquidBackdropBlobsProps> = ({
  accentColor,
  deepColor,
  surgeTrigger,
}) => {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden rounded-[30px]"
    >
      {/* Upper fluid swell blob */}
      <motion.div
        key={`blob-top-${surgeTrigger}`}
        initial={{ scale: 1.35, y: -32, opacity: 0.65 }}
        animate={{
          scale: [1.35, 1.02, 1.12, 1.0],
          x: [0, 18, -12, 0],
          y: [-32, 6, -8, 0],
          opacity: [0.65, 0.45, 0.5, 0.42],
        }}
        transition={{
          duration: 1.15,
          ease: [0.16, 1, 0.3, 1],
        }}
        className="absolute -top-20 -left-12 w-64 h-64 rounded-full blur-2xl"
        style={{ backgroundColor: accentColor }}
      />

      {/* Lower deep viscous counter-current */}
      <motion.div
        key={`blob-bottom-${surgeTrigger}`}
        initial={{ scale: 0.85, y: 28, opacity: 0.7 }}
        animate={{
          scale: [0.85, 1.18, 0.96, 1.04],
          x: [0, -20, 14, 0],
          y: [28, -8, 6, 0],
          opacity: [0.7, 0.48, 0.55, 0.45],
        }}
        transition={{
          duration: 1.25,
          ease: [0.16, 1, 0.3, 1],
        }}
        className="absolute -bottom-24 -right-10 w-72 h-72 rounded-full blur-2xl"
        style={{ backgroundColor: deepColor }}
      />
    </div>
  );
};
