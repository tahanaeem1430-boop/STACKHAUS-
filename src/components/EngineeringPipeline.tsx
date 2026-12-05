import { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { buildDeliveryPipelineStages } from '../utils/siteLogic';
import { TiltCard } from './TiltCard';

export function EngineeringPipeline({
  theme,
  onRequestAudit,
}: {
  theme: 'dark' | 'light';
  onRequestAudit: () => void;
}) {
  const stages = useMemo(() => buildDeliveryPipelineStages(), []);
  const [activeIndex, setActiveIndex] = useState(1);
  const prefersReduced = useReducedMotion();
  const activeStage = stages[activeIndex] ?? stages[0];

  return (
    <div className="rounded-xl border border-black/10 dark:border-white/12 bg-white dark:bg-[#0D111A] p-6 sm:p-7">
      {/* Stepper Progress Beam */}
      <div className="hidden sm:block">
        <div className="relative h-1 w-full rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-[#2563EB] to-[#60A5FA]"
            initial={false}
            animate={{
              width: `${((activeIndex + 1) / stages.length) * 100}%`,
            }}
            transition={prefersReduced ? { duration: 0 } : { duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          />
        </div>
      </div>

      {/* 4 Clickable Stage Cards */}
      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stages.map((stage, idx) => {
          const isActive = idx === activeIndex;
          return (
            <TiltCard key={stage.id} maxDeg={5} darkSpotlight={theme === 'dark'}>
              <button
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-pressed={isActive}
                className={`flex h-full w-full flex-col justify-between rounded-xl border p-5 text-left transition-colors ${
                  isActive
                    ? 'border-[#2563EB] bg-[#EFF6FF] dark:bg-[#131C30]'
                    : 'border-black/10 dark:border-white/10 bg-[#F8F8F6] dark:bg-[#111622] hover:border-black/25 dark:hover:border-white/25'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-3 text-xs">
                    <span
                      className={`font-mono font-semibold ${
                        isActive ? 'text-[#1D4ED8] dark:text-[#60A5FA]' : 'text-[#64748B] dark:text-slate-400'
                      }`}
                    >
                      {stage.step}
                    </span>
                    <span className="font-mono text-[#64748B] dark:text-slate-400">
                      {stage.duration}
                    </span>
                  </div>
                  <h3 className="mt-3 font-display text-base font-bold text-[#0B0D12] dark:text-white">
                    {stage.title}
                  </h3>
                </div>

                <div className="mt-4 border-t border-black/10 dark:border-white/10 pt-3 font-mono text-xs text-[#475569] dark:text-slate-300">
                  {stage.outputMetric}
                </div>
              </button>
            </TiltCard>
          );
        })}
      </div>

      {/* Active Stage Specification Bar */}
      <motion.div
        key={activeStage.id}
        initial={prefersReduced ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
        className="mt-5 flex flex-col justify-between gap-5 rounded-xl border border-black/10 dark:border-white/12 bg-[#F8F8F6] dark:bg-[#111622] p-5 sm:flex-row sm:items-center"
      >
        <div className="max-w-3xl space-y-1.5">
          <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-[#1D4ED8] dark:text-[#60A5FA]">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            <span>
              Phase {activeStage.step} · {activeStage.duration}
            </span>
            <span className="text-slate-400">·</span>
            <span className="text-[#475569] dark:text-slate-300">{activeStage.stack}</span>
          </div>
          <p className="text-sm leading-relaxed text-[#334155] dark:text-slate-200">
            {activeStage.summary}
          </p>
        </div>

        <button
          type="button"
          onClick={onRequestAudit}
          className="inline-flex items-center gap-2 rounded-lg bg-[#1D4ED8] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#2563EB] whitespace-nowrap shrink-0"
        >
          <span>Start Phase 01 Audit</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </motion.div>
    </div>
  );
}
