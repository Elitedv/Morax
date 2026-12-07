'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/lib/utils';
import {
  Check,
  Terminal,
  Globe,
  Palette,
  Database,
  Server,
  FileSliders,
  Cog,
  Unlink,
} from 'lucide-react';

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

/* Component-wise Right Card Visuals for Morax */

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
  const [activeTab, setActiveTab] = useState<number>(1); // Default to Phase 2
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
          <div className="w-full h-full flex items-center justify-center min-h-[300px]">
            {renderVisual(activeTab)}
          </div>
        </div>
      </div>
    </>
  );
};

export default ProcessCards;

// 1. Interactive Config Visual (Phase 1 - Live Clack-Rail CLI Sequence)
export const InteractivePromptVisual = () => {
  const rows = [
    { key: 'workspace', val: 'my-app' },
    { key: 'web', val: 'Next.js + shadcn' },
    { key: 'server', val: 'Hono (Bun)' },
    { key: 'packages', val: '@packages/ui, @packages/db' },
  ];

  const [activeRow, setActiveRow] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setActiveRow((prev) => (prev + 1) % rows.length);
    }, 1400);
    return () => clearInterval(id);
  }, [rows.length]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="w-full max-w-sm select-none"
    >
      <div className="bg-[#060606] border border-zinc-800/90 border-dashed p-5 font-mono text-[11px] flex flex-col gap-3.5">
        <div className="flex items-center justify-between border-b border-zinc-900 pb-2.5 text-zinc-500">
          <span>
            <span className="text-orange-500">$</span> pnpm create morax
          </span>
          <span className="text-[10px] tracking-widest text-zinc-600">CLI</span>
        </div>

        <div className="flex flex-col gap-1.5">
          {rows.map((row, idx) => {
            const isActive = idx === activeRow;
            return (
              <motion.div
                key={row.key}
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.25, delay: idx * 0.06 }}
                className="relative flex items-center justify-between gap-3 px-2 py-1.5"
              >
                {isActive && (
                  <motion.div
                    layoutId="process-cli-active-row"
                    transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                    className="absolute inset-0 bg-orange-500/5 border border-orange-500/30 pointer-events-none"
                  />
                )}
                <div className="relative z-10 flex items-center gap-2 text-zinc-400">
                  <span
                    className={cn(
                      'text-[10px] transition-colors',
                      isActive ? 'text-orange-500' : 'text-zinc-600',
                    )}
                  >
                    {isActive ? '◆' : '◇'}
                  </span>
                  <span>{row.key}</span>
                </div>
                <span
                  className={cn(
                    'relative z-10 truncate transition-colors',
                    isActive ? 'text-orange-400' : 'text-zinc-200',
                  )}
                >
                  {row.val}
                  {isActive && (
                    <motion.span
                      animate={{ opacity: [1, 0.2, 1] }}
                      transition={{ duration: 0.9, repeat: Infinity }}
                      className="inline-block ml-1.5 w-1.5 h-1.5 rounded-full bg-orange-500 align-middle"
                    />
                  )}
                </span>
              </motion.div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
};

// 2. Dynamic Scaffolding Visual (Phase 2 - Orchestrator Turbine & Signal Flow)
export const DynamicScaffoldingVisual = () => {
  const commands = [
    {
      cmd: 'bunx create-next-app@latest',
      detail: 'Scaffolding Next.js App Router in apps/web...',
    },
    {
      cmd: 'bunx shadcn@latest init',
      detail: 'Installing Base UI preset & Tailwind CSS v4...',
    },
    {
      cmd: 'bunx skills add ...',
      detail: 'Syncing curated AI skills into .agents/skills...',
    },
  ];

  const [cmdIdx, setCmdIdx] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setCmdIdx((prev) => (prev + 1) % commands.length);
    }, 1800);
    return () => clearInterval(id);
  }, [commands.length]);

  const current = commands[cmdIdx];

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="w-full max-w-md flex items-center gap-3 select-none"
    >
      {/* Left Column: Terminal -> Pulse Wire -> Spinning Turbine */}
      <div className="flex flex-col items-center justify-between h-44 py-1 shrink-0">
        <div className="w-11 h-11 bg-orange-500/5 border border-orange-500/30 flex items-center justify-center text-orange-500">
          <Terminal className="w-5 h-5" />
        </div>

        <div className="w-px h-14 bg-zinc-800 relative overflow-hidden">
          <motion.span
            animate={{ y: [-16, 56] }}
            transition={{ duration: 1.2, repeat: Infinity, ease: 'linear' }}
            className="absolute left-0 w-px h-5 bg-orange-500 shadow-[0_0_8px_#f97316]"
          />
        </div>

        <div className="w-11 h-11 rounded-full bg-[#060606] border border-zinc-800 flex items-center justify-center">
          <motion.svg
            viewBox="0 0 100 100"
            className="w-8 h-8 text-zinc-300"
            fill="none"
            animate={{ rotate: 360 }}
            transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
          >
            <circle
              cx="50"
              cy="50"
              r="44"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeDasharray="6 6"
              className="opacity-25"
            />
            <circle cx="50" cy="50" r="6" fill="#f97316" />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
              <path
                key={angle}
                d="M50 20 C55 34, 45 44, 50 44 C45 44, 34 34, 50 20 Z"
                fill="currentColor"
                transform={`rotate(${angle} 50 50)`}
              />
            ))}
          </motion.svg>
        </div>
      </div>

      {/* Horizontal Signal Bridge */}
      <div className="w-10 h-px bg-zinc-800 relative self-end mb-6 overflow-hidden shrink-0">
        <motion.span
          animate={{ x: [-16, 40] }}
          transition={{ duration: 1.1, repeat: Infinity, ease: 'linear' }}
          className="absolute top-0 h-px w-5 bg-orange-500 shadow-[0_0_8px_#f97316]"
        />
      </div>

      {/* Right Column: Live Command Card */}
      <div className="flex-1 min-w-0 bg-[#060606] border border-zinc-800/90 border-dashed p-4 font-mono">
        <div className="flex items-center justify-between border-b border-zinc-900 pb-2 mb-3 text-[10px]">
          <span className="text-zinc-500">EXECUTING</span>
          <span className="text-orange-500 animate-pulse">LIVE</span>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={current.cmd}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            className="flex flex-col gap-1.5"
          >
            <span className="text-[11px] text-zinc-100 truncate">
              $ {current.cmd}
            </span>
            <p className="text-[11px] text-zinc-400 leading-relaxed">
              {current.detail}
            </p>
          </motion.div>
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

// 3. Workspace Resolution Visual (Phase 3 - Hub-and-Spoke Dependency Graph)
export const WorkspaceResolutionVisual = () => {
  const apps = [
    { icon: Globe, name: 'apps/web' },
    { icon: Server, name: 'apps/server' },
  ];
  const pkgs = [
    { icon: Palette, name: '@packages/ui' },
    { icon: Database, name: '@packages/db' },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="w-full max-w-md select-none"
    >
      <div className="bg-[#060606] border border-zinc-800/90 border-dashed p-5 font-mono text-[11px] flex flex-col gap-4">
        <div className="flex items-center justify-between border-b border-zinc-900 pb-2.5">
          <span className="text-zinc-400">pnpm-workspace.yaml</span>
          <span className="inline-flex items-center gap-1 text-[10px] text-orange-500">
            <Check className="w-3 h-3" />
            workspace:*
          </span>
        </div>

        <div className="grid grid-cols-[1fr_56px_1fr] items-center gap-1">
          {/* Left: Apps */}
          <div className="flex flex-col gap-3">
            {apps.map((app, i) => {
              const Icon = app.icon;
              return (
                <motion.div
                  key={app.name}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.25, delay: i * 0.08 }}
                  className="flex items-center gap-2 px-2.5 py-2 border border-zinc-800 bg-zinc-950/80 text-zinc-200"
                >
                  <Icon className="w-3.5 h-3.5 text-orange-500 shrink-0" />
                  <span className="truncate">{app.name}</span>
                </motion.div>
              );
            })}
          </div>

          {/* Center: Animated SVG Connectors */}
          <svg
            viewBox="0 0 56 88"
            className="w-full h-22 overflow-visible"
            fill="none"
          >
            <path
              d="M 0 20 C 28 20, 28 20, 56 20"
              stroke="#27272a"
              strokeWidth="1.25"
            />
            <path
              d="M 0 68 C 28 68, 28 68, 56 68"
              stroke="#27272a"
              strokeWidth="1.25"
            />
            <path
              d="M 0 20 C 28 20, 28 68, 56 68"
              stroke="#27272a"
              strokeWidth="1"
              strokeDasharray="3 3"
            />
            <motion.circle
              r="2.5"
              fill="#f97316"
              animate={{ cx: [0, 56], cy: [20, 20], opacity: [0, 1, 1, 0] }}
              transition={{ duration: 1.4, repeat: Infinity, ease: 'linear' }}
            />
            <motion.circle
              r="2.5"
              fill="#f97316"
              animate={{ cx: [0, 56], cy: [68, 68], opacity: [0, 1, 1, 0] }}
              transition={{
                duration: 1.4,
                delay: 0.5,
                repeat: Infinity,
                ease: 'linear',
              }}
            />
          </svg>

          {/* Right: Shared Packages */}
          <div className="flex flex-col gap-3">
            {pkgs.map((pkg, i) => {
              const Icon = pkg.icon;
              return (
                <motion.div
                  key={pkg.name}
                  initial={{ opacity: 0, x: 8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.25, delay: i * 0.08 }}
                  className="flex items-center gap-2 px-2.5 py-2 border border-orange-500/30 bg-orange-500/5 text-zinc-200"
                >
                  <Icon className="w-3.5 h-3.5 text-orange-500 shrink-0" />
                  <span className="truncate">{pkg.name}</span>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </motion.div>
  );
};
