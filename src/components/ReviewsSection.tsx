import { motion } from 'motion/react';
import { Star } from 'lucide-react';
import type { ClientReview } from '../types/site';
import { TiltCard } from './TiltCard';

interface ReviewsSectionProps {
  reviews: ClientReview[];
  theme: 'dark' | 'light';
}

export function ReviewsSection({ reviews, theme }: ReviewsSectionProps) {
  return (
    <div className="mx-auto max-w-[1320px] px-5 sm:px-8 mt-14 border-t border-black/10 dark:border-white/10 pt-12">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-[#1D4ED8] dark:text-[#60A5FA]">Client Reviews</p>
          <h2
            className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0B0D12] dark:text-white sm:text-4xl"
            style={{ textWrap: 'balance' }}
          >
            Verified Feedback From Technical Founders and Operators
          </h2>
        </div>
        <p className="max-w-md text-sm leading-relaxed text-[#475569] dark:text-slate-300">
          Every testimonial is tied to a shipped build, performance audit, or search growth engagement.
        </p>
      </div>

      <div className="mt-9 grid grid-cols-1 gap-6 md:grid-cols-2">
        {reviews.map((review, index) => (
          <motion.div
            key={review.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: index * 0.05, ease: [0.16, 1, 0.3, 1] }}
          >
            <TiltCard maxDeg={4} darkSpotlight={theme === 'dark'}>
              <article className="flex h-full flex-col justify-between rounded-xl border border-black/10 dark:border-white/12 bg-white dark:bg-[#0D111A] p-7">
                <div>
                  <div className="flex items-center justify-between gap-4 border-b border-black/10 dark:border-white/10 pb-4">
                    <div className="flex items-center gap-1" aria-label={`${review.rating} out of 5 stars`}>
                      {Array.from({ length: 5 }).map((_, starIdx) => (
                        <Star
                          key={`${review.id}-s-${starIdx}`}
                          className={`h-4 w-4 ${
                            starIdx < review.rating
                              ? 'fill-[#D97706] text-[#D97706]'
                              : 'text-slate-300 dark:text-slate-600'
                          }`}
                          aria-hidden="true"
                        />
                      ))}
                    </div>
                    <span className="text-xs font-medium text-[#475569] dark:text-slate-400">
                      {review.projectType}
                    </span>
                  </div>

                  <blockquote className="mt-5 text-base leading-relaxed text-[#0B0D12] dark:text-slate-100">
                    “{review.quote}”
                  </blockquote>
                </div>

                <div className="mt-6 flex flex-col gap-1 border-t border-black/10 dark:border-white/10 pt-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-sm font-semibold text-[#0B0D12] dark:text-white">
                      {review.authorName}
                    </p>
                    <p className="text-xs text-[#475569] dark:text-slate-400">
                      {review.role} · {review.company}
                    </p>
                  </div>
                  <p className="font-mono text-xs font-medium text-[#1D4ED8] dark:text-[#60A5FA] tabular-nums">
                    {review.outcome}
                  </p>
                </div>
              </article>
            </TiltCard>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
