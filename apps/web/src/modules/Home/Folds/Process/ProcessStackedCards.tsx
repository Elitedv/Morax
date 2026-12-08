'use client';

import React from 'react';
import { motion } from 'motion/react';
import {
  SlidersHorizontal,
  Layers,
  Workflow,
  Terminal,
  ShieldCheck,
  Cpu,
  Link2,
  FileCode2,
  Rocket,
  ArrowUp,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export type PhaseCardIconName =
  | 'sliders'
  | 'layers'
  | 'workflow'
  | 'terminal'
  | 'shield'
  | 'cpu'
  | 'link'
  | 'fileCode'
  | 'rocket';

export interface StackedPhaseCard {
  id: string;
  label: string;
  metric: string;
  delta?: string;
  icon: PhaseCardIconName;
}

const ICONS: Record<PhaseCardIconName, React.ReactNode> = {
  sliders: <SlidersHorizontal className="w-4 h-4" strokeWidth={2} />,
  layers: <Layers className="w-4 h-4" strokeWidth={2} />,
  workflow: <Workflow className="w-4 h-4" strokeWidth={2} />,
  terminal: <Terminal className="w-4 h-4" strokeWidth={2} />,
  shield: <ShieldCheck className="w-4 h-4" strokeWidth={2} />,
  cpu: <Cpu className="w-4 h-4" strokeWidth={2} />,
  link: <Link2 className="w-4 h-4" strokeWidth={2} />,
  fileCode: <FileCode2 className="w-4 h-4" strokeWidth={2} />,
  rocket: <Rocket className="w-4 h-4" strokeWidth={2} />,
};

interface LayerStyle {
  x: number;
  y: number;
  zIndex: number;
  surfaceClass: string;
  badgeClass: string;
  labelClass: string;
}

const LAYER_STYLES: readonly [LayerStyle, LayerStyle, LayerStyle] = [
  {
    x: -58,
    y: -18,
    zIndex: 10,
    surfaceClass:
      'bg-[#7c260a]/85 backdrop-blur-sm border border-[#c2410c]/30 shadow-[0_14px_34px_rgba(0,0,0,0.45)]',
    badgeClass: 'bg-[#ffe4d6]/95 text-zinc-950',
    labelClass: 'text-zinc-950/75',
  },
  {
    x: 0,
    y: 0,
    zIndex: 20,
    surfaceClass:
      'bg-[#f24c00]/95 backdrop-blur-sm border border-orange-300/35 shadow-[0_18px_40px_rgba(0,0,0,0.52)]',
    badgeClass: 'bg-[#ffe4d6]/95 text-zinc-950',
    labelClass: 'text-zinc-950/75',
  },
  {
    x: 58,
    y: 18,
    zIndex: 30,
    surfaceClass:
      'bg-white/82 backdrop-blur-xl border border-white/60 shadow-[0_22px_50px_rgba(0,0,0,0.6)]',
    badgeClass: 'bg-[#ffe4d6]/75 text-zinc-950',
    labelClass: 'text-zinc-950/65',
  },
];

interface ProcessStackedCardsProps {
  cards: [StackedPhaseCard, StackedPhaseCard, StackedPhaseCard];
}

/**
 * Renders the 3 angled layered frosted-glass cards on the left Process card,
 * using an axonometric skew plane so CSS backdrop-blur cleanly diffuses
 * overlapping cards beneath the front glass layer.
 */
export const ProcessStackedCards = ({ cards }: ProcessStackedCardsProps) => {
  return (
    <div className="relative w-[300px] h-[266px] flex items-center justify-center scale-[0.86] sm:scale-100 select-none">
      {cards.map((card, idx) => {
        const layer = LAYER_STYLES[idx];
        return (
          <motion.div
            key={card.id}
            style={{
              zIndex: layer.zIndex,
              skewY: -15,
              scaleX: 0.92,
            }}
            initial={{
              opacity: 0,
              x: layer.x - 16,
              y: layer.y + 12,
            }}
            animate={{
              opacity: 1,
              x: layer.x,
              y: layer.y,
            }}
            exit={{
              opacity: 0,
              x: layer.x + 12,
              y: layer.y - 10,
            }}
            whileHover={{
              y: layer.y - 6,
              transition: { type: 'spring', stiffness: 420, damping: 28 },
            }}
            transition={{
              type: 'spring',
              stiffness: 340,
              damping: 26,
              delay: idx * 0.08,
            }}
            className={cn(
              'absolute w-[166px] h-[174px] rounded-[11px] p-3.5 flex flex-col justify-between will-change-transform',
              layer.surfaceClass,
            )}
          >
            {/* Top-left square peach icon tile */}
            <div
              className={cn(
                'w-8 h-8 rounded-[8px] flex items-center justify-center shrink-0 shadow-xs',
                layer.badgeClass,
              )}
              aria-hidden="true"
            >
              {ICONS[card.icon]}
            </div>

            {/* Bottom-left short label + bold metric & optional trend delta */}
            <div className="flex flex-col items-start">
              <span
                className={cn(
                  'font-mono text-[9.5px] font-semibold uppercase tracking-wider leading-tight mb-1',
                  layer.labelClass,
                )}
              >
                {card.label}
              </span>
              <div className="flex items-baseline gap-1">
                <span className="font-sans text-[28px] font-medium tracking-tight leading-none text-zinc-950">
                  {card.metric}
                </span>
                {card.delta && (
                  <span className="inline-flex items-center gap-0.5 font-sans text-xs font-semibold text-emerald-600 leading-none">
                    <ArrowUp className="w-3 h-3 stroke-[2.5]" />
                    {card.delta}
                  </span>
                )}
              </div>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
};
