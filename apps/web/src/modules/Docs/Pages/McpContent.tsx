'use client';

import React from 'react';
import DocsCodeBlock from '../components/DocsCodeBlock';

export const MCP_TOC = [
  { id: 'overview', label: 'Overview' },
  { id: 'configuration', label: 'Client Configuration' },
  { id: 'tools', label: 'Available MCP Tools' },
  { id: 'example', label: 'Example Tool Payload' },
];

export const McpContent = () => {
  return (
    <div className="space-y-12">
      {/* Overview */}
      <section id="overview" className="space-y-4">
        <h2 className="text-2xl font-normal text-white tracking-tight">
          Morax MCP Server (`morax-mcp`)
        </h2>
        <p className="text-zinc-300 text-sm leading-relaxed">
          The <strong className="text-white">Morax MCP Server</strong> exposes
          Morax&apos;s flag schema, self-healing guardrail resolver, and
          non-interactive workspace scaffolder over the Model Context Protocol
          (stdio). AI editors such as Antigravity, Cursor, and Claude Code can
          validate options and scaffold full PNPM monorepos natively without
          guessing CLI flags.
        </p>
      </section>

      {/* Client Configuration */}
      <section
        id="configuration"
        className="space-y-4 pt-4 border-t border-zinc-900/80"
      >
        <h2 className="text-2xl font-normal text-white tracking-tight">
          Client Configuration
        </h2>
        <p className="text-zinc-400 text-sm leading-relaxed">
          Add <code className="text-orange-400 font-mono text-xs">morax</code>{' '}
          to your MCP client config (e.g.{' '}
          <code className="text-zinc-200 font-mono text-xs">
            mcp_config.json
          </code>{' '}
          or{' '}
          <code className="text-zinc-200 font-mono text-xs">
            .cursor/mcp.json
          </code>
          ):
        </p>

        <DocsCodeBlock
          code={`{
  "mcpServers": {
    "morax": {
      "command": "npx",
      "args": ["-y", "morax-mcp"]
    }
  }
}`}
          language="json"
          title="mcp_config.json"
        />

        <p className="text-zinc-400 text-xs font-mono">
          Developing inside this monorepo? Build with{' '}
          <code className="text-zinc-200">pnpm --filter morax-mcp build</code>{' '}
          and point <code className="text-zinc-200">command</code> to{' '}
          <code className="text-zinc-200">node</code> with{' '}
          <code className="text-zinc-200">apps/mcp/dist/index.js</code>.
        </p>
      </section>

      {/* Available MCP Tools */}
      <section
        id="tools"
        className="space-y-4 pt-4 border-t border-zinc-900/80"
      >
        <h2 className="text-2xl font-normal text-white tracking-tight">
          Available MCP Tools
        </h2>

        <div className="grid grid-cols-1 gap-4">
          <div className="bg-[#080808] border border-dashed border-zinc-800 p-5 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <code className="font-mono text-xs text-orange-400">
                list_morax_options
              </code>
              <span className="font-mono text-[10px] text-zinc-500 uppercase tracking-wider">
                Schema Discovery
              </span>
            </div>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Returns all supported{' '}
              <code className="text-zinc-200">create-morax</code> flags, valid
              enum values, defaults under{' '}
              <code className="text-zinc-200">--yes</code>, and guardrail
              dependencies across all 4,560,192 valid monorepo permutations.
            </p>
          </div>

          <div className="bg-[#080808] border border-dashed border-zinc-800 p-5 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <code className="font-mono text-xs text-orange-400">
                resolve_morax_flags
              </code>
              <span className="font-mono text-[10px] text-zinc-500 uppercase tracking-wider">
                Dry-Run Guardrails
              </span>
            </div>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Accepts partial or dependent options, runs Morax&apos;s
              self-healing guardrail resolver, and returns the normalized
              configuration, any automatic adjustments/warnings, and the exact
              ready-to-run CLI command.
            </p>
          </div>

          <div className="bg-[#080808] border border-dashed border-zinc-800 p-5 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <code className="font-mono text-xs text-orange-400">
                scaffold_monorepo
              </code>
              <span className="font-mono text-[10px] text-zinc-500 uppercase tracking-wider">
                Execution
              </span>
            </div>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Runs <code className="text-zinc-200">create-morax</code>{' '}
              non-interactively in a target{' '}
              <code className="text-zinc-200">cwd</code> with guardrails applied
              and returns the created{' '}
              <code className="text-zinc-200">projectPath</code>, resolved
              config, and CLI output.
            </p>
          </div>
        </div>
      </section>

      {/* Example Tool Payload */}
      <section
        id="example"
        className="space-y-4 pt-4 border-t border-zinc-900/80"
      >
        <h2 className="text-2xl font-normal text-white tracking-tight">
          Example Tool Call
        </h2>
        <p className="text-zinc-400 text-sm leading-relaxed">
          Calling{' '}
          <code className="text-orange-400 font-mono text-xs">
            resolve_morax_flags
          </code>{' '}
          with partial options automatically enables required dependencies:
        </p>

        <DocsCodeBlock
          code={`// Input
{
  "name": "my-saas",
  "hooks": "husky",
  "git": false,
  "auth": true,
  "runtime": "bun"
}

// Guardrail Adjustments Returned
[
  "Enabled --git automatically because --hooks=husky requires an initialized Git repository.",
  "Selected --server=hono automatically because --runtime/--deploy requires a backend server."
]`}
          language="json"
          title="resolve_morax_flags"
        />
      </section>
    </div>
  );
};

export default McpContent;
