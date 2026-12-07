'use client';

import React, { useState, useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';
import { FileSliders, Cog, Unlink } from 'lucide-react';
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

  // Auto-play stepper every 6 seconds
  useEffect(() => {
    if (isPlaying) {
      timerRef.current = setInterval(() => {
        setActiveTab((prev) => (prev === 3 ? 1 : prev + 1));
      }, 6000);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPlaying]);

  const handleTabSelect = (id: number) => {
    setActiveTab(id);
    setIsPlaying(false); // Pause auto-play on manual interaction
  };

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
        {/* Left Card: Text & Phase Info */}
        <div className="relative min-h-[420px]  border border-dashed border-zinc-800 bg-[#0B0B0B] p-8 md:p-12 flex flex-col justify-between overflow-hidden shadow-2xl group hover:border-zinc-700/80 transition-all duration-500 font-fira-code">
          <div className="absolute -top-40 -left-40 w-96 h-96 rounded-full bg-orange-500/5 blur-[120px] pointer-events-none group-hover:bg-orange-500/10 transition-all duration-500" />

          {/* Top Right Monospace Phase Badge */}
          <div className="flex justify-end items-center text-[10px] md:text-xs text-zinc-500 tracking-[0.15em] font-medium uppercase select-none">
            {PHASES[activeTab - 1].badge}
          </div>

          {/* Heading and Description */}
          <div className="mt-auto z-10">
            <h3 className="text-lg md:text-xl text-white font-medium mb-5 tracking-tight leading-[1.2] transition-all duration-300">
              {PHASES[activeTab - 1].leftTitle}
            </h3>
            <p className="font-mono text-zinc-400 text-xs md:text-[13px] leading-relaxed transition-all duration-300 max-w-lg">
              {PHASES[activeTab - 1].leftDesc}
            </p>
          </div>
        </div>

        {/* Right Card: Visualization Wrapper */}
        <div className="relative min-h-[420px] border-dashed border border-zinc-800/80 bg-[#0B0B0B] p-8 md:p-10 flex items-center justify-center overflow-hidden shadow-2xl transition-all duration-500 font-fira-code ">
          {/* Top Right Status Monospace Label */}
          <div className="absolute top-6 right-8 font-mono text-xs text-orange-500 font-semibold tracking-wider select-none flex items-center gap-2">
            <div className="size-2 shrink-0 animate-caret-blink bg-orange-500 rounded-full shadow-[0_0_8px_#f97316]" />
            {PHASES[activeTab - 1].rightStatus}
          </div>

          {/* Render Component-wise Visual */}
          <div className="w-full h-full pt-6 flex items-center justify-center min-h-[300px]">
            {renderVisual(activeTab)}
          </div>
        </div>
      </div>
    </>
  );
};

export default ProcessCards;
