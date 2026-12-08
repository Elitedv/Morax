'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus } from 'lucide-react';
import Section from '@/Shared/Seaction/Section';
import SectionHeading from '../../components/SectionHeading';
import { cn } from '@/lib/utils';

interface FaqItem {
  id: number;
  question: string;
  answer: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    id: 1,
    question: 'Why pnpm workspaces instead of Turborepo?',
    answer:
      'Morax uses native pnpm workspaces so you get fast dependency linking, parallel script execution, and zero extra build-orchestrator config. Every app and @packages/* library stays easy to inspect and modify.',
  },
  {
    id: 2,
    question: 'How does @packages/ui work across Next.js and Vite?',
    answer:
      'You initialize shadcn UI in apps/web with your preferred preset, and Morax scaffolds @packages/ui with your exact icon library, primitives, and Tailwind v4 @source wiring—while removing duplicate local components/ui.',
  },
  {
    id: 3,
    question: 'Can I use Bun or Node.js for the backend server?',
    answer:
      'Yes. Both Express and Hono support Node.js (tsx watch in dev, node dist/index.js in prod) and Bun (bun --watch from the workspace root in dev, bun dist/index.js in prod), with tsdown bundling and Vercel/Docker deploy targets.',
  },
  {
    id: 4,
    question: 'Why per-app .env files instead of a single root .env?',
    answer:
      'Scoped .env, .env.example, and .env.production files in apps/server, apps/web, packages/db, packages/auth, and docker/ keep deployments clean on Vercel, Cloudflare, and VPS/PM2 without leaking backend or Docker secrets.',
  },
  {
    id: 5,
    question:
      'Can I move @packages/db or @packages/auth into apps/server later?',
    answer:
      'Yes. If you start with shared packages and later prefer a single self-contained server, the included monorepo-essential-upgrades skill can inline db and auth directly into apps/server and update all imports and docs.',
  },
  {
    id: 6,
    question: 'What AI agent tooling is included?',
    answer:
      'Morax can generate a tailored AGENTS.md with strict env and architecture rules, plus install curated skills.sh agent skills concurrently into .agents/skills/.',
  },
];

const FAQ = () => {
  const [openId, setOpenId] = useState<number | null>(null);

  const toggleItem = (id: number) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <Section className="text-white">
      <div className="py-16 md:py-24">
        <SectionHeading
          badge="FAQ"
          title="Frequently Asked Questions"
          description="Answers to common questions about Morax v2.1.0 workspaces"
        />

        <div className="max-w-4xl mx-auto flex flex-col ">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openId === item.id;
            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.3, delay: idx * 0.04 }}
                className={cn(
                  'bg-zinc-950 border-b border-x border-dashed transition-colors duration-300 rounded-none',
                  idx === 0 && 'border-t',
                  isOpen
                    ? 'border-t border-orange-500/60 bg-[#0d0d0d] relative z-10'
                    : 'border-zinc-700 hover:border-zinc-600',
                  isOpen && idx > 0 && '-mt-px',
                )}
              >
                <button
                  type="button"
                  onClick={() => toggleItem(item.id)}
                  aria-expanded={isOpen}
                  className="w-full flex items-center justify-between gap-4 p-5 md:p-6 text-left cursor-pointer"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span
                      className={cn(
                        'font-mono text-[11px] px-2 py-0.5 border shrink-0 transition-colors duration-300',
                        isOpen
                          ? 'text-orange-500 border-orange-500/40 bg-orange-500/10'
                          : 'text-zinc-500 border-zinc-800 bg-zinc-950',
                      )}
                    >
                      0{item.id}
                    </span>
                    <span
                      className={cn(
                        'text-sm md:text-base font-medium tracking-tight transition-colors duration-300',
                        isOpen ? 'text-white' : 'text-zinc-200',
                      )}
                    >
                      {item.question}
                    </span>
                  </div>

                  <motion.span
                    animate={{ rotate: isOpen ? 45 : 0 }}
                    transition={{ duration: 0.2, ease: 'easeOut' }}
                    className={cn(
                      'shrink-0 p-1 transition-colors duration-300',
                      isOpen ? 'text-orange-500' : 'text-zinc-500',
                    )}
                  >
                    <Plus className="w-4 h-4" />
                  </motion.span>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      key="content"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="px-5 md:px-6 pb-5 md:pb-6 pt-0 pl-14 md:pl-16">
                        <p className="font-mono text-xs md:text-[13px] text-zinc-400 leading-relaxed">
                          {item.answer}
                        </p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>
      </div>
    </Section>
  );
};

export default FAQ;
