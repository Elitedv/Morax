'use client';

import React from 'react';
import Link from 'next/link';
import { Check, Minus, ArrowRight } from 'lucide-react';

export const COMPARISON_TOC = [
  { id: 'overview', label: 'Overview & Ecosystem' },
  { id: 'comparison-matrix', label: 'Feature Matrix' },
  { id: 'competitor-breakdown', label: 'Direct Comparisons' },
  { id: 'minimal-projects', label: 'Minimal Projects Guide' },
  { id: 'positioning', label: 'Trade-offs & Positioning' },
];

export const ComparisonContent = () => {
  return (
    <div className="space-y-12">
      {/* Overview & Ecosystem Landscape */}
      <section id="overview" className="space-y-4">
        <p className="text-base text-zinc-300 leading-relaxed font-light">
          In the JavaScript and TypeScript ecosystem, monorepo tools fall into
          two distinct categories:{' '}
          <strong className="text-white font-medium">monorepo tooling</strong>{' '}
          (build caching and task graphs like Turborepo, Nx, Moonrepo, Rush, and
          Lerna) and{' '}
          <strong className="text-white font-medium">
            monorepo scaffolding CLIs
          </strong>{' '}
          (generators that assemble apps, APIs, shared UI, databases, and auth
          ready to code).
        </p>
        <p className="text-zinc-400 text-sm leading-relaxed">
          Morax competes cleanly at the{' '}
          <span className="text-orange-400 font-mono">
            application scaffolding
          </span>{' '}
          layer. Instead of forcing another heavyweight orchestration runtime or
          shipping frozen boilerplate templates, it automates native{' '}
          <code className="text-zinc-200 font-mono text-xs bg-zinc-900 px-1.5 py-0.5 border border-zinc-800">
            pnpm workspaces
          </code>
          , executes upstream official CLIs dynamically, and resolves{' '}
          <code className="text-zinc-200 font-mono text-xs bg-zinc-900 px-1.5 py-0.5 border border-zinc-800">
            workspace:*
          </code>{' '}
          links with zero manual plumbing.
        </p>

        {/* Landscape Categorization */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          <div className="bg-[#080808] border border-dashed border-zinc-800 p-4 space-y-1.5">
            <span className="font-mono text-xs text-orange-400">
              Scaffolding CLIs (Direct Competitors)
            </span>
            <p className="text-xs text-zinc-400 leading-relaxed">
              <strong className="text-zinc-200">Morax</strong>,{' '}
              <strong className="text-zinc-200">Better-T-Stack</strong>,{' '}
              <strong className="text-zinc-200">Create Turbo Stack</strong>,
              Shadcn CLI, and starter templates like T3 Turbo.
            </p>
          </div>
          <div className="bg-[#080808] border border-dashed border-zinc-800 p-4 space-y-1.5">
            <span className="font-mono text-xs text-orange-400">
              Build &amp; Workspace Tooling
            </span>
            <p className="text-xs text-zinc-400 leading-relaxed">
              <strong className="text-zinc-200">Turborepo</strong>,{' '}
              <strong className="text-zinc-200">Nx</strong>, Moonrepo, Rush, and
              Lerna — build caching and task orchestration layers that
              complement scaffolding.
            </p>
          </div>
        </div>
      </section>

      {/* Feature Matrix Table */}
      <section
        id="comparison-matrix"
        className="space-y-4 pt-4 border-t border-zinc-900/80"
      >
        <h2 className="text-2xl font-normal text-white tracking-tight">
          Morax vs. Better-T-Stack vs. Create Turbo Stack
        </h2>
        <p className="text-zinc-400 text-sm leading-relaxed">
          Side-by-side comparison of Morax against its two most direct
          full-stack monorepo competitors plus the standard{' '}
          <code className="text-zinc-200 font-mono text-xs bg-zinc-900 px-1.5 py-0.5 border border-zinc-800">
            create-turbo
          </code>{' '}
          and Nx workspace generators.
        </p>

        <div className="overflow-x-auto border border-zinc-800 bg-[#080808] font-fira-code text-xs">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-zinc-800 bg-zinc-950/80 text-zinc-400">
                <th className="p-3.5 font-medium">Capability</th>
                <th className="p-3.5 font-semibold text-orange-400">Morax</th>
                <th className="p-3.5 font-medium text-zinc-200">
                  Better-T-Stack
                </th>
                <th className="p-3.5 font-medium text-zinc-200">
                  Create Turbo Stack
                </th>
                <th className="p-3.5 font-medium">Create Turbo</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-900 text-zinc-300">
              <tr>
                <td className="p-3.5 font-medium text-white">
                  Learning Curve &amp; Minimal Overhead
                </td>
                <td className="p-3.5 text-emerald-400 font-mono">Very Low</td>
                <td className="p-3.5 text-zinc-400 font-mono">Medium</td>
                <td className="p-3.5 text-zinc-400 font-mono">Medium</td>
                <td className="p-3.5 text-zinc-300 font-mono">Low</td>
              </tr>
              <tr>
                <td className="p-3.5 font-medium text-white">
                  Official Upstream Generators
                </td>
                <td className="p-3.5 text-emerald-400">
                  <span className="inline-flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 shrink-0" />
                    Live CLIs
                  </span>
                </td>
                <td className="p-3.5 text-zinc-400 font-mono">Templates</td>
                <td className="p-3.5 text-zinc-400 font-mono">Templates</td>
                <td className="p-3.5 text-zinc-400 font-mono">Starter</td>
              </tr>
              <tr>
                <td className="p-3.5 font-medium text-white">
                  Interactive &amp; Opt-Out App Selection
                </td>
                <td className="p-3.5 text-emerald-400">
                  <Check className="w-4 h-4" />
                </td>
                <td className="p-3.5 text-emerald-400">
                  <Check className="w-4 h-4" />
                </td>
                <td className="p-3.5 text-emerald-400">
                  <Check className="w-4 h-4" />
                </td>
                <td className="p-3.5 text-zinc-400 font-mono">Limited</td>
              </tr>
              <tr>
                <td className="p-3.5 font-medium text-white">
                  Native PNPM Workspaces (Zero Lock-In)
                </td>
                <td className="p-3.5 text-emerald-400">
                  <Check className="w-4 h-4" />
                </td>
                <td className="p-3.5 text-zinc-300 font-mono">Via Turbo</td>
                <td className="p-3.5 text-zinc-400 font-mono">Turbo Core</td>
                <td className="p-3.5 text-zinc-400 font-mono">Turbo Core</td>
              </tr>
              <tr>
                <td className="p-3.5 font-medium text-white">
                  Shared UI, DB &amp; Auth Wiring
                </td>
                <td className="p-3.5 text-emerald-400">
                  <span className="inline-flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 shrink-0" />
                    Optional
                  </span>
                </td>
                <td className="p-3.5 text-emerald-400">
                  <Check className="w-4 h-4" />
                </td>
                <td className="p-3.5 text-emerald-400">
                  <Check className="w-4 h-4" />
                </td>
                <td className="p-3.5 text-zinc-400 font-mono">UI Starter</td>
              </tr>
              <tr>
                <td className="p-3.5 font-medium text-white">
                  Automatic <code className="text-orange-400">workspace:*</code>{' '}
                  Links
                </td>
                <td className="p-3.5 text-emerald-400">
                  <Check className="w-4 h-4" />
                </td>
                <td className="p-3.5 text-emerald-400">
                  <Check className="w-4 h-4" />
                </td>
                <td className="p-3.5 text-emerald-400">
                  <Check className="w-4 h-4" />
                </td>
                <td className="p-3.5 text-zinc-400 font-mono">Static</td>
              </tr>
              <tr>
                <td className="p-3.5 font-medium text-white">
                  MCP Server &amp; Agent Skills
                </td>
                <td className="p-3.5 text-emerald-400">
                  <span className="inline-flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 shrink-0" />
                    MCP + Skills
                  </span>
                </td>
                <td className="p-3.5 text-zinc-600">
                  <Minus className="w-4 h-4" />
                </td>
                <td className="p-3.5 text-emerald-400">
                  <span className="inline-flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 shrink-0" />
                    MCP
                  </span>
                </td>
                <td className="p-3.5 text-zinc-600">
                  <Minus className="w-4 h-4" />
                </td>
              </tr>
              <tr>
                <td className="p-3.5 font-medium text-white">
                  Self-Healing Non-Interactive CLI Flags
                </td>
                <td className="p-3.5 text-emerald-400">
                  <Check className="w-4 h-4" />
                </td>
                <td className="p-3.5 text-zinc-300 font-mono">Flags</td>
                <td className="p-3.5 text-zinc-300 font-mono">Presets</td>
                <td className="p-3.5 text-zinc-400 font-mono">Basic</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Deep-Dive Direct Comparisons */}
      <section
        id="competitor-breakdown"
        className="space-y-6 pt-4 border-t border-zinc-900/80"
      >
        <h2 className="text-2xl font-normal text-white tracking-tight">
          Direct Comparisons
        </h2>

        {/* Morax vs Better-T-Stack */}
        <div className="bg-[#080808] border border-dashed border-zinc-800 p-5 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-medium text-white">
              Morax vs. Better-T-Stack
            </h3>
            <span className="font-mono text-[10px] text-orange-400 uppercase tracking-wider">
              Direct Competitor
            </span>
          </div>
          <p className="text-zinc-400 text-sm leading-relaxed">
            <strong className="text-zinc-200">Better-T-Stack</strong>{' '}
            <code className="text-zinc-300 font-mono text-xs bg-zinc-900 px-1.5 py-0.5 border border-zinc-800">
              npm create better-t-stack@latest
            </code>{' '}
            excels at broad full-stack TypeScript matrix selection across many
            API layers, ORMs, and runtimes using conditional templates.
          </p>
          <p className="text-zinc-400 text-sm leading-relaxed">
            <strong className="text-zinc-200">Morax</strong> differentiates by
            invoking live upstream CLIs (
            <code className="text-zinc-200 font-mono text-xs">
              create-next-app@latest
            </code>
            ,{' '}
            <code className="text-zinc-200 font-mono text-xs">create-vite</code>
            , <code className="text-zinc-200 font-mono text-xs">shadcn</code>)
            so templates never fall behind framework releases, keeping the
            initial setup lighter for minimal apps, and resolving partial CLI
            flags via self-healing guardrails plus{' '}
            <code className="text-orange-400 font-mono text-xs">morax-mcp</code>
            .
          </p>
        </div>

        {/* Morax vs Create Turbo Stack */}
        <div className="bg-[#080808] border border-dashed border-zinc-800 p-5 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-medium text-white">
              Morax vs. Create Turbo Stack
            </h3>
            <span className="font-mono text-[10px] text-orange-400 uppercase tracking-wider">
              Direct Competitor
            </span>
          </div>
          <p className="text-zinc-400 text-sm leading-relaxed">
            <strong className="text-zinc-200">Create Turbo Stack</strong>{' '}
            <code className="text-zinc-300 font-mono text-xs bg-zinc-900 px-1.5 py-0.5 border border-zinc-800">
              npx create-turbo-stack
            </code>{' '}
            targets production-ready Turborepo monorepos with database, auth,
            shared UI, presets, and MCP integration.
          </p>
          <p className="text-zinc-400 text-sm leading-relaxed">
            <strong className="text-zinc-200">Morax</strong> puts{' '}
            <strong className="text-white">native pnpm workspaces first</strong>{' '}
            instead of coupling every workspace decision around heavy Turbo
            presets. You can install only what you need (from a lean Next.js +
            Hono/Express pair up to Drizzle + Better Auth + Docker/Vercel), and
            pair{' '}
            <code className="text-orange-400 font-mono text-xs">morax-mcp</code>{' '}
            with installable{' '}
            <code className="text-zinc-200 font-mono text-xs">skills.sh</code>{' '}
            agent workflows.
          </p>
        </div>

        {/* Morax vs Create Turbo, Nx & T3 Turbo */}
        <div className="bg-[#080808] border border-dashed border-zinc-800 p-5 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-medium text-white">
              Morax vs. Create Turbo, Nx &amp; T3 Turbo
            </h3>
            <span className="font-mono text-[10px] text-zinc-500 uppercase tracking-wider">
              Tooling &amp; Starters
            </span>
          </div>
          <p className="text-zinc-400 text-sm leading-relaxed">
            <strong className="text-zinc-200">Create Turbo</strong> and{' '}
            <strong className="text-zinc-200">Nx</strong> are premier build and
            task-caching engines, while{' '}
            <strong className="text-zinc-200">T3 Turbo</strong> is an
            opinionated static GitHub starter. Use{' '}
            <code className="text-zinc-200 font-mono text-xs">
              create-turbo
            </code>{' '}
            when you want a minimal sample workspace quickly and plan to wire
            your API, database, auth, and linters by hand; choose{' '}
            <code className="text-zinc-200 font-mono text-xs">Nx</code> for
            large multi-team enterprise graphs. Choose{' '}
            <strong className="text-orange-400">Morax</strong> when you want
            instant composable creation of modern TypeScript monorepos without
            template drift.
          </p>
        </div>
      </section>

      {/* Minimal Projects Guide */}
      <section
        id="minimal-projects"
        className="space-y-4 pt-4 border-t border-zinc-900/80"
      >
        <h2 className="text-2xl font-normal text-white tracking-tight">
          Best Choice for Minimal Monorepos
        </h2>
        <p className="text-zinc-400 text-sm leading-relaxed">
          For small and medium TypeScript projects, a monorepo doesn’t need
          heavyweight enterprise machinery. Choose the lightest tool matching
          your project scope:
        </p>

        <div className="overflow-x-auto border border-zinc-800 bg-[#080808] font-fira-code text-xs">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-zinc-800 bg-zinc-950/80 text-zinc-400">
                <th className="p-3.5 font-medium">Project Scenario</th>
                <th className="p-3.5 font-medium">Recommended Tool</th>
                <th className="p-3.5 font-medium">Why</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-900 text-zinc-300">
              <tr>
                <td className="p-3.5 font-medium text-white">
                  React / Next.js + Express or Hono + Shared UI
                </td>
                <td className="p-3.5 text-orange-400 font-semibold">Morax</td>
                <td className="p-3.5 text-zinc-400">
                  Interactive or one-shot CLI with auto{' '}
                  <code className="text-zinc-200">workspace:*</code> links and
                  opt-in packages
                </td>
              </tr>
              <tr>
                <td className="p-3.5 font-medium text-white">
                  Ultra-minimal zero-tooling workspace
                </td>
                <td className="p-3.5 text-zinc-200">Manual pnpm Workspaces</td>
                <td className="p-3.5 text-zinc-400">
                  Just{' '}
                  <code className="text-zinc-200">pnpm-workspace.yaml</code> and{' '}
                  <code className="text-zinc-200">pnpm -r dev</code>
                </td>
              </tr>
              <tr>
                <td className="p-3.5 font-medium text-white">
                  UI-only shared component library
                </td>
                <td className="p-3.5 text-zinc-200">Shadcn CLI (Monorepo)</td>
                <td className="p-3.5 text-zinc-400">
                  Focused directly on multi-app shadcn component sharing
                </td>
              </tr>
              <tr>
                <td className="p-3.5 font-medium text-white">
                  Maximum non-Morax adapter matrix
                </td>
                <td className="p-3.5 text-zinc-200">
                  Better-T-Stack / Create Turbo Stack
                </td>
                <td className="p-3.5 text-zinc-400">
                  Broad pre-baked template permutations out of the box
                </td>
              </tr>
              <tr>
                <td className="p-3.5 font-medium text-white">
                  Large enterprise / polyglot monorepo
                </td>
                <td className="p-3.5 text-zinc-200">Nx / Turborepo</td>
                <td className="p-3.5 text-zinc-400">
                  Distributed build caching, affected graphs, and enterprise CI
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Honest Positioning & Trade-Offs */}
      <section
        id="positioning"
        className="space-y-4 pt-4 border-t border-zinc-900/80"
      >
        <h2 className="text-2xl font-normal text-white tracking-tight">
          Where Morax Wins vs. Ecosystem Trade-offs
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-[#080808] border border-dashed border-orange-500/40 p-5 space-y-2.5">
            <span className="font-mono text-xs text-orange-400 uppercase tracking-wider">
              Where Morax Wins
            </span>
            <ul className="space-y-2 text-xs text-zinc-300 leading-relaxed list-disc pl-4">
              <li>
                <strong>No stale boilerplates:</strong> Invokes live upstream
                CLIs so generated apps track latest stable conventions.
              </li>
              <li>
                <strong>Minimal by default:</strong> Native{' '}
                <code className="text-zinc-100">pnpm workspaces</code> without
                forced architecture; toggle off DB, auth, hooks, or UI cleanly.
              </li>
              <li>
                <strong>AI-native workflow:</strong> Ships non-interactive
                self-healing flags,{' '}
                <code className="text-orange-400">morax-mcp</code>, and{' '}
                <code className="text-zinc-100">skills.sh</code> skills.
              </li>
            </ul>
          </div>

          <div className="bg-[#080808] border border-dashed border-zinc-800 p-5 space-y-2.5">
            <span className="font-mono text-xs text-zinc-400 uppercase tracking-wider">
              Where Alternatives Fit Better
            </span>
            <ul className="space-y-2 text-xs text-zinc-400 leading-relaxed list-disc pl-4">
              <li>
                <strong>Enterprise task orchestration:</strong> Turborepo and Nx
                remain the gold standard for remote build caching and large
                affected-task pipelines.
              </li>
              <li>
                <strong>Wider adapter permutations:</strong> Better-T-Stack
                covers additional niche framework/ORM pairings outside Morax’s
                curated stack.
              </li>
              <li>
                <strong>Early-stage ecosystem:</strong> Morax is newer than Nx
                and Turborepo, focusing specifically on owning clean monorepo
                creation.
              </li>
            </ul>
          </div>
        </div>

        <p className="text-zinc-300 text-sm leading-relaxed pt-1">
          Turborepo and Nx are built for <strong>managing</strong> monorepos at
          scale. <strong className="text-orange-400">Morax</strong> is built to
          make <strong>creating</strong> clean, modern{' '}
          <code className="text-zinc-200 font-mono text-xs">pnpm</code>{' '}
          monorepos effortless—for both humans and AI agents.
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <Link
            href="/docs/installation"
            className="inline-flex items-center gap-2 px-4 py-2 bg-orange-500 hover:bg-orange-600 text-black font-semibold text-xs font-mono transition-colors"
          >
            <span>Proceed to Installation</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
          <Link
            href="/docs/mcp"
            className="inline-flex items-center gap-2 px-4 py-2 border border-zinc-800 hover:border-zinc-700 bg-zinc-950 text-zinc-200 font-medium text-xs font-mono transition-colors"
          >
            <span>Explore Morax MCP</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </section>
    </div>
  );
};

export default ComparisonContent;
