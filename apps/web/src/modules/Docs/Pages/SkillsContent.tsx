'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

export const SKILLS_TOC = [
  { id: 'overview', label: 'Overview' },
  { id: 'autonomous-scaffolding', label: 'Autonomous Monorepo Creation' },
  { id: 'agent-capabilities', label: 'What the Agent Handles' },
  { id: 'upgrade-skill', label: 'Available Now: Upgrade Skill' },
];

export const SkillsContent = () => {
  return (
    <div className="space-y-12">
      {/* Overview */}
      <section id="overview" className="space-y-4">
        <div className="inline-flex items-center gap-2 px-2.5 py-1 bg-orange-500/10 border border-orange-500/30 text-orange-400 font-mono text-xs uppercase tracking-wider">
          Coming Soon
        </div>
        <h2 className="text-2xl font-normal text-white tracking-tight">
          Morax Monorepo Skill
        </h2>
        <p className="text-zinc-300 text-sm leading-relaxed">
          The dedicated <strong className="text-white">Morax Skill</strong> will
          give AI coding agents the ability to scaffold, configure, and wire a
          complete Morax PNPM monorepo independently—directly from your
          assistant without needing to manually step through interactive CLI
          prompts.
        </p>
      </section>

      {/* Autonomous Scaffolding */}
      <section
        id="autonomous-scaffolding"
        className="space-y-4 pt-4 border-t border-zinc-900/80"
      >
        <h2 className="text-2xl font-normal text-white tracking-tight">
          Autonomous Monorepo Creation
        </h2>
        <p className="text-zinc-400 text-sm leading-relaxed">
          Instead of generating inconsistent boilerplate from memory, an agent
          equipped with the Morax skill will know Morax&apos;s exact workspace
          conventions, generator flags, and package wiring—allowing it to spin
          up a clean monorepo tailored to your prompt.
        </p>
      </section>

      {/* Capabilities */}
      <section
        id="agent-capabilities"
        className="space-y-4 pt-4 border-t border-zinc-900/80"
      >
        <h2 className="text-2xl font-normal text-white tracking-tight">
          What the Agent Handles
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-[#080808] border border-dashed border-zinc-800 p-4 space-y-1.5">
            <span className="font-mono text-xs text-orange-400">
              01 · Apps Scaffolding
            </span>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Initializes <code className="text-zinc-200">apps/web</code>{' '}
              (Next.js or React + Vite) and{' '}
              <code className="text-zinc-200">apps/server</code> (Hono or
              Express on Node/Bun) using official upstream generators.
            </p>
          </div>

          <div className="bg-[#080808] border border-dashed border-zinc-800 p-4 space-y-1.5">
            <span className="font-mono text-xs text-orange-400">
              02 · Shared Packages &amp; Links
            </span>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Scaffolds <code className="text-zinc-200">@packages/ui</code>,{' '}
              <code className="text-zinc-200">@packages/db</code>, and{' '}
              <code className="text-zinc-200">@packages/auth</code> with{' '}
              <code className="text-zinc-200">workspace:*</code> symlinks.
            </p>
          </div>

          <div className="bg-[#080808] border border-dashed border-zinc-800 p-4 space-y-1.5">
            <span className="font-mono text-xs text-orange-400">
              03 · Scoped Environments
            </span>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Configures per-app and per-package{' '}
              <code className="text-zinc-200">.env</code> files with strict
              validation and zero root secret leakage.
            </p>
          </div>

          <div className="bg-[#080808] border border-dashed border-zinc-800 p-4 space-y-1.5">
            <span className="font-mono text-xs text-orange-400">
              04 · Quality &amp; Deploy Ready
            </span>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Wires Biome/Oxlint, Prettier, Husky/Lefthook, Docker Compose, and{' '}
              <code className="text-zinc-200">AGENTS.md</code> automatically.
            </p>
          </div>
        </div>
      </section>

      {/* Link to Upgrade Skill */}
      <section
        id="upgrade-skill"
        className="space-y-4 pt-4 border-t border-zinc-900/80"
      >
        <h2 className="text-2xl font-normal text-white tracking-tight">
          Available Now: Upgrade Skill
        </h2>
        <p className="text-zinc-400 text-sm leading-relaxed">
          Already have a Morax monorepo? Install our public{' '}
          <code className="text-orange-400 font-mono text-xs">
            monorepo-essential-upgrades
          </code>{' '}
          skill right now to upgrade UI imports or inline{' '}
          <code className="text-zinc-200">@packages/db</code> and{' '}
          <code className="text-zinc-200">@packages/auth</code> into{' '}
          <code className="text-zinc-200">apps/server</code>.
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
