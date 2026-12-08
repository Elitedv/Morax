'use client';

import React from 'react';
import DocsCodeBlock from '../components/DocsCodeBlock';
import { CommandBox } from '@/components/command-box';

export const AI_SKILLS_TOC = [
  { id: 'overview', label: 'Overview' },
  { id: 'recommended-skills', label: '4 Recommended Skills' },
  { id: 'skills-cli', label: 'skills.sh Integration' },
  { id: 'rules-migration', label: 'Automatic Rules Migration' },
  { id: 'supported-agents', label: 'Supported AI Editors' },
  { id: 'structure', label: 'Recommended .agents Layout' },
];

const RECOMMENDED_SKILLS = [
  {
    name: 'pbakaus/impeccable',
    summary:
      'Design craftsmanship, typography, and frontend polish guidelines.',
    suffix: 'skills add pbakaus/impeccable --all',
  },
  {
    name: 'benjitaylor/skills (stageshow)',
    summary: 'Interactive visual staging, UI presentation, and demo workflows.',
    suffix: 'skills add benjitaylor/skills --skill stageshow -a "*" -y',
  },
  {
    name: 'Surajmaurya1/anti-slop-ui',
    summary:
      'Visual quality guardrails that replace generic AI styling with intentional UI.',
    suffix: 'skills add Surajmaurya1/anti-slop-ui --all',
  },
  {
    name: 'imskyleen/animate-ui',
    summary:
      'Spring-based Motion primitives and rules for animating React & shadcn/ui components.',
    suffix: 'skills add imskyleen/animate-ui --all',
  },
];

export const AiSkillsContent = () => {
  return (
    <div className="space-y-12">
      {/* Overview */}
      <section id="overview" className="space-y-4">
        <h2 className="text-2xl font-normal text-white tracking-tight">
          AI Agent Skills &amp; Rules (`.agents`)
        </h2>
        <p className="text-zinc-300 text-sm leading-relaxed">
          Morax is built from the ground up to be first-class agent-ready. When
          bootstrapping your project, Morax integrates with{' '}
          <strong className="text-white">skills.sh</strong> to download four
          curated UI and motion skills concurrently and generates a tailored{' '}
          <code className="text-orange-400 font-mono text-xs">AGENTS.md</code>{' '}
          for your stack.
        </p>
      </section>

      {/* 4 Recommended Skills */}
      <section
        id="recommended-skills"
        className="space-y-4 pt-4 border-t border-zinc-900/80"
      >
        <h2 className="text-2xl font-normal text-white tracking-tight">
          4 Recommended Skills Downloaded
        </h2>
        <p className="text-zinc-400 text-sm leading-relaxed">
          When you opt in to AI Agent Skills during project creation, Morax
          installs these four skills concurrently into{' '}
          <code className="text-orange-400 font-mono text-xs">
            .agents/skills/
          </code>
          :
        </p>

        <div className="space-y-4">
          {RECOMMENDED_SKILLS.map((skill, idx) => (
            <div
              key={skill.name}
              className="bg-[#080808] border border-dashed border-zinc-800 p-4 space-y-3"
            >
              <div className="space-y-1">
                <span className="font-mono text-xs text-orange-400">
                  0{idx + 1} · {skill.name}
                </span>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  {skill.summary}
                </p>
              </div>
              <CommandBox
                className="dark"
                packageManagers={['bun', 'npm', 'pnpm']}
                defaultPackageManager="bun"
                showPrompt
                commands={{
                  bun: { runner: 'bunx', command: `bunx ${skill.suffix}` },
                  npm: { runner: 'npx', command: `npx ${skill.suffix}` },
                  pnpm: {
                    runner: 'pnpm dlx',
                    command: `pnpm dlx ${skill.suffix}`,
                  },
                }}
              />
            </div>
          ))}
        </div>
      </section>

      {/* Skills CLI Integration */}
      <section
        id="skills-cli"
        className="space-y-4 pt-4 border-t border-zinc-900/80"
      >
        <h2 className="text-2xl font-normal text-white tracking-tight">
          Interactive Skills Integration
        </h2>
        <p className="text-zinc-400 text-sm leading-relaxed">
          During initialization, Morax prompts you once and runs all four{' '}
          <code className="text-zinc-200 font-mono text-xs">skills.sh</code>{' '}
          installs concurrently:
        </p>

        <DocsCodeBlock
          code={`? Install AI Agent Skills (skills.sh)? (Y/n) Yes
✔ Installed 4 AI Agent Skills
  ✔ pbakaus/impeccable
  ✔ benjitaylor/skills (stageshow)
  ✔ Surajmaurya1/anti-slop-ui
  ✔ imskyleen/animate-ui
✔ Configured AI rules: Moved rules to .agents/rules`}
          language="text"
          title="CLI Output"
        />
      </section>

      {/* Rules Migration */}
      <section
        id="rules-migration"
        className="space-y-4 pt-4 border-t border-zinc-900/80"
      >
        <h2 className="text-2xl font-normal text-white tracking-tight">
          Automatic Rules Migration Engine
        </h2>
        <p className="text-zinc-400 text-sm leading-relaxed">
          After installation, Morax scans{' '}
          <code className="text-zinc-300 font-mono text-xs">
            .agents/skills/rules
          </code>{' '}
          and legacy{' '}
          <code className="text-zinc-300 font-mono text-xs">.agent/</code>{' '}
          folders, consolidates rules into{' '}
          <code className="text-orange-400 font-mono text-xs">
            .agents/rules
          </code>
          , removes extra{' '}
          <code className="text-zinc-300 font-mono text-xs">.claude</code> /{' '}
          <code className="text-zinc-300 font-mono text-xs">.agent</code>{' '}
          directories, and adds{' '}
          <code className="text-zinc-300 font-mono text-xs">.agents/</code> to{' '}
          <code className="text-zinc-300 font-mono text-xs">.gitignore</code>.
        </p>
      </section>

      {/* Supported Editors */}
      <section
        id="supported-agents"
        className="space-y-4 pt-4 border-t border-zinc-900/80"
      >
        <h2 className="text-2xl font-normal text-white tracking-tight">
          Supported AI Agents &amp; IDEs
        </h2>
        <p className="text-zinc-400 text-sm leading-relaxed">
          Skills and rules placed in{' '}
          <code className="text-orange-400 font-mono text-xs">.agents/</code>{' '}
          are natively recognized by modern agentic tools:
        </p>

        <ul className="list-disc list-inside space-y-2 text-sm text-zinc-400 font-mono">
          <li>
            <strong className="text-white font-sans">
              Google Antigravity:
            </strong>{' '}
            Discovers workspace skills and rules under{' '}
            <code className="text-orange-400">.agents/</code>
          </li>
          <li>
            <strong className="text-white font-sans">Cursor:</strong> Reads
            workspace skills and rule definitions
          </li>
          <li>
            <strong className="text-white font-sans">Claude Code:</strong> Reads{' '}
            <code className="text-orange-400">AGENTS.md</code> and{' '}
            <code className="text-orange-400">.agents/skills</code>
          </li>
          <li>
            <strong className="text-white font-sans">GitHub Copilot:</strong>{' '}
            Workspace instruction files
          </li>
        </ul>
      </section>

      {/* Layout */}
      <section
        id="structure"
        className="space-y-4 pt-4 border-t border-zinc-900/80"
      >
        <h2 className="text-2xl font-normal text-white tracking-tight">
          Recommended Layout
        </h2>
        <p className="text-zinc-400 text-sm leading-relaxed">
          Here is how your AI configuration is organized in the root workspace:
        </p>

        <DocsCodeBlock
          code={`.agents/
├── rules/
└── skills/
    ├── impeccable/
    ├── stageshow/
    ├── anti-slop-ui/
    └── animate-ui/`}
          language="text"
          title=".agents Layout"
        />
      </section>
    </div>
  );
};

export default AiSkillsContent;
