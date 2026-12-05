import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useReducedMotion } from 'motion/react';
import { ArrowRight, Check } from 'lucide-react';
import type { PackageTier, ServiceCapability } from '../types/site';
import { TiltCard } from './TiltCard';
import { EngineeringPipeline } from './EngineeringPipeline';

interface ServicesAndPackagesProps {
  capabilities: ServiceCapability[];
  packages: PackageTier[];
  selectedPackageName: string;
  theme: 'dark' | 'light';
  onSelectPackage: (pkg: PackageTier) => void;
  onRequestAudit: () => void;
}

type ServicesTab = 'capabilities' | 'pipeline';

export function ServicesAndPackages({
  capabilities,
  packages,
  selectedPackageName,
  theme,
  onSelectPackage,
  onRequestAudit,
}: ServicesAndPackagesProps) {
  const [secondaryTab, setSecondaryTab] = useState<ServicesTab>('capabilities');
  const scopeRef = useRef<HTMLElement>(null);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (prefersReduced || !scopeRef.current) return;
    const ctx = gsap.context(() => {
      gsap.from('.gsap-pkg-card', {
        y: 14,
        duration: 0.4,
        stagger: 0.06,
        ease: 'power3.out',
        clearProps: 'transform',
      });
    }, scopeRef);
    return () => ctx.revert();
  }, [prefersReduced]);

  return (
    <section
      ref={scopeRef}
      className="bg-[#F8F8F6] dark:bg-[#07090E] text-[#0B0D12] dark:text-white py-10 sm:py-14 transition-colors duration-200"
    >
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
        {/* Packages Top Band */}
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#1D4ED8] dark:text-[#60A5FA]">
              Transparent Packages
            </p>
            <h1
              className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0B0D12] dark:text-white sm:text-4xl"
              style={{ textWrap: 'balance' }}
            >
              Choose Your Development & SEO Package
            </h1>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[#475569] dark:text-slate-300">
            Basic, Advanced, and Premium builds are editable anytime from our Admin Panel and include mobile precision, clean HTML5, and measurable SEO engineering.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 items-stretch gap-6 lg:grid-cols-3">
          {packages.map((pkg) => {
            const isSelected = selectedPackageName === `${pkg.tier} — ${pkg.name}`;
            const isHighlightedDarkCard = pkg.highlighted;
            return (
              <div key={pkg.id} className="gsap-pkg-card">
                <TiltCard maxDeg={5.5} darkSpotlight={isHighlightedDarkCard || theme === 'dark'}>
                  <article
                    className={`flex h-full flex-col justify-between rounded-xl p-6 sm:p-7 ${
                      isHighlightedDarkCard
                        ? 'border border-[#2563EB] bg-[#0B0D12] dark:bg-[#11192B] text-white shadow-xl'
                        : 'border border-black/10 dark:border-white/12 bg-white dark:bg-[#0D111A] text-[#0B0D12] dark:text-slate-100'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-3 text-xs">
                        <span
                          className={`font-semibold tracking-wide ${
                            isHighlightedDarkCard
                              ? 'text-[#60A5FA]'
                              : 'text-[#1D4ED8] dark:text-[#60A5FA]'
                          }`}
                        >
                          {pkg.tier} Package
                        </span>
                        <span
                          className={
                            isHighlightedDarkCard
                              ? 'text-slate-300'
                              : 'text-[#475569] dark:text-slate-400'
                          }
                        >
                          {pkg.timeline}
                        </span>
                      </div>

                      <h2 className="mt-2.5 font-display text-2xl font-bold">{pkg.name}</h2>

                      <div className="mt-4 flex items-baseline gap-2 border-b pb-4 border-current/10">
                        <span className="font-display text-4xl font-bold tabular-nums">
                          {pkg.price}
                        </span>
                        <span
                          className={`text-xs ${
                            isHighlightedDarkCard
                              ? 'text-slate-300'
                              : 'text-[#475569] dark:text-slate-400'
                          }`}
                        >
                          {pkg.billingNote}
                        </span>
                      </div>

                      <p
                        className={`mt-4 text-sm leading-relaxed ${
                          isHighlightedDarkCard
                            ? 'text-slate-300'
                            : 'text-[#334155] dark:text-slate-300'
                        }`}
                      >
                        {pkg.description}
                      </p>

                      <ul className="mt-5 space-y-2.5">
                        {pkg.features.map((feature, fIdx) => (
                          <li key={`${pkg.id}-f-${fIdx}`} className="flex items-start gap-2.5 text-sm">
                            <Check
                              className={`mt-0.5 h-4 w-4 shrink-0 ${
                                isHighlightedDarkCard
                                  ? 'text-[#60A5FA]'
                                  : 'text-[#1D4ED8] dark:text-[#60A5FA]'
                              }`}
                              aria-hidden="true"
                            />
                            <span
                              className={
                                isHighlightedDarkCard
                                  ? 'text-slate-100'
                                  : 'text-[#1E293B] dark:text-slate-200'
                              }
                            >
                              {feature}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="relative z-20 mt-7 pt-3">
                      <button
                        type="button"
                        onClick={() => onSelectPackage(pkg)}
                        className={`flex w-full items-center justify-center gap-2 rounded-lg px-5 py-3 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                          isHighlightedDarkCard
                            ? 'bg-[#1D4ED8] text-white hover:bg-[#2563EB]'
                            : 'bg-[#0B0D12] dark:bg-white text-white dark:text-[#0B0D12] hover:bg-[#1E293B] dark:hover:bg-slate-200'
                        }`}
                      >
                        <span>{isSelected ? `Selected: ${pkg.tier}` : pkg.ctaLabel}</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </article>
                </TiltCard>
              </div>
            );
          })}
        </div>

        {/* Compact Switcher Between Core Capabilities & 21-Day Pipeline */}
        <div className="mt-12 border-t border-black/10 dark:border-white/10 pt-10">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-medium text-[#1D4ED8] dark:text-[#60A5FA]">
                Engineering Scope
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold text-[#0B0D12] dark:text-white">
                {secondaryTab === 'capabilities'
                  ? 'Core Technical Capabilities'
                  : '21-Day Interactive Delivery Pipeline'}
              </h2>
            </div>

            <div
              role="tablist"
              aria-label="Service details view"
              className="inline-flex w-fit rounded-lg border border-black/12 dark:border-white/15 bg-white dark:bg-[#0D111A] p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={secondaryTab === 'capabilities'}
                onClick={() => setSecondaryTab('capabilities')}
                className={`rounded-md px-3.5 py-2 font-mono text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  secondaryTab === 'capabilities'
                    ? 'bg-[#0B0D12] dark:bg-[#1D4ED8] text-white'
                    : 'text-[#475569] dark:text-slate-300 hover:text-[#0B0D12] dark:hover:text-white'
                }`}
              >
                Capabilities (01–04)
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={secondaryTab === 'pipeline'}
                onClick={() => setSecondaryTab('pipeline')}
                className={`rounded-md px-3.5 py-2 font-mono text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  secondaryTab === 'pipeline'
                    ? 'bg-[#0B0D12] dark:bg-[#1D4ED8] text-white'
                    : 'text-[#475569] dark:text-slate-300 hover:text-[#0B0D12] dark:hover:text-white'
                }`}
              >
                21-Day Pipeline
              </button>
            </div>
          </div>

          {secondaryTab === 'capabilities' ? (
            <div className="mt-7 grid grid-cols-1 gap-6 md:grid-cols-2">
              {capabilities.map((cap) => (
                <TiltCard key={cap.id} maxDeg={5} darkSpotlight={theme === 'dark'}>
                  <article className="flex h-full flex-col justify-between rounded-xl border border-black/10 dark:border-white/12 bg-white dark:bg-[#0D111A] p-6">
                    <div>
                      <div className="border-b border-black/10 dark:border-white/10 pb-3.5">
                        <h3 className="font-display text-xl font-bold text-[#0B0D12] dark:text-white">
                          {cap.number}. {cap.title}
                        </h3>
                      </div>
                      <p className="mt-4 text-sm leading-relaxed text-[#334155] dark:text-slate-300">
                        {cap.summary}
                      </p>
                    </div>
                    <div className="mt-5 border-t border-black/10 dark:border-white/10 pt-3.5 space-y-1.5">
                      <p className="text-xs font-medium text-[#0B0D12] dark:text-slate-100">
                        {cap.deliverable}
                      </p>
                      <p className="font-mono text-xs text-[#64748B] dark:text-slate-400">
                        {cap.stackTags.join(' · ')}
                      </p>
                    </div>
                  </article>
                </TiltCard>
              ))}
            </div>
          ) : (
            <div className="mt-7">
              <EngineeringPipeline theme={theme} onRequestAudit={onRequestAudit} />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
