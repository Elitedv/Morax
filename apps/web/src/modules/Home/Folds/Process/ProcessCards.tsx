'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/lib/utils';
import { FileSliders, Cog, Unlink, ArrowDown } from 'lucide-react';
import {
  InteractivePromptVisual,
  DynamicScaffoldingVisual,
  WorkspaceResolutionVisual,
} from './ProcessWireframes';

export {
  InteractivePromptVisual,
  DynamicScaffoldingVisual,
  WorkspaceResolutionVisual,
};

// Phase Data Interface for Morax
interface PhaseData {
  id: number;
  badge: string;
  tabLabel: string;
  icon: React.ReactNode;
  leftTitle: string;
  leftDesc: string;
  steps: string[];
  rightStatus: string;
}

const PHASES: PhaseData[] = [
  {
    id: 1,
    badge: '01-INTERACTIVE CONFIG',
    tabLabel: 'Workspace Config',
    icon: <FileSliders />,
    leftTitle: 'Define Your Monorepo Architecture',
    leftDesc:
      'Configure apps and shared packages interactively in seconds through a modern CLI.',
    steps: [
      'Define workspace & package manager',
      'Pick frontend (Next.js or Vite)',
      'Choose backend (Hono or Express)',
      'Toggle @packages/ui, db & auth',
    ],
    rightStatus: 'CONFIG ACTIVE',
  },
  {
    id: 2,
    badge: '02-DYNAMIC ORCHESTRATION',
    tabLabel: 'Scaffolding Engine',
    icon: <Cog />,
    leftTitle: 'Dynamic CLIs, Always Current Templates',
    leftDesc:
      'Dynamically executes official generators so your stack always runs the latest features.',
    steps: [
      'Invoke official upstream CLIs',
      'Configure Biome, Oxlint & Prettier',
      'Inject Husky & Lefthook git hooks',
      'Sync AGENTS.md & AI agent skills',
    ],
    rightStatus: 'ORCHESTRATING 58%',
  },
  {
    id: 3,
    badge: '03-WORKSPACE RESOLUTION',
    tabLabel: 'Automatic Linking',
    icon: <Unlink />,
    leftTitle: 'Zero-Configuration Symlinking & Bootstrapping',
    leftDesc:
      'Automatically injects workspace symlinks and bootstraps dependencies with zero manual setup.',
    steps: [
      'Generate pnpm-workspace.yaml',
      'Wire workspace:* symlinks',
      'Scope per-app .env validation',
      'Bootstrap Docker & deploy targets',
    ],
    rightStatus: 'BOOTSTRAPPED 100%',
  },
];

/* Helper function to resolve Visual component based on active index */
const renderVisual = (id: number) => {
  switch (id) {
    case 1:
      return <InteractivePromptVisual />;
    case 2:
      return <DynamicScaffoldingVisual />;
    case 3:
      return <WorkspaceResolutionVisual />;
    default:
      return null;
  }
};

/* Main ProcessCards Component holding all logic */
const ProcessCards = () => {
  const [activeTab, setActiveTab] = useState<number>(1);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Auto-play stepper every 5 seconds (1 -> 2 -> 3 -> 1)
  useEffect(() => {
    if (!isPlaying) return;
    timerRef.current = setInterval(() => {
      setActiveTab((prev) => (prev === 3 ? 1 : prev + 1));
    }, 5000);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPlaying, activeTab]);

  const handleTabSelect = (id: number) => {
    setActiveTab(id);
  };

  const currentPhase = PHASES[activeTab - 1];

  return (
    <>
      {/* Sleek Custom Stepper Menu */}
      <div className="max-w-2xl mx-auto mb-16 flex items-center justify-center gap-2 p-1 bg-zinc-950/60 border border-zinc-900 rounded-none shadow-inner">
        {PHASES.map((phase) => {
          const isActive = activeTab === phase.id;
          return (
            <button
              key={phase.id}
              onClick={() => handleTabSelect(phase.id)}
              className={cn(
                'relative flex-1 py-3 px-2 sm:px-4 font-mono text-[10px] sm:text-xs tracking-wider transition-all duration-300 select-none overflow-hidden outline-none flex flex-col md:flex-row items-center justify-center gap-1.5 md:gap-2 cursor-pointer',
                isActive
                  ? 'text-white font-medium bg-zinc-900 border border-zinc-800 shadow-md'
                  : 'text-zinc-400 hover:text-zinc-200 border border-transparent ',
              )}
            >
              {/* Highlight bar */}
              {isActive && (
                <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-8 h-0.5 bg-orange-500 rounded-full shadow-[0_0_8px_#f97316]"></span>
              )}
              <span className="text-orange-500 w-4 h-4 hidden md:flex items-center justify-center shrink-0">
                {phase.icon}
              </span>
              <span className="hidden md:inline mr-1 opacity-60">
                0{phase.id}
              </span>
              <span className="text-center font-sans text-[11px] sm:text-xs ">
                {phase.tabLabel}
              </span>
            </button>
          );
        })}
      </div>

      {/* Layout Grid */}
      <div
        className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-5xl mx-auto"
        onMouseEnter={() => setIsPlaying(false)}
        onMouseLeave={() => setIsPlaying(true)}
      >
        {/* Left Card: Connected Step Flow + Phase Info */}
        <div className="relative min-h-[460px] border border-dashed border-zinc-800 bg-[#0B0B0B] p-8 md:p-10 flex flex-col justify-between overflow-hidden shadow-2xl group hover:border-zinc-700/80 transition-colors duration-500 font-fira-code">
          {/* Warm orange ambient glow & subtle dot matrix */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(249,115,22,0.16),transparent_62%)] pointer-events-none" />
          <div
            className="absolute inset-x-0 top-0 h-56 opacity-25 pointer-events-none"
            style={{
              backgroundImage:
                'radial-gradient(rgba(249,115,22,0.45) 1px, transparent 1px)',
              backgroundSize: '14px 14px',
              maskImage:
                'linear-gradient(to bottom, rgba(0,0,0,1) 20%, rgba(0,0,0,0) 100%)',
              WebkitMaskImage:
                'linear-gradient(to bottom, rgba(0,0,0,1) 20%, rgba(0,0,0,0) 100%)',
            }}
          />

          {/* Top Row: Step Watermark */}
          <div className="relative z-10 flex items-center justify-start select-none">
            <span className="font-mono text-xs text-[#FF5A00] tracking-widest">
              0{currentPhase.id}
            </span>
          </div>

          {/* Center: Connected Vertical Pill Pipeline */}
          <div className="relative z-10 my-6 flex flex-col items-center">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentPhase.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                className="flex flex-col items-center w-full max-w-[310px] sm:max-w-[340px]"
              >
                {currentPhase.steps.map((step, idx) => (
                  <React.Fragment key={step}>
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{
                        type: 'spring',
                        stiffness: 380,
                        damping: 26,
                        delay: idx * 0.08,
                      }}
                      className="flex w-full items-center gap-2.5 px-4 py-2 rounded-full bg-[#FF5A00] border border-orange-400/60 shadow-[0_6px_22px_rgba(255,90,0,0.25)]"
                    >
                      <motion.span
                        initial={{ scale: 0.5, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{
                          type: 'spring',
                          stiffness: 500,
                          damping: 24,
                          delay: idx * 0.08 + 0.06,
                        }}
                        className="w-4 h-4 rounded-full bg-white text-black flex items-center justify-center shrink-0"
                      >
                        <svg
                          viewBox="0 0 12 12"
                          className="w-2.5 h-2.5"
                          fill="none"
                          aria-hidden="true"
                        >
                          <motion.path
                            d="M2.5 6.2L5 8.7L9.5 3.5"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            initial={{ pathLength: 0 }}
                            animate={{ pathLength: 1 }}
                            transition={{
                              duration: 0.25,
                              delay: idx * 0.08 + 0.14,
                              ease: 'easeOut',
                            }}
                          />
                        </svg>
                      </motion.span>
                      <span className="font-sans text-xs sm:text-[13px] font-medium text-black truncate">
                        {step}
                      </span>
                    </motion.div>

                    {/* Vertical connector line + tiny circular node between pills */}
                    {idx < currentPhase.steps.length - 1 && (
                      <motion.div
                        initial={{ opacity: 0, scaleY: 0.4 }}
                        animate={{ opacity: 1, scaleY: 1 }}
                        transition={{
                          duration: 0.2,
                          delay: idx * 0.08 + 0.1,
                        }}
                        className="flex flex-col items-center origin-top"
                      >
                        <div className="w-px h-2 bg-[#FF5A00]/60" />
                        <div className="w-3.5 h-3.5 rounded-full border border-[#FF5A00]/70 bg-[#160b05] flex items-center justify-center text-[#FF5A00]">
                          <ArrowDown className="w-2 h-2" strokeWidth={2.2} />
                        </div>
                        <div className="w-px h-2 bg-[#FF5A00]/60" />
                      </motion.div>
                    )}
                  </React.Fragment>
                ))}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Heading */}
          <div className="relative z-10 mt-auto">
            <h3 className="text-lg md:text-xl text-white font-medium tracking-tight leading-[1.2] transition-colors duration-300">
              {currentPhase.leftTitle}
            </h3>
          </div>
        </div>

        {/* Right Card: Visualization Wrapper */}
        <div className="relative min-h-[460px] border-dashed border border-zinc-800/80 bg-[#0B0B0B] p-6 md:p-8 flex items-center justify-center overflow-hidden shadow-2xl transition-all duration-500 font-fira-code ">
          {/* Top Right Status Monospace Label */}
          <div className="absolute top-6 right-8 font-mono text-xs text-orange-500 font-semibold tracking-wider select-none flex items-center gap-2">
            <div className="size-2 shrink-0 animate-caret-blink bg-orange-500 rounded-full shadow-[0_0_8px_#f97316]" />
            {currentPhase.rightStatus}
          </div>

          {/* Render Component-wise Visual */}
          <div className="w-full h-full pt-8 flex items-center justify-center min-h-[340px]">
            {renderVisual(activeTab)}
          </div>
        </div>
      </div>
    </>
  );
};

export default ProcessCards;
