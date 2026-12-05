import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, X } from 'lucide-react';
import type { StoryCaseStudy } from '../types/site';
import { TiltCard } from './TiltCard';

interface StoriesSectionProps {
  stories: StoryCaseStudy[];
  theme: 'dark' | 'light';
  onStartSimilarProject: (storyTitle: string) => void;
}

export function StoriesSection({ stories, theme, onStartSimilarProject }: StoriesSectionProps) {
  const [activeStory, setActiveStory] = useState<StoryCaseStudy | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  return (
    <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-[#1D4ED8] dark:text-[#60A5FA]">Our Stories</p>
          <h1
            className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0B0D12] dark:text-white sm:text-4xl"
            style={{ textWrap: 'balance' }}
          >
            Client Transformations Measured in Speed and Search Revenue
          </h1>
        </div>
        <p className="max-w-md text-sm leading-relaxed text-[#475569] dark:text-slate-300">
          Inspect how our engineering, D3 data systems, and Python SEO audits shipped measurable business outcomes.
        </p>
      </div>

      <div className="mt-9 grid grid-cols-1 gap-7 lg:grid-cols-3">
        {stories.map((story, index) => (
          <motion.div
            key={story.id}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: index * 0.06, ease: [0.16, 1, 0.3, 1] }}
          >
            <TiltCard maxDeg={5} darkSpotlight={theme === 'dark'}>
              <article className="group flex h-full flex-col justify-between overflow-hidden rounded-xl border border-black/10 dark:border-white/12 bg-white dark:bg-[#0D111A]">
                <div>
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#11151E]">
                    {!failedImages[story.id] && story.imageUrl ? (
                      <img
                        src={story.imageUrl}
                        alt={`${story.client} — ${story.title}`}
                        referrerPolicy="no-referrer"
                        onError={() => setFailedImages((prev) => ({ ...prev, [story.id]: true }))}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col justify-end bg-gradient-to-br from-[#161B26] to-[#0B0D12] p-6 text-white">
                        <p className="font-display text-xl font-bold">{story.client}</p>
                        <p className="text-xs text-slate-300">{story.industry}</p>
                      </div>
                    )}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0D12]/80 via-transparent to-transparent"
                    />
                    <div className="absolute inset-x-0 bottom-0 p-4 text-white">
                      <p className="font-display text-sm font-semibold tabular-nums">
                        {story.outcomeMetric}
                      </p>
                    </div>
                  </div>

                  <div className="p-6">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#475569] dark:text-slate-400">
                      <span className="font-medium text-[#0B0D12] dark:text-white">{story.client}</span>
                      <span aria-hidden="true">·</span>
                      <span>{story.industry}</span>
                      <span aria-hidden="true">·</span>
                      <span>{story.timeframe}</span>
                    </div>

                    <h2 className="mt-3 font-display text-xl font-bold leading-snug text-[#0B0D12] dark:text-white">
                      {story.title}
                    </h2>

                    <p className="mt-3 text-sm leading-relaxed text-[#334155] dark:text-slate-300">
                      {story.summary}
                    </p>
                  </div>
                </div>

                <div className="relative z-20 flex items-center justify-between gap-4 border-t border-black/10 dark:border-white/10 px-6 py-4">
                  <span className="font-mono text-xs text-[#64748B] dark:text-slate-400 truncate">
                    {story.techStack.join(' · ')}
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveStory(story)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D4ED8] dark:text-[#60A5FA] hover:underline whitespace-nowrap shrink-0"
                  >
                    <span>Read Story</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </article>
            </TiltCard>
          </motion.div>
        ))}
      </div>

      {/* Story Detail Modal */}
      <AnimatePresence>
        {activeStory && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-label={activeStory.title}
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setActiveStory(null)}
              className="fixed inset-0 bg-black/65"
            />
            <motion.div
              initial={{ opacity: 0, y: 16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-black/15 dark:border-white/15 bg-white dark:bg-[#0D111A] p-6 sm:p-8 text-[#0B0D12] dark:text-white shadow-2xl"
            >
              <div className="flex items-start justify-between gap-4 border-b border-black/10 dark:border-white/10 pb-4">
                <div>
                  <p className="text-xs font-medium text-[#1D4ED8] dark:text-[#60A5FA]">
                    {activeStory.client} · {activeStory.industry}
                  </p>
                  <h3 className="mt-1 font-display text-2xl font-bold">
                    {activeStory.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveStory(null)}
                  aria-label="Close story"
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-black/10 dark:border-white/15 hover:bg-black/5 dark:hover:bg-white/10"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="mt-5 rounded-lg bg-[#0B0D12] dark:bg-[#141A29] p-4 text-white">
                <p className="text-xs text-slate-400">Verified Outcome ({activeStory.timeframe})</p>
                <p className="mt-1 font-display text-xl font-bold tabular-nums">
                  {activeStory.outcomeMetric}
                </p>
              </div>

              <div className="mt-6 space-y-5 text-sm leading-relaxed text-[#334155] dark:text-slate-300">
                <div>
                  <h4 className="font-display text-base font-bold text-[#0B0D12] dark:text-white">
                    The Challenge
                  </h4>
                  <p className="mt-1.5">{activeStory.challenge}</p>
                </div>
                <div>
                  <h4 className="font-display text-base font-bold text-[#0B0D12] dark:text-white">
                    STACKHAUS Solution
                  </h4>
                  <p className="mt-1.5">{activeStory.solution}</p>
                </div>
                <div className="border-t border-black/10 dark:border-white/10 pt-4">
                  <p className="text-xs font-semibold text-[#0B0D12] dark:text-white">
                    Architecture Delivered
                  </p>
                  <p className="mt-1 font-mono text-xs text-[#475569] dark:text-slate-400">
                    {activeStory.techStack.join(' · ')}
                  </p>
                </div>
              </div>

              <div className="mt-7 flex flex-wrap items-center justify-end gap-3 border-t border-black/10 dark:border-white/10 pt-5">
                <button
                  type="button"
                  onClick={() => setActiveStory(null)}
                  className="rounded-lg border border-black/15 dark:border-white/15 px-4 py-2 text-sm font-medium hover:bg-black/5 dark:hover:bg-white/10"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const title = activeStory.title;
                    setActiveStory(null);
                    onStartSimilarProject(title);
                  }}
                  className="rounded-lg bg-[#1D4ED8] px-5 py-2 text-sm font-semibold text-white hover:bg-[#2563EB]"
                >
                  Request Similar Architecture
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
