'use client';

import React from 'react';
import { CommandBox } from '@/components/command-box';

export const UPGRADE_SKILL_TOC = [
  { id: 'overview', label: 'Overview' },
  { id: 'install', label: 'Install Command' },
  { id: 'monorepo-essential-upgrades', label: 'Monorepo Essential Upgrades' },
  { id: 'how-it-works', label: 'How It Works' },
];

export const UpgradeSkillContent = () => {
  return (
    <div className="space-y-12">
      {/* Overview */}
      <section id="overview" className="space-y-4">
        <h2 className="text-2xl font-normal text-white tracking-tight">
          Monorepo Essential Upgrades
        </h2>
        <p className="text-zinc-300 text-sm leading-relaxed">
          Morax ships an installable public AI agent skill via the{' '}
          <strong className="text-white">skills.sh</strong> CLI so your coding
          assistant can safely perform common post-scaffold monorepo upgrades
          and refactors without manual guesswork.
        </p>
        <p className="text-zinc-400 text-sm leading-relaxed">
          Once installed into{' '}
          <code className="text-orange-400 font-mono text-xs">
            .agents/skills/
          </code>
          , the skill is automatically discovered by Antigravity, Cursor, Claude
          Code, Codex, and other compatible AI coding agents.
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
          <code className="text-orange-400 font-mono text-xs">
            monorepo-essential-upgrades
          </code>{' '}
          skill directly from the Morax repository using your preferred package
          runner:
        </p>

        <CommandBox
          className="dark"
          packageManagers={['npm', 'pnpm', 'bun']}
          defaultPackageManager="npm"
          showPrompt
          commands={{
            npm: {
              runner: 'npx',
              command:
                'npx skills add Elitedv/morax --skill monorepo-essential-upgrades',
            },
            pnpm: {
              runner: 'pnpm dlx',
              command:
                'pnpm dlx skills add Elitedv/morax --skill monorepo-essential-upgrades',
            },
            bun: {
              runner: 'bunx',
              command:
                'bunx skills add Elitedv/morax --skill monorepo-essential-upgrades',
            },
          }}
        />
      </section>

      {/* Monorepo Essential Upgrades */}
      <section
        id="monorepo-essential-upgrades"
        className="space-y-4 pt-4 border-t border-zinc-900/80"
      >
        <h2 className="text-2xl font-normal text-white tracking-tight">
          Included Sub-Skills
        </h2>
        <p className="text-zinc-400 text-sm leading-relaxed">
          A modular multi-task skill built specifically for Morax PNPM
          workspaces. Before touching any files, the agent asks which sub-skills
          you want to run:
        </p>

        <div className="grid grid-cols-1 gap-4">
          <div className="bg-[#080808] border border-dashed border-zinc-800 p-5 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <code className="font-mono text-xs text-orange-400">
                01 · ui-package-imports
              </code>
              <span className="font-mono text-[10px] text-zinc-500 uppercase tracking-wider">
                Frontend &amp; UI
              </span>
            </div>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Configures <code className="text-zinc-200">apps/web</code>{' '}
              (Next.js or React + Vite) to import{' '}
              <code className="text-zinc-200">@packages/ui</code> components via{' '}
              <code className="text-zinc-200">@/components/ui/*</code>, wires{' '}
              <code className="text-zinc-200">@/hooks/*</code> and{' '}
              <code className="text-zinc-200">@/lib/*</code> fallbacks for
              cross-imports, removes deprecated{' '}
              <code className="text-zinc-200">baseUrl</code> (TS5102), and
              verifies build and lint.
            </p>
          </div>

          <div className="bg-[#080808] border border-dashed border-zinc-800 p-5 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <code className="font-mono text-xs text-orange-400">
                02 · inline-db-auth-to-server
              </code>
              <span className="font-mono text-[10px] text-zinc-500 uppercase tracking-wider">
                Backend Refactor
              </span>
            </div>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Moves <code className="text-zinc-200">@packages/db</code> and/or{' '}
              <code className="text-zinc-200">@packages/auth</code> directly
              into <code className="text-zinc-200">apps/server/</code>, merges{' '}
              <code className="text-zinc-200">.env*</code> files and{' '}
              <code className="text-zinc-200">package.json</code>{' '}
              dependencies/scripts, cleans up standalone packages, and updates{' '}
              <code className="text-zinc-200">AGENTS.md</code>,{' '}
              <code className="text-zinc-200">README.md</code>, and{' '}
              <code className="text-zinc-200">docs/</code>.
            </p>
          </div>

          <div className="bg-[#080808] border border-dashed border-zinc-800 p-5 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <code className="font-mono text-xs text-orange-400">
                03 · add-turborepo
              </code>
              <span className="font-mono text-[10px] text-zinc-500 uppercase tracking-wider">
                Build &amp; Caching
              </span>
            </div>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Installs <code className="text-zinc-200">turbo</code> as a root
              devDependency, creates{' '}
              <code className="text-zinc-200">turbo.json</code> with task
              dependencies and build caching, converts root PNPM workspace
              scripts to <code className="text-zinc-200">turbo run</code>,
              updates <code className="text-zinc-200">.gitignore</code>, and
              verifies local cache hits.
            </p>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section
        id="how-it-works"
        className="space-y-4 pt-4 border-t border-zinc-900/80"
      >
        <h2 className="text-2xl font-normal text-white tracking-tight">
          How It Works
        </h2>
        <p className="text-zinc-400 text-sm leading-relaxed">
          Once installed, ask your AI agent to run a Morax upgrade (for example,{' '}
          <span className="text-zinc-200">
            &ldquo;inline @packages/db into apps/server&rdquo;
          </span>{' '}
          or{' '}
          <span className="text-zinc-200">
            &ldquo;run monorepo-essential-upgrades&rdquo;
          </span>
          ). The skill enforces a strict ask-first workflow and runs build,
          typecheck, and lint verification before summarizing any changes.
        </p>
      </section>
    </div>
  );
};

export default UpgradeSkillContent;
