'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/lib/utils';
import { FileSliders, Cog, Unlink } from 'lucide-react';
import {
  InteractivePromptVisual,
  DynamicScaffoldingVisual,
  WorkspaceResolutionVisual,
} from './ProcessWireframes';
import {
  ProcessStackedCards,
  type StackedPhaseCard,
} from './ProcessStackedCards';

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
  cards: [StackedPhaseCard, StackedPhaseCard, StackedPhaseCard];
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
    cards: [
      { id: '01-stack', label: 'STACK', metric: '80%', icon: 'layers' },
      { id: '01-config', label: 'CONFIG', metric: '90%', icon: 'sliders' },
      {
        id: '01-ready',
        label: 'CLI READY',
        metric: '98%',
        delta: '12%',
        icon: 'workflow',
      },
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
    cards: [
      { id: '02-clis', label: 'CLIS', metric: '85%', icon: 'terminal' },
      { id: '02-lint', label: 'LINT', metric: '92%', icon: 'shield' },
      {
        id: '02-speed',
        label: 'SPEED GAIN',
        metric: '99%',
        delta: '14%',
        icon: 'cpu',
      },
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
    cards: [
      { id: '03-links', label: 'LINKS', metric: '88%', icon: 'link' },
      { id: '03-env', label: 'ENV', metric: '94%', icon: 'fileCode' },
      {
        id: '03-linked',
        label: 'LINKED',
        metric: '100%',
        delta: '8%',
        icon: 'rocket',
      },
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
        {/* Left Card: Layered Perspective Card Stack + Phase Info */}
        <div className="relative min-h-[460px] border border-dashed border-zinc-800 bg-[#0B0B0B] p-8 md:p-10 flex flex-col justify-between overflow-hidden shadow-2xl group hover:border-zinc-700/80 transition-colors duration-500 font-fira-code">
          {/* Warm orange ambient glow & subtle dot matrix */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(249,115,22,0.16),transparent_42%)] pointer-events-none" />
          <div
            className="absolute inset-x-0 top-0 h-88 opacity-28 pointer-events-none"
            style={{
              backgroundImage:
                'radial-gradient(rgba(249,115,22,0.45) 1px, transparent 1px)',
              backgroundSize: '14px 14px',
              maskImage:
                'linear-gradient(to bottom, rgba(0,0,0,1) 35%, rgba(0,0,0,0) 100%)',
              WebkitMaskImage:
                'linear-gradient(to bottom, rgba(0,0,0,1) 35%, rgba(0,0,0,0) 100%)',
            }}
          />

          {/* Top Row: Step Watermark */}
          <div className="relative z-10 flex items-center justify-start select-none">
            <span className="font-mono text-xs text-[#FF5A00] tracking-widest">
              0{currentPhase.id}
            </span>
          </div>

          {/* Center: 3-Layer Perspective Frosted Card Stack */}
          <div className="relative z-10 my-4 flex items-center justify-center">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentPhase.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
                className="flex items-center justify-center w-full"
              >
                <ProcessStackedCards cards={currentPhase.cards} />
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
