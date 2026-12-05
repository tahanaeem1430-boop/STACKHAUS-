import { useEffect, useRef, useState } from 'react';
import { animate, stagger } from 'animejs';
import { useReducedMotion } from 'motion/react';
import { Sparkles } from 'lucide-react';

const MATRIX_ROWS = 4;
const MATRIX_COLS = 12;
const CELL_COUNT = MATRIX_ROWS * MATRIX_COLS;

export function AnimeHarmonicMatrix() {
  const gridRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const [pulseCount, setPulseCount] = useState(0);
  const [lastOrigin, setLastOrigin] = useState(18);

  const triggerRipple = (originIndex = 18) => {
    setLastOrigin(originIndex);
    if (prefersReduced || !gridRef.current) return;
    const cells = gridRef.current.querySelectorAll<HTMLButtonElement>('.anime-matrix-cell');
    if (!cells.length) return;

    animate(cells, {
      scale: [
        { to: 0.48, ease: 'outSine', duration: 170 },
        { to: 1.15, ease: 'inOutQuad', duration: 240 },
        { to: 1, ease: 'outElastic(1, .6)', duration: 400 },
      ],
      opacity: [
        { to: 0.4, duration: 150 },
        { to: 1, duration: 280 },
      ],
      delay: stagger(30, {
        grid: [MATRIX_COLS, MATRIX_ROWS],
        from: originIndex,
      }),
    });
  };

  useEffect(() => {
    if (prefersReduced) return;
    triggerRipple(lastOrigin);
  }, [prefersReduced, pulseCount]);

  return (
    <div className="rounded-xl border border-black/10 dark:border-white/12 bg-white dark:bg-[#0D111A] p-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-black/10 dark:border-white/10 pb-4">
        <div>
          <p className="font-mono text-xs text-[#1D4ED8] dark:text-[#60A5FA]">
            Anime.js v5 · Staggered Kinetic Lattice · Origin Node #{lastOrigin + 1}
          </p>
          <h3 className="mt-1 font-display text-xl font-bold text-[#0B0D12] dark:text-white">
            Click Any Vector Node to Propagate Harmonic Ripple
          </h3>
        </div>

        <button
          type="button"
          onClick={() => {
            setLastOrigin(Math.floor(Math.random() * CELL_COUNT));
            setPulseCount((c) => c + 1);
          }}
          className="inline-flex items-center gap-2 rounded-lg bg-[#1D4ED8] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#2563EB] whitespace-nowrap shrink-0"
        >
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Propagate Wave</span>
        </button>
      </div>

      <div
        ref={gridRef}
        className="mx-auto mt-5 grid max-w-4xl grid-cols-6 gap-2 sm:grid-cols-12 sm:gap-2.5"
        aria-label="Interactive Anime.js kinetic harmonic lattice"
      >
        {Array.from({ length: CELL_COUNT }).map((_, idx) => {
          const isOrigin = idx === lastOrigin;
          return (
            <button
              key={idx}
              type="button"
              onClick={() => triggerRipple(idx)}
              aria-label={`Trigger harmonic ripple from node ${idx + 1}`}
              className={`anime-matrix-cell aspect-[4/3] w-full rounded-md border transition-colors ${
                isOrigin
                  ? 'border-[#60A5FA] bg-[#1D4ED8] text-white'
                  : 'border-black/10 dark:border-white/10 bg-gradient-to-br from-[#DBEAFE] to-[#93C5FD] dark:from-[#162034] dark:to-[#1D4ED8]/65 hover:border-[#2563EB] dark:hover:border-[#60A5FA]'
              }`}
            />
          );
        })}
      </div>
    </div>
  );
}
