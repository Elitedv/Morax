'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { CommandBox } from '@/components/command-box';
import DocsCodeBlock from '../components/DocsCodeBlock';

export const SKILLS_TOC = [
  { id: 'overview', label: 'Overview' },
  { id: 'install', label: 'Install Morax Skill' },
  { id: 'flags-and-guardrails', label: 'CLI Flags & Auto-Guardrails' },
  { id: 'examples', label: 'One-Shot Agent Commands' },
  { id: 'upgrade-skill', label: 'Upgrade Skill' },
];

export const SkillsContent = () => {
  return (
    <div className="space-y-12">
      {/* Overview */}
      <section id="overview" className="space-y-4">
        <h2 className="text-2xl font-normal text-white tracking-tight">
          Morax Monorepo Skill
        </h2>
        <p className="text-zinc-300 text-sm leading-relaxed">
          The <strong className="text-white">Morax Skill</strong> equips AI
          coding agents (Antigravity, Cursor, Claude Code, Codex) with the full
          non-interactive{' '}
          <code className="text-orange-400 font-mono text-xs">
            create-morax
          </code>{' '}
          CLI flag schema and self-healing guardrail rules—allowing agents to
          scaffold complete PNPM monorepos in a single command with zero human
          intervention.
        </p>
      </section>

      {/* Install Command */}
      <section
        id="install"
        className="space-y-4 pt-4 border-t border-zinc-900/80"
      >
        <h2 className="text-2xl font-normal text-white tracking-tight">
          Install via Skills CLI
        </h2>
        <p className="text-zinc-400 text-sm leading-relaxed">
          Install the{' '}
          <code className="text-orange-400 font-mono text-xs">morax</code> skill
          into{' '}
          <code className="text-zinc-200 font-mono text-xs">
            .agents/skills/
          </code>
          :
        </p>

        <CommandBox
          className="dark"
          packageManagers={['npm', 'pnpm', 'bun']}
          defaultPackageManager="npm"
          showPrompt
          commands={{
            npm: {
              runner: 'npx',
              command: 'npx skills add Elitedv/morax --skill morax',
            },
            pnpm: {
              runner: 'pnpm dlx',
              command: 'pnpm dlx skills add Elitedv/morax --skill morax',
            },
            bun: {
              runner: 'bunx',
              command: 'bunx skills add Elitedv/morax --skill morax',
            },
          }}
        />
      </section>

      {/* Flags & Guardrails */}
      <section
        id="flags-and-guardrails"
        className="space-y-4 pt-4 border-t border-zinc-900/80"
      >
        <h2 className="text-2xl font-normal text-white tracking-tight">
          CLI Flags &amp; Self-Healing Guardrails
        </h2>
        <p className="text-zinc-400 text-sm leading-relaxed">
          Passing{' '}
          <code className="text-orange-400 font-mono text-xs">--yes</code> (or
          any explicit flag) skips all interactive prompts. Missing prerequisite
          flags are resolved automatically rather than failing:
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-[#080808] border border-dashed border-zinc-800 p-4 space-y-1.5">
            <span className="font-mono text-xs text-orange-400">
              --hooks husky|lefthook → --git
            </span>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Passing <code className="text-zinc-200">--hooks</code>{' '}
              automatically enables Git initialization even if{' '}
              <code className="text-zinc-200">--git</code> is omitted or{' '}
              <code className="text-zinc-200">--no-git</code> was passed.
            </p>
          </div>

          <div className="bg-[#080808] border border-dashed border-zinc-800 p-4 space-y-1.5">
            <span className="font-mono text-xs text-orange-400">
              --auth → --db drizzle (postgresql)
            </span>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Enabling Better Auth automatically provisions{' '}
              <code className="text-zinc-200">@packages/db</code> with Drizzle
              ORM and PostgreSQL if database flags were omitted.
            </p>
          </div>

          <div className="bg-[#080808] border border-dashed border-zinc-800 p-4 space-y-1.5">
            <span className="font-mono text-xs text-orange-400">
              --neon-mode → neon + postgresql
            </span>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Setting <code className="text-zinc-200">--neon-mode</code> or{' '}
              <code className="text-zinc-200">--pg-provider</code> resolves
              Drizzle + PostgreSQL automatically.
            </p>
          </div>

          <div className="bg-[#080808] border border-dashed border-zinc-800 p-4 space-y-1.5">
            <span className="font-mono text-xs text-orange-400">
              --web skip / --server none
            </span>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Frontend UI flags (<code className="text-zinc-200">--shadcn</code>
              , <code className="text-zinc-200">--ui</code>) and server flags (
              <code className="text-zinc-200">--runtime</code>,{' '}
              <code className="text-zinc-200">--deploy</code>) skip gracefully
              when their parent app is disabled.
            </p>
          </div>
        </div>
      </section>

      {/* One-Shot Agent Commands */}
      <section
        id="examples"
        className="space-y-4 pt-4 border-t border-zinc-900/80"
      >
        <h2 className="text-2xl font-normal text-white tracking-tight">
          One-Shot Agent Commands
        </h2>

        <DocsCodeBlock
          code={`# Default full-stack monorepo (Next.js + shadcn + Hono + Drizzle + Lefthook)
npx create-morax@latest my-app --yes

# Full-stack SaaS with Bun, Better Auth, Redis, and AI skills
npx create-morax@latest my-saas --yes --web nextjs --server hono --runtime bun --auth --redis --skills

# API-only backend with Neon Serverless Postgres
npx create-morax@latest my-api --yes --web skip --server hono --neon-mode serverless`}
          language="bash"
          title="Non-Interactive CLI Examples"
        />
      </section>

      {/* Link to Upgrade Skill */}
      <section
        id="upgrade-skill"
        className="space-y-4 pt-4 border-t border-zinc-900/80"
      >
        <h2 className="text-2xl font-normal text-white tracking-tight">
          Post-Scaffold Upgrades
        </h2>
        <p className="text-zinc-400 text-sm leading-relaxed">
          Need to refactor an existing Morax monorepo? Use{' '}
          <code className="text-orange-400 font-mono text-xs">
            monorepo-essential-upgrades
          </code>{' '}
          under the Upgrade Skill tab.
        </p>

        <Link
          href="/docs/upgrade-skill"
          className="inline-flex items-center gap-2 px-4 py-2 bg-orange-500 hover:bg-orange-600 text-black font-semibold text-xs font-mono transition-colors"
        >
          <span>Open Upgrade Skill</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </section>
    </div>
  );
};

export default SkillsContent;
