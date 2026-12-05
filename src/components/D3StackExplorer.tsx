import { useEffect, useMemo, useRef, useState } from 'react';
import * as d3 from 'd3';
import gsap from 'gsap';
import { motion, useReducedMotion } from 'motion/react';
import { Activity, Box, Layers, Sparkles } from 'lucide-react';
import type { MotionSensorState } from '../hooks/useMotionSensor';
import {
  buildSeoVelocityData,
  buildStackTreeData,
  computeTiltTransform,
  type SeoVelocityPoint,
  type StackTreeNode,
} from '../utils/siteLogic';
import { StackhausThreeCanvas } from './StackhausThreeCanvas';
import { AnimeHarmonicMatrix } from './AnimeHarmonicMatrix';

interface D3StackExplorerProps {
  sensor: MotionSensorState;
  theme: 'dark' | 'light';
}

type LabTab = 'tree' | 'velocity' | 'threejs' | 'animejs';

export function D3StackExplorer({ sensor, theme }: D3StackExplorerProps) {
  const prefersReduced = useReducedMotion();
  const [activeTab, setActiveTab] = useState<LabTab>('tree');
  const scopeRef = useRef<HTMLElement>(null);

  const rootData = useMemo(() => buildStackTreeData(), []);
  const velocityData = useMemo(() => buildSeoVelocityData(), []);
  const [selectedName, setSelectedName] = useState<string>('D3.js & Motion');
  const [selectedMonthIdx, setSelectedMonthIdx] = useState<number>(velocityData.length - 1);

  useEffect(() => {
    if (prefersReduced || !scopeRef.current) return;
    const ctx = gsap.context(() => {
      gsap.from('.gsap-lab-header', {
        y: 12,
        duration: 0.35,
        ease: 'power2.out',
        clearProps: 'transform',
      });
    }, scopeRef);
    return () => ctx.revert();
  }, [prefersReduced]);

  const treeLayout = useMemo(() => {
    const width = 720;
    const height = 400;
    const hierarchy = d3.hierarchy<StackTreeNode>(rootData);
    const d3Tree = d3.tree<StackTreeNode>().size([height - 64, width - 310]);
    const root = d3Tree(hierarchy);

    const nodes = root.descendants();
    const links = root.links();

    const linkGen = d3
      .linkHorizontal<d3.HierarchyPointLink<StackTreeNode>, d3.HierarchyPointNode<StackTreeNode>>()
      .x((d) => d.y + 138)
      .y((d) => d.x + 32);

    return {
      width,
      height,
      nodes,
      links: links.map((link) => ({
        id: `${link.source.data.name}-${link.target.data.name}`,
        sourceName: link.source.data.name,
        targetName: link.target.data.name,
        path: linkGen(link) ?? '',
      })),
    };
  }, [rootData]);

  const splineLayout = useMemo(() => {
    const width = 720;
    const height = 380;
    const margin = { top: 28, right: 32, bottom: 44, left: 56 };
    const innerW = width - margin.left - margin.right;
    const innerH = height - margin.top - margin.bottom;

    const xScale = d3
      .scalePoint<string>()
      .domain(velocityData.map((d) => d.month))
      .range([0, innerW])
      .padding(0.2);

    const yScale = d3.scaleLinear().domain([80, 320]).range([innerH, 0]);

    const stackArea = d3
      .area<SeoVelocityPoint>()
      .x((d) => xScale(d.month) ?? 0)
      .y0(innerH)
      .y1((d) => yScale(d.stackhausTraffic))
      .curve(d3.curveMonotoneX);

    const stackLine = d3
      .line<SeoVelocityPoint>()
      .x((d) => xScale(d.month) ?? 0)
      .y((d) => yScale(d.stackhausTraffic))
      .curve(d3.curveMonotoneX);

    const legacyLine = d3
      .line<SeoVelocityPoint>()
      .x((d) => xScale(d.month) ?? 0)
      .y((d) => yScale(d.legacyTraffic))
      .curve(d3.curveMonotoneX);

    const yTicks = [100, 150, 200, 250, 300];

    return {
      width,
      height,
      margin,
      innerW,
      innerH,
      xScale,
      yScale,
      yTicks,
      stackAreaPath: stackArea(velocityData) ?? '',
      stackLinePath: stackLine(velocityData) ?? '',
      legacyLinePath: legacyLine(velocityData) ?? '',
      points: velocityData.map((d, idx) => ({
        ...d,
        idx,
        cx: xScale(d.month) ?? 0,
        cyStack: yScale(d.stackhausTraffic),
        cyLegacy: yScale(d.legacyTraffic),
      })),
    };
  }, [velocityData]);

  const activeNode = useMemo(() => {
    const found = treeLayout.nodes.find((n) => n.data.name === selectedName);
    return found?.data ?? rootData;
  }, [treeLayout.nodes, rootData, selectedName]);

  const activeVelocityPoint = velocityData[selectedMonthIdx] ?? velocityData[velocityData.length - 1];

  const tilt = computeTiltTransform(
    sensor.enabled ? sensor.x : 0,
    sensor.enabled ? sensor.y : 0,
    3.5
  );

  return (
    <section
      ref={scopeRef}
      className="bg-[#F8F8F6] dark:bg-[#07090E] text-[#0B0D12] dark:text-white py-10 sm:py-14 transition-colors duration-200"
    >
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
        <div className="gsap-lab-header flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#1D4ED8] dark:text-[#60A5FA]">
              Interactive Engineering Workbench
            </p>
            <h1
              className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0B0D12] dark:text-white sm:text-4xl"
              style={{ textWrap: 'balance' }}
            >
              D3.js, Three.js WebGL, GSAP & Anime.js Kinetic Lab
            </h1>
          </div>

          {/* 4-Tab Interactive Workbench Switcher */}
          <div
            role="tablist"
            aria-label="Engineering workbench visualization tabs"
            className="flex flex-wrap items-center gap-1 rounded-lg border border-black/12 dark:border-white/15 bg-white dark:bg-[#0D111A] p-1 w-fit"
          >
            {[
              { id: 'tree' as LabTab, label: 'D3 Stack Tree' },
              { id: 'velocity' as LabTab, label: 'D3 SEO Velocity' },
              { id: 'threejs' as LabTab, label: 'Three.js 3D Studio' },
              { id: 'animejs' as LabTab, label: 'Anime.js Wave' },
            ].map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(tab.id)}
                  className={`rounded-md px-3 py-2 font-mono text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#1D4ED8] text-white'
                      : 'text-[#475569] dark:text-slate-300 hover:text-[#0B0D12] dark:hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Tab Panel Content */}
        {activeTab === 'threejs' ? (
          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 items-stretch">
            <div className="lg:col-span-8">
              <StackhausThreeCanvas theme={theme} sensor={sensor} />
            </div>
            <div className="lg:col-span-4 flex flex-col justify-between rounded-xl border border-black/10 dark:border-white/12 bg-white dark:bg-[#0D111A] p-6">
              <div>
                <div className="flex items-center gap-2 border-b border-black/10 dark:border-white/10 pb-3 text-xs font-mono text-[#1D4ED8] dark:text-[#60A5FA]">
                  <Box className="h-4 w-4" aria-hidden="true" />
                  <span>Three.js r187 · RoomEnvironment PBR</span>
                </div>
                <h2 className="mt-4 font-display text-2xl font-bold">
                  Real-Time Procedural Assembly
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#475569] dark:text-slate-300">
                  Built with physical transmissive glass, brushed anodized metals, OrbitControls, raycast node hovering, and hardware-guarded rendering coupled to your live pointer and gyroscope sensor.
                </p>
                <ul className="mt-5 space-y-2.5 border-t border-black/10 dark:border-white/10 pt-4 text-sm text-[#334155] dark:text-slate-300">
                  <li>· Use the Explode slider inside the 3D dock to separate chassis layers</li>
                  <li>· Switch Obsidian, Cobalt, or Platinum material finishes live</li>
                  <li>· Drag to orbit or snap camera presets (Orbit, Aerial, Macro)</li>
                </ul>
              </div>
              <p className="mt-6 border-t border-black/10 dark:border-white/10 pt-3 font-mono text-xs text-[#64748B] dark:text-slate-400">
                Syncs automatically with Dark & White theme
              </p>
            </div>
          </div>
        ) : activeTab === 'animejs' ? (
          <div className="mt-8 space-y-6">
            <AnimeHarmonicMatrix />
            <div className="rounded-xl border border-black/10 dark:border-white/12 bg-white dark:bg-[#0D111A] p-6 text-sm text-[#475569] dark:text-slate-300 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <Sparkles className="h-4 w-4 text-[#1D4ED8] dark:text-[#60A5FA]" aria-hidden="true" />
                <span>
                  Powered by Anime.js v5 grid staggering and elastic spring easing across 48 interactive vector cells.
                </span>
              </div>
              <span className="font-mono text-xs text-[#1D4ED8] dark:text-[#60A5FA]">
                Click any cell to emit a directional spring wave
              </span>
            </div>
          </div>
        ) : (
          <div
            className="mt-8 grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12"
            style={{ perspective: '1200px' }}
          >
            {/* Left Interactive D3 SVG Canvas */}
            <motion.div
              style={
                prefersReduced
                  ? undefined
                  : {
                      rotateX: tilt.rotateX,
                      rotateY: tilt.rotateY,
                      transformStyle: 'preserve-3d',
                    }
              }
              className="lg:col-span-7 overflow-hidden rounded-xl border border-black/12 dark:border-white/15 bg-[#0B0D12] p-4 sm:p-6 shadow-xl will-change-transform"
            >
              {activeTab === 'tree' ? (
                <>
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                    <span className="font-mono">d3.tree() · Animated Signal Flow</span>
                    <span>Click any node to inspect stack deliverables</span>
                  </div>

                  <div className="w-full overflow-x-auto">
                    <svg
                      viewBox={`0 0 ${treeLayout.width} ${treeLayout.height}`}
                      className="h-auto w-full min-w-[540px]"
                      role="img"
                      aria-label="Interactive D3.js technology stack architecture tree"
                    >
                      <g>
                        {treeLayout.links.map((link) => {
                          const isHighlighted =
                            link.targetName === selectedName || link.sourceName === selectedName;
                          return (
                            <g key={link.id}>
                              <path
                                d={link.path}
                                fill="none"
                                stroke={isHighlighted ? 'rgba(59,130,246,0.35)' : 'rgba(148,163,184,0.24)'}
                                strokeWidth={isHighlighted ? 2.6 : 1.4}
                              />
                              {isHighlighted && (
                                <path
                                  d={link.path}
                                  fill="none"
                                  stroke="#60A5FA"
                                  strokeWidth={2.4}
                                  className="animate-stackhaus-flow"
                                />
                              )}
                            </g>
                          );
                        })}

                        {treeLayout.nodes.map((node) => {
                          const cx = node.y + 138;
                          const cy = node.x + 32;
                          const isSelected = node.data.name === selectedName;
                          return (
                            <g
                              key={node.data.name}
                              transform={`translate(${cx}, ${cy})`}
                              onClick={() => setSelectedName(node.data.name)}
                              className="cursor-pointer"
                            >
                              {isSelected && (
                                <circle
                                  r={15}
                                  fill="rgba(59, 130, 246, 0.18)"
                                  stroke="rgba(96, 165, 250, 0.45)"
                                  strokeWidth={1}
                                />
                              )}
                              <circle
                                r={isSelected ? 10 : 7}
                                fill={isSelected ? '#2563EB' : '#1E293B'}
                                stroke={isSelected ? '#93C5FD' : '#64748B'}
                                strokeWidth={2}
                              />
                              <text
                                x={node.children ? -16 : 16}
                                y={4}
                                textAnchor={node.children ? 'end' : 'start'}
                                className="font-mono text-[12px]"
                                fill={isSelected ? '#FFFFFF' : '#CBD5E1'}
                                fontWeight={isSelected ? 600 : 400}
                              >
                                {node.data.name}
                              </text>
                            </g>
                          );
                        })}
                      </g>
                    </svg>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2 border-t border-white/10 pt-4">
                    {treeLayout.nodes.map((node) => {
                      const active = node.data.name === selectedName;
                      return (
                        <button
                          key={node.data.name}
                          type="button"
                          onClick={() => setSelectedName(node.data.name)}
                          className={`rounded-md px-3 py-1.5 font-mono text-xs transition-colors whitespace-nowrap shrink-0 ${
                            active
                              ? 'bg-[#1D4ED8] text-white'
                              : 'bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white'
                          }`}
                        >
                          {node.data.name}
                        </button>
                      );
                    })}
                  </div>
                </>
              ) : (
                <>
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                    <span className="font-mono">d3.area() & d3.scaleLinear() · 6-Month SEO Velocity</span>
                    <span className="font-mono text-slate-300">
                      Blue: STACKHAUS · Slate: Legacy Baseline
                    </span>
                  </div>

                  <div className="w-full overflow-x-auto">
                    <svg
                      viewBox={`0 0 ${splineLayout.width} ${splineLayout.height}`}
                      className="h-auto w-full min-w-[540px]"
                      role="img"
                      aria-label="D3 SEO velocity curve comparing STACKHAUS organic growth against legacy baseline"
                    >
                      <defs>
                        <linearGradient id="stackhausVelocityFill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.42" />
                          <stop offset="100%" stopColor="#3B82F6" stopOpacity="0.02" />
                        </linearGradient>
                      </defs>

                      <g transform={`translate(${splineLayout.margin.left}, ${splineLayout.margin.top})`}>
                        {splineLayout.yTicks.map((tick) => {
                          const ty = splineLayout.yScale(tick);
                          return (
                            <g key={tick} transform={`translate(0, ${ty})`}>
                              <line
                                x1={0}
                                x2={splineLayout.innerW}
                                stroke="rgba(148,163,184,0.16)"
                                strokeDasharray="3 4"
                              />
                              <text
                                x={-12}
                                y={4}
                                textAnchor="end"
                                fill="#94A3B8"
                                className="font-mono text-[11px]"
                              >
                                {tick}
                              </text>
                            </g>
                          );
                        })}

                        <path d={splineLayout.stackAreaPath} fill="url(#stackhausVelocityFill)" />
                        <path
                          d={splineLayout.legacyLinePath}
                          fill="none"
                          stroke="#64748B"
                          strokeWidth={2}
                          strokeDasharray="5 5"
                        />
                        <path
                          d={splineLayout.stackLinePath}
                          fill="none"
                          stroke="#3B82F6"
                          strokeWidth={3}
                        />

                        {splineLayout.points[selectedMonthIdx] && (
                          <line
                            x1={splineLayout.points[selectedMonthIdx].cx}
                            x2={splineLayout.points[selectedMonthIdx].cx}
                            y1={0}
                            y2={splineLayout.innerH}
                            stroke="rgba(147, 197, 253, 0.45)"
                            strokeWidth={1.5}
                          />
                        )}

                        {splineLayout.points.map((pt) => {
                          const isSelected = pt.idx === selectedMonthIdx;
                          return (
                            <g
                              key={pt.month}
                              onMouseEnter={() => setSelectedMonthIdx(pt.idx)}
                              onClick={() => setSelectedMonthIdx(pt.idx)}
                              className="cursor-pointer"
                            >
                              <rect
                                x={pt.cx - 28}
                                y={0}
                                width={56}
                                height={splineLayout.innerH}
                                fill="transparent"
                              />
                              <circle
                                cx={pt.cx}
                                cy={pt.cyLegacy}
                                r={isSelected ? 5.5 : 4}
                                fill="#1E293B"
                                stroke="#94A3B8"
                                strokeWidth={1.5}
                              />
                              {isSelected && (
                                <circle
                                  cx={pt.cx}
                                  cy={pt.cyStack}
                                  r={12}
                                  fill="rgba(59, 130, 246, 0.25)"
                                />
                              )}
                              <circle
                                cx={pt.cx}
                                cy={pt.cyStack}
                                r={isSelected ? 7 : 5}
                                fill={isSelected ? '#60A5FA' : '#2563EB'}
                                stroke="#FFFFFF"
                                strokeWidth={2}
                              />
                              <text
                                x={pt.cx}
                                y={splineLayout.innerH + 26}
                                textAnchor="middle"
                                fill={isSelected ? '#FFFFFF' : '#94A3B8'}
                                fontWeight={isSelected ? 600 : 400}
                                className="font-mono text-[12px]"
                              >
                                {pt.month}
                              </text>
                            </g>
                          );
                        })}
                      </g>
                    </svg>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2 border-t border-white/10 pt-4">
                    {velocityData.map((pt, idx) => {
                      const active = idx === selectedMonthIdx;
                      return (
                        <button
                          key={pt.month}
                          type="button"
                          onClick={() => setSelectedMonthIdx(idx)}
                          className={`rounded-md px-3 py-1.5 font-mono text-xs transition-colors whitespace-nowrap shrink-0 ${
                            active
                              ? 'bg-[#1D4ED8] text-white'
                              : 'bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white'
                          }`}
                        >
                          {pt.month}
                        </button>
                      );
                    })}
                  </div>
                </>
              )}
            </motion.div>

            {/* Right Specification Card synced to active D3 mode */}
            <div className="lg:col-span-5 flex flex-col justify-between rounded-xl border border-black/10 dark:border-white/12 bg-white dark:bg-[#0D111A] p-6 sm:p-8">
              {activeTab === 'tree' ? (
                <>
                  <div>
                    <div className="flex items-center justify-between gap-4 border-b border-black/10 dark:border-white/10 pb-4">
                      <div className="flex items-center gap-2.5">
                        <Layers className="h-4 w-4 text-[#1D4ED8] dark:text-[#60A5FA]" aria-hidden="true" />
                        <span className="text-xs font-medium text-[#475569] dark:text-slate-400">
                          {activeNode.category}
                        </span>
                      </div>
                      <span className="font-mono text-xs font-medium text-[#1D4ED8] dark:text-[#60A5FA] tabular-nums">
                        {activeNode.metric}
                      </span>
                    </div>

                    <h2 className="mt-5 font-display text-2xl font-bold text-[#0B0D12] dark:text-white">
                      {activeNode.name}
                    </h2>

                    <p className="mt-3 text-sm leading-relaxed text-[#334155] dark:text-slate-300">
                      {activeNode.summary}
                    </p>

                    <div className="mt-6">
                      <p className="text-xs font-semibold text-[#0B0D12] dark:text-slate-200">
                        Engineering Deliverables
                      </p>
                      <ul className="mt-3 space-y-2.5 border-t border-black/10 dark:border-white/10 pt-3">
                        {activeNode.deliverables.map((item) => (
                          <li key={item} className="flex items-start gap-3 text-sm text-[#334155] dark:text-slate-300">
                            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#1D4ED8] dark:bg-[#60A5FA]" aria-hidden="true" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="mt-8 border-t border-black/10 dark:border-white/10 pt-4 text-xs text-[#64748B] dark:text-slate-400">
                    Interactive D3.js hierarchy · Click any node or switch tabs to explore 3D & Anime.js
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <div className="flex items-center justify-between gap-4 border-b border-black/10 dark:border-white/10 pb-4">
                      <div className="flex items-center gap-2.5">
                        <Activity className="h-4 w-4 text-[#1D4ED8] dark:text-[#60A5FA]" aria-hidden="true" />
                        <span className="text-xs font-medium text-[#475569] dark:text-slate-400">
                          D3 Telemetry Inspector
                        </span>
                      </div>
                      <span className="font-mono text-xs font-medium text-[#1D4ED8] dark:text-[#60A5FA] tabular-nums">
                        {activeVelocityPoint.month} Checkpoint
                      </span>
                    </div>

                    <h2 className="mt-5 font-display text-2xl font-bold text-[#0B0D12] dark:text-white">
                      {activeVelocityPoint.label}
                    </h2>

                    <div className="mt-6 grid grid-cols-2 gap-4">
                      <div className="rounded-lg border border-black/10 dark:border-white/10 bg-[#F8F8F6] dark:bg-[#121724] p-4">
                        <p className="text-xs text-[#475569] dark:text-slate-400">
                          STACKHAUS Organic Index
                        </p>
                        <p className="mt-1 font-display text-2xl font-bold text-[#1D4ED8] dark:text-[#60A5FA] tabular-nums">
                          {activeVelocityPoint.stackhausTraffic}
                        </p>
                        <p className="mt-1 font-mono text-xs text-[#64748B] dark:text-slate-400 tabular-nums">
                          +{activeVelocityPoint.stackhausTraffic - activeVelocityPoint.legacyTraffic} pts vs baseline
                        </p>
                      </div>

                      <div className="rounded-lg border border-black/10 dark:border-white/10 bg-[#F8F8F6] dark:bg-[#121724] p-4">
                        <p className="text-xs text-[#475569] dark:text-slate-400">
                          Median Load Speed (LCP)
                        </p>
                        <p className="mt-1 font-display text-2xl font-bold text-[#0B0D12] dark:text-white tabular-nums">
                          {(activeVelocityPoint.stackhausLcpMs / 1000).toFixed(2)}s
                        </p>
                        <p className="mt-1 font-mono text-xs text-[#64748B] dark:text-slate-400 tabular-nums">
                          Legacy {(activeVelocityPoint.legacyLcpMs / 1000).toFixed(2)}s
                        </p>
                      </div>
                    </div>

                    <p className="mt-5 text-sm leading-relaxed text-[#334155] dark:text-slate-300">
                      Combining motion-first React rendering with Python technical SEO automation compounds organic traffic growth while compressing Largest Contentful Paint under 0.8 seconds.
                    </p>
                  </div>

                  <div className="mt-8 border-t border-black/10 dark:border-white/10 pt-4 text-xs text-[#64748B] dark:text-slate-400">
                    Hover or select M1–M6 points inside the D3 chart to compare indexation growth
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
