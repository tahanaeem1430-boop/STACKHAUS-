import { useRef, useState, type ReactNode } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react';
import { computeTiltTransform } from '../utils/siteLogic';

interface TiltCardProps {
  children: ReactNode;
  className?: string;
  maxDeg?: number;
  darkSpotlight?: boolean;
}

export function TiltCard({
  children,
  className = '',
  maxDeg = 6,
  darkSpotlight = false,
}: TiltCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const [hovered, setHovered] = useState(false);

  const normX = useMotionValue(0);
  const normY = useMotionValue(0);

  const smoothX = useSpring(normX, { stiffness: 220, damping: 24, mass: 0.4 });
  const smoothY = useSpring(normY, { stiffness: 220, damping: 24, mass: 0.4 });

  const rotateX = useTransform(smoothY, (v) => computeTiltTransform(0, v, maxDeg).rotateX);
  const rotateY = useTransform(smoothX, (v) => computeTiltTransform(v, 0, maxDeg).rotateY);
  const glowPos = useTransform([smoothX, smoothY], ([x, y]: number[]) => {
    const t = computeTiltTransform(x, y, maxDeg);
    return `${t.glowX}% ${t.glowY}%`;
  });

  const spotlightBg = useTransform(glowPos, (pos) =>
    darkSpotlight
      ? `radial-gradient(360px circle at ${pos}, rgba(59, 130, 246, 0.22), transparent 68%)`
      : `radial-gradient(340px circle at ${pos}, rgba(29, 78, 216, 0.09), transparent 68%)`
  );

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReduced || e.pointerType === 'touch') return;
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    normX.set(Math.max(-1, Math.min(1, nx)));
    normY.set(Math.max(-1, Math.min(1, ny)));
  };

  const handlePointerLeave = () => {
    setHovered(false);
    normX.set(0);
    normY.set(0);
  };

  return (
    <div style={{ perspective: '1000px' }} className="h-full">
      <motion.div
        ref={cardRef}
        onPointerEnter={(e) => {
          if (e.pointerType !== 'touch') setHovered(true);
        }}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        style={
          prefersReduced
            ? undefined
            : {
                rotateX,
                rotateY,
                transformStyle: 'preserve-3d',
              }
        }
        className={`relative h-full will-change-transform ${className}`}
      >
        {!prefersReduced && (
          <motion.div
            aria-hidden="true"
            style={{
              background: spotlightBg,
              opacity: hovered ? 1 : 0,
            }}
            className="pointer-events-none absolute inset-0 z-10 rounded-[inherit] transition-opacity duration-200"
          />
        )}
        {children}
      </motion.div>
    </div>
  );
}
