import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { animate, stagger } from 'animejs';
import { useReducedMotion } from 'motion/react';
import { ArrowRight, Compass, Crosshair, Layers, Moon, Pause, Play, Smartphone, Sun } from 'lucide-react';
import type { HeroContent } from '../types/site';
import type { MotionSensorState } from '../hooks/useMotionSensor';
import { computeTiltTransform, type AppPage } from '../utils/siteLogic';
import { KineticFieldCanvas } from './KineticFieldCanvas';
import { StackhausThreeCanvas } from './StackhausThreeCanvas';
import { AnimatedCounter } from './AnimatedCounter';
import { TiltCard } from './TiltCard';

interface HeroParallaxProps {
  hero: HeroContent;
  sensor: MotionSensorState;
  theme: 'dark' | 'light';
  onToggleTheme: (next: 'dark' | 'light') => void;
  onNavigatePage: (page: AppPage) => void;
}

const QUICK_ROUTES: Array<{ page: AppPage; kicker: string; title: string; detail: string }> = [
  {
    page: 'services',
    kicker: 'Basic · Advanced · Premium',
    title: 'Packages & Capabilities',
    detail: 'Fixed-scope web builds from $1,450 with technical SEO and 21-day delivery milestones.',
  },
  {
    page: 'lab',
    kicker: 'Three.js · D3.js · Anime.js',
    title: 'Interactive Engineering Lab',
    detail: 'Inspect our live 3D monument, D3 tree telemetry, 6-month SEO velocity curve, and Anime harmonic grid.',
  },
  {
    page: 'work',
    kicker: 'Verified Outcomes',
    title: 'Our Stories & Client Reviews',
    detail: 'Real enterprise speed improvements, search revenue jumps, and client testimonials.',
  },
  {
    page: 'contact',
    kicker: 'Direct Proposal & WhatsApp',
    title: 'Start Your Project Brief',
    detail: 'Submit requirements into the Admin CMS or message us directly on WhatsApp.',
  },
];

export function HeroParallax({
  hero,
  sensor,
  theme,
  onToggleTheme,
  onNavigatePage,
}: HeroParallaxProps) {
  const scopeRef = useRef<HTMLElement>(null);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (prefersReduced || !scopeRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('.gsap-hero-stagger', {
        y: 14,
        duration: 0.42,
        stagger: 0.045,
        ease: 'power3.out',
        clearProps: 'transform',
      });
    }, scopeRef);

    const routeCards = scopeRef.current.querySelectorAll('.anime-route-card');
    if (routeCards.length) {
      animate(routeCards, {
        translateY: [10, 0],
        scale: [0.985, 1],
        duration: 420,
        delay: stagger(55, { start: 80 }),
        ease: 'outCubic',
      });
    }

    return () => ctx.revert();
  }, [prefersReduced]);

  const tilt = computeTiltTransform(
    sensor.enabled ? sensor.x : 0,
    sensor.enabled ? sensor.y : 0,
    6
  );

  return (
    <section
      ref={scopeRef}
      className="relative overflow-hidden bg-[#F8F8F6] dark:bg-[#07090E] text-[#0B0D12] dark:text-white transition-colors duration-200"
    >
      {/* Background 60fps pointer & sensor-driven architectural vector canvas */}
      <KineticFieldCanvas sensor={sensor} theme={theme} />

      <div className="relative z-10 mx-auto max-w-[1320px] px-5 pt-8 pb-12 sm:px-8 lg:pt-12 lg:pb-14">
        {/* Top Utility Strip: Dark/White Theme Switch + Live Motion Sensor Status */}
        <div className="gsap-hero-stagger mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-black/10 dark:border-white/10 pb-4">
          <div className="flex flex-wrap items-center gap-3 text-xs font-mono">
            <span className="text-[#1D4ED8] dark:text-[#60A5FA] font-medium">
              {hero.eyebrow}
            </span>
            <span aria-hidden="true" className="text-slate-400 dark:text-slate-600">
              ·
            </span>
            <span className="text-[#475569] dark:text-slate-300 tabular-nums">
              {!sensor.enabled
                ? 'Motion Sensor Paused'
                : sensor.source === 'gyro'
                ? `Gyroscope (${tilt.rotateY.toFixed(1)}°, ${tilt.rotateX.toFixed(1)}°)`
                : sensor.source === 'calibration'
                ? `Calibrating (${tilt.rotateY.toFixed(1)}°, ${tilt.rotateX.toFixed(1)}°)`
                : `3D Motion Sensor (${tilt.rotateY.toFixed(1)}°, ${tilt.rotateX.toFixed(1)}°)`}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Direct Dark / White Theme Switch */}
            <div
              role="group"
              aria-label="Theme switcher"
              className="inline-flex items-center rounded-lg border border-black/12 dark:border-white/15 bg-white dark:bg-[#101521] p-0.5"
            >
              <button
                type="button"
                onClick={() => onToggleTheme('dark')}
                aria-pressed={theme === 'dark'}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 font-mono text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                  theme === 'dark'
                    ? 'bg-[#1D4ED8] text-white'
                    : 'text-[#475569] dark:text-slate-300 hover:text-[#0B0D12] dark:hover:text-white'
                }`}
              >
                <Moon className="h-3 w-3" aria-hidden="true" />
                <span>Dark</span>
              </button>
              <button
                type="button"
                onClick={() => onToggleTheme('light')}
                aria-pressed={theme === 'light'}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 font-mono text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                  theme === 'light'
                    ? 'bg-[#0B0D12] text-white'
                    : 'text-[#475569] dark:text-slate-300 hover:text-[#0B0D12] dark:hover:text-white'
                }`}
              >
                <Sun className="h-3 w-3" aria-hidden="true" />
                <span>White</span>
              </button>
            </div>

            <button
              type="button"
              onClick={sensor.recalibrate}
              className="inline-flex items-center gap-1.5 rounded-lg border border-black/12 dark:border-white/15 bg-white dark:bg-[#101521] px-3 py-1.5 font-mono text-[11px] font-medium text-[#0B0D12] dark:text-slate-200 transition-colors hover:bg-black/5 dark:hover:bg-white/10 whitespace-nowrap shrink-0"
            >
              <Crosshair className="h-3 w-3 text-[#1D4ED8] dark:text-[#60A5FA]" aria-hidden="true" />
              <span>Pulse Sensor</span>
            </button>

            {sensor.gyroSupported && sensor.gyroPermission === 'prompt' && (
              <button
                type="button"
                onClick={() => void sensor.requestGyroPermission()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#3B82F6]/40 bg-[#1D4ED8]/15 px-3 py-1.5 font-mono text-[11px] font-medium text-[#1D4ED8] dark:text-[#93C5FD] hover:bg-[#1D4ED8]/25 whitespace-nowrap shrink-0"
              >
                <Smartphone className="h-3 w-3" aria-hidden="true" />
                <span>Enable Gyro</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => sensor.setEnabled(!sensor.enabled)}
              aria-label={sensor.enabled ? 'Pause motion sensor' : 'Resume motion sensor'}
              className="inline-flex items-center gap-1 rounded-lg border border-black/12 dark:border-white/15 bg-white dark:bg-[#101521] px-2.5 py-1.5 font-mono text-[11px] font-medium text-[#0B0D12] dark:text-slate-200 transition-colors hover:bg-black/5 dark:hover:bg-white/10 whitespace-nowrap shrink-0"
            >
              {sensor.enabled ? <Pause className="h-3 w-3" aria-hidden="true" /> : <Play className="h-3 w-3" aria-hidden="true" />}
              <span>{sensor.enabled ? 'Pause' : 'Resume'}</span>
            </button>
          </div>
        </div>

        {/* Hero Split Grid */}
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-10">
          {/* Left Copy Column */}
          <div className="flex flex-col justify-center lg:col-span-6">
            <h1
              className="gsap-hero-stagger font-display font-bold tracking-tight text-[#0B0D12] dark:text-white leading-[1.06]"
              style={{
                fontSize: 'clamp(2.25rem, 4vw, 3.65rem)',
                textWrap: 'balance',
              }}
            >
              {hero.headline}
            </h1>

            <p className="gsap-hero-stagger mt-5 max-w-xl text-base leading-relaxed text-[#334155] dark:text-slate-300 sm:text-lg">
              {hero.subheadline}
            </p>

            <p className="gsap-hero-stagger mt-4 font-mono text-xs text-[#475569] dark:text-slate-400">
              Three.js WebGL · D3.js · GSAP · Anime.js · Motion · Python SEO
            </p>

            <div className="gsap-hero-stagger mt-7 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={() => onNavigatePage('services')}
                className="inline-flex items-center gap-2.5 rounded-lg bg-[#1D4ED8] px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#2563EB] whitespace-nowrap shrink-0"
              >
                <span>{hero.primaryCtaLabel}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => onNavigatePage('lab')}
                className="inline-flex items-center gap-2 rounded-lg border border-black/15 dark:border-white/20 bg-white dark:bg-white/5 px-5 py-3.5 text-sm font-medium text-[#0B0D12] dark:text-slate-100 transition-colors hover:bg-black/5 dark:hover:bg-white/10 whitespace-nowrap shrink-0"
              >
                <Compass className="h-4 w-4 text-[#1D4ED8] dark:text-[#60A5FA]" aria-hidden="true" />
                <span>Open 3D & D3 Lab</span>
              </button>
            </div>
          </div>

          {/* Right Live Interactive Three.js 3D Stage */}
          <div className="gsap-hero-stagger lg:col-span-6">
            <StackhausThreeCanvas theme={theme} sensor={sensor} compact />
          </div>
        </div>

        {/* Full-Width 4-Column KPI Strip */}
        <div className="gsap-hero-stagger mt-10 grid grid-cols-2 gap-4 border-t border-black/10 dark:border-white/10 pt-7 lg:grid-cols-4 lg:gap-8">
          {hero.metrics.map((metric) => (
            <div key={metric.id} className="space-y-1">
              <div className="font-display text-2xl font-bold text-[#0B0D12] dark:text-white tabular-nums sm:text-3xl">
                <AnimatedCounter value={metric.value} />
              </div>
              <div className="text-sm font-medium text-[#0B0D12] dark:text-slate-200">
                {metric.label}
              </div>
              <div className="text-xs text-[#64748B] dark:text-slate-400">{metric.detail}</div>
            </div>
          ))}
        </div>

        {/* Dedicated Multi-Page Directory Cards (Eliminates Endless Vertical Scroll) */}
        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {QUICK_ROUTES.map((route) => (
            <div key={route.page} className="anime-route-card">
              <TiltCard maxDeg={5} darkSpotlight={theme === 'dark'}>
                <button
                  type="button"
                  onClick={() => onNavigatePage(route.page)}
                  className="flex h-full w-full flex-col justify-between rounded-xl border border-black/10 dark:border-white/12 bg-white dark:bg-[#0D111A] p-5 text-left transition-colors hover:border-[#1D4ED8] dark:hover:border-[#3B82F6]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs font-mono text-[#1D4ED8] dark:text-[#60A5FA]">
                      <span>{route.kicker}</span>
                      <Layers className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    </div>
                    <h2 className="mt-2.5 font-display text-lg font-bold text-[#0B0D12] dark:text-white">
                      {route.title}
                    </h2>
                    <p className="mt-2 text-xs leading-relaxed text-[#475569] dark:text-slate-400">
                      {route.detail}
                    </p>
                  </div>

                  <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D4ED8] dark:text-[#60A5FA]">
                    <span>Open Page</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </button>
              </TiltCard>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
