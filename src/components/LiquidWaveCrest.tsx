import React, { useEffect, useRef, useState } from 'react';

interface LiquidWaveCrestProps {
  fillColor: string;
  accentColor: string;
  surgeTrigger: number;
  dragImpulse: number;
}

interface Droplet {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  life: number;
}

// Anchored rounded-top path matching the card's 30px border-radius so corners stay crisp
const ROUNDED_BASE_PATH =
  'M 0 110 L 0 88 Q 0 60 28 60 L 372 60 Q 400 60 400 88 L 400 110 Z';

export const LiquidWaveCrest: React.FC<LiquidWaveCrestProps> = ({
  fillColor,
  accentColor,
  surgeTrigger,
  dragImpulse,
}) => {
  const [wavePath, setWavePath] = useState<string>(ROUNDED_BASE_PATH);
  const [crestPath, setCrestPath] = useState<string>(ROUNDED_BASE_PATH);
  const [droplets, setDroplets] = useState<Droplet[]>([]);

  const energyRef = useRef(0.28);
  const velocityRef = useRef(0);
  const phaseRef = useRef(0);
  const tiltRef = useRef(0);
  const dropletsRef = useRef<Droplet[]>([]);
  const rafRef = useRef<number | null>(null);
  const prefersReducedMotion = useRef(false);

  useEffect(() => {
    prefersReducedMotion.current = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
  }, []);

  // Trigger an aggressive viscous liquid surge & mercury droplet splash on slide change
  useEffect(() => {
    if (surgeTrigger === 0 || prefersReducedMotion.current) return;

    energyRef.current = 1.65;
    velocityRef.current = 0.28;

    const spawned: Droplet[] = Array.from({ length: 9 }, (_, i) => {
      const centerBias = 42 + i * 40 + (Math.random() * 18 - 9);
      return {
        x: Math.max(38, Math.min(362, centerBias)),
        y: 56,
        r: 7 + Math.random() * 10,
        vx: (Math.random() - 0.5) * 1.6,
        vy: -(3.0 + Math.random() * 3.4),
        life: 1,
      };
    });
    dropletsRef.current = [...dropletsRef.current.slice(-4), ...spawned];
  }, [surgeTrigger]);

  // Real-time liquid slosh when user drags/swipes horizontally
  useEffect(() => {
    tiltRef.current = Math.max(-1, Math.min(1, dragImpulse));
    if (Math.abs(dragImpulse) > 0.04) {
      energyRef.current = Math.max(energyRef.current, 0.65 + Math.abs(dragImpulse) * 0.75);
    }
  }, [dragImpulse]);

  useEffect(() => {
    if (prefersReducedMotion.current) {
      setWavePath(ROUNDED_BASE_PATH);
      setCrestPath(ROUNDED_BASE_PATH);
      return;
    }

    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      phaseRef.current += dt * (3.0 + energyRef.current * 5.6);
      const t = phaseRef.current;

      // Underdamped spring decay back to a subtle living meniscus
      const targetRest = 0.14;
      const diff = energyRef.current - targetRest;
      velocityRef.current += (-diff * 11.0 - velocityRef.current * 4.1) * dt;
      energyRef.current = Math.max(0.1, energyRef.current + velocityRef.current * dt * 6);

      tiltRef.current *= Math.pow(0.08, dt);

      const amp = 3.2 + energyRef.current * 26;
      const points: Array<{ x: number; y: number }> = [];
      const backPoints: Array<{ x: number; y: number }> = [];
      const steps = 24;

      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const x = u * 400;

        // Taper smoothly into the 30px rounded card corners at both edges
        const cornerMargin = 0.08;
        let cornerDrop = 0;
        if (u < cornerMargin) {
          const k = 1 - u / cornerMargin;
          cornerDrop = k * k * 28;
        } else if (u > 1 - cornerMargin) {
          const k = (u - (1 - cornerMargin)) / cornerMargin;
          cornerDrop = k * k * 28;
        }

        const edgeEnvelope = Math.sin(u * Math.PI);
        const envelope = Math.pow(edgeEnvelope, 0.8);

        const w1 = Math.sin(u * Math.PI * 2.5 + t * 1.2);
        const w2 = Math.cos(u * Math.PI * 4.3 - t * 1.85) * 0.55;
        const w3 = Math.sin(u * Math.PI * 6.7 + t * 2.5) * 0.28;
        const slosh = (u - 0.5) * tiltRef.current * 28 * envelope;

        const baseLine = 60 + cornerDrop;
        const y = baseLine - (w1 + w2 + w3) * amp * envelope + slosh;
        points.push({ x, y });

        const bw1 = Math.cos(u * Math.PI * 2.2 - t * 0.95);
        const bw2 = Math.sin(u * Math.PI * 3.8 + t * 1.55) * 0.48;
        const by = baseLine - (bw1 + bw2) * (amp * 0.95) * envelope - slosh * 0.45 - 2;
        backPoints.push({ x, y: by });
      }

      const buildSmoothPath = (pts: Array<{ x: number; y: number }>) => {
        let d = `M 0 110 L ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
        for (let i = 0; i < pts.length - 1; i++) {
          const midX = ((pts[i].x + pts[i + 1].x) / 2).toFixed(1);
          const midY = ((pts[i].y + pts[i + 1].y) / 2).toFixed(1);
          d += ` Q ${pts[i].x.toFixed(1)} ${pts[i].y.toFixed(1)}, ${midX} ${midY}`;
        }
        const last = pts[pts.length - 1];
        d += ` L ${last.x.toFixed(1)} ${last.y.toFixed(1)} L 400 110 Z`;
        return d;
      };

      setWavePath(buildSmoothPath(points));
      setCrestPath(buildSmoothPath(backPoints));

      if (dropletsRef.current.length > 0) {
        const nextDroplets = dropletsRef.current
          .map((d) => ({
            ...d,
            x: d.x + d.vx * (dt * 60),
            y: d.y + d.vy * (dt * 60),
            vy: d.vy + 0.18 * (dt * 60),
            r: d.r * (1 - dt * 0.2),
            life: d.life - dt * 0.85,
          }))
          .filter((d) => d.life > 0 && d.y < 92 && d.r > 1.5);

        dropletsRef.current = nextDroplets;
        setDroplets(nextDroplets);
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return (
    <div
      className="pointer-events-none absolute -top-[60px] left-0 right-0 h-[110px] overflow-visible"
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 400 110"
        preserveAspectRatio="none"
        className="w-full h-full overflow-visible"
      >
        <defs>
          <filter id="kindred-liquid-goo" x="-20%" y="-50%" width="140%" height="200%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="5.5" result="blur" />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9"
              result="goo"
            />
            <feComposite in="SourceGraphic" in2="goo" operator="atop" />
          </filter>
        </defs>

        {/* Secondary translucent liquid crest */}
        <path
          d={crestPath}
          fill={accentColor}
          opacity="0.54"
          style={{ transition: 'fill 420ms cubic-bezier(0.16, 1, 0.3, 1)' }}
        />

        {/* Primary gooey liquid wave + mercury splash droplets */}
        <g filter="url(#kindred-liquid-goo)">
          <path
            d={wavePath}
            fill={fillColor}
            style={{ transition: 'fill 420ms cubic-bezier(0.16, 1, 0.3, 1)' }}
          />
          {droplets.map((d, idx) => (
            <circle
              key={idx}
              cx={d.x}
              cy={d.y}
              r={d.r}
              fill={fillColor}
              style={{ transition: 'fill 420ms cubic-bezier(0.16, 1, 0.3, 1)' }}
            />
          ))}
          <path
            d={ROUNDED_BASE_PATH}
            fill={fillColor}
            style={{ transition: 'fill 420ms cubic-bezier(0.16, 1, 0.3, 1)' }}
          />
        </g>
      </svg>
    </div>
  );
};
