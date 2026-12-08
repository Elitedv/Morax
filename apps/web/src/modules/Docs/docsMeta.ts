import { INTRODUCTION_TOC } from './Pages/IntroductionContent';
import { COMPARISON_TOC } from './Pages/ComparisonContent';
import { SKILLS_TOC } from './Pages/SkillsContent';
import { UPGRADE_SKILL_TOC } from './Pages/UpgradeSkillContent';
import { MCP_TOC } from './Pages/McpContent';
import { INSTALLATION_TOC } from './Pages/InstallationContent';
import { BASIC_USAGE_TOC } from './Pages/BasicUsageContent';
import { NEXTJS_TOC } from './Pages/NextjsContent';
import { VITE_TOC } from './Pages/ViteContent';
import { SERVER_TOC } from './Pages/ServerContent';
import { HONO_SERVER_TOC } from './Pages/HonoServerContent';
import { EXPRESS_SERVER_TOC } from './Pages/ExpressServerContent';
import { SHARED_UI_TOC } from './Pages/SharedUiContent';
import { DATABASE_TOC } from './Pages/DatabaseContent';
import { AUTH_TOC } from './Pages/AuthenticationContent';
import { ENV_TOC } from './Pages/EnvironmentContent';
import { AI_SKILLS_TOC } from './Pages/AiSkillsContent';
import { WORKSPACE_TOC } from './Pages/WorkspaceContent';
import { DEPLOYMENT_TOC } from './Pages/DeploymentContent';
import { TRPC_TOC } from './Pages/TrpcContent';
import { ORPC_TOC } from './Pages/OrpcContent';
import { TocItem } from './components/DocsTableOfContents';

export interface DocMetadata {
  title: string;
  subtitle: string;
  toc: TocItem[];
  rawMarkdown: string;
}

const SITE_URL = 'https://morax.elitedev.space/';

/**
 * Builds a structured documentation prompt for AI coding agents or chat assistants.
 */
export const buildDocPrompt = ({
  slug,
  meta,
  variant = 'agent',
}: {
  slug?: string;
  meta: DocMetadata;
  variant?: 'agent' | 'chat';
}): string => {
  const docUrl = slug
    ? `https://morax.elitedev.space/docs/${slug}`
    : 'https://morax.elitedev.space/docs';

  const sections =
    meta.toc.length > 0
      ? `\n\nSections Covered:\n${meta.toc.map((item) => `- ${item.label}`).join('\n')}`
      : '';

  if (variant === 'agent') {
    return [
      `Use the following Morax (create-morax — PNPM Workspace & Monorepo Scaffolder CLI) documentation as context while helping me in my codebase:`,
      `\nDocumentation Page: "${meta.title}"`,
      `Summary: ${meta.subtitle}`,
      `Docs URL: ${docUrl}`,
      `Website: ${SITE_URL}${sections}`,
      `\nOverview:\n${meta.rawMarkdown}`,
      `\nInstructions:\n- Follow Morax PNPM workspace conventions, internal @packages/* symlinks, and per-app .env architecture.\n- Reference or fetch ${docUrl} if you need full CLI flags, file layouts, or code examples for "${meta.title}".`,
    ].join('\n');
  }

  return `I am reading the official documentation for Morax (The Next-Gen PNPM Workspace & Monorepo Scaffolder CLI).\n\nDocumentation Page: "${meta.title}"\nSummary: ${meta.subtitle}\nPage URL: ${docUrl}\nWebsite: ${SITE_URL}${sections}\n\nDocumentation Content:\n${meta.rawMarkdown}\n\nPlease help me understand this and how to use it in Morax. You can reference or web-search ${docUrl} or ${SITE_URL} for additional details.`;
};

export const getDocMeta = (slug = 'introduction'): DocMetadata => {
  switch (slug) {
    case 'comparison':
      return {
        title: 'Comparison',
        subtitle:
          'How Morax compares with Better-T-Stack, Create Turbo Stack, Create Turbo, and Nx.',
        toc: COMPARISON_TOC,
        rawMarkdown: `# Comparison\n\nHow Morax compares with Better-T-Stack, Create Turbo Stack, Create Turbo, Nx, Shadcn CLI, and manual pnpm workspace setups.`,
      };
    case 'skills':
      return {
        title: 'Morax Skill',
        subtitle:
          'Autonomous AI agent skill for scaffolding and configuring Morax PNPM monorepos.',
        toc: SKILLS_TOC,
        rawMarkdown: `# Morax Skill\n\nUpcoming AI agent skill enabling coding assistants to scaffold and wire Morax PNPM monorepos independently.`,
      };
    case 'upgrade-skill':
      return {
        title: 'Essential Upgrades',
        subtitle:
          'Installable public AI agent skill for Morax monorepo upgrades and refactors.',
        toc: UPGRADE_SKILL_TOC,
        rawMarkdown: `# Essential Upgrades\n\nInstall the official monorepo-essential-upgrades skill via \`npx skills add Elitedv/morax --skill monorepo-essential-upgrades\`.`,
      };
    case 'mcp':
      return {
        title: 'Morax MCP Server',
        subtitle:
          'Model Context Protocol server for non-interactive monorepo scaffolding and flag guardrails.',
        toc: MCP_TOC,
        rawMarkdown: `# Morax MCP Server\n\nConfigure \`morax-mcp\` in your MCP client to expose \`list_morax_options\`, \`resolve_morax_flags\`, and \`scaffold_monorepo\`.`,
      };
    case 'installation':
      return {
        title: 'Installation',
        subtitle:
          'How to install and launch Morax across different package managers.',
        toc: INSTALLATION_TOC,
        rawMarkdown: `# Installation\n\nRun \`npm create morax@latest\` or \`pnpm create morax@latest\`.`,
      };
    case 'basic-usage':
      return {
        title: 'Basic Usage',
        subtitle:
          'Step-by-step walkthrough of creating and running your first Morax monorepo.',
        toc: BASIC_USAGE_TOC,
        rawMarkdown: `# Basic Usage\n\nLearn how to configure apps, shared packages, and run scripts with Morax.`,
      };
    case 'nextjs':
      return {
        title: 'Next.js Application',
        subtitle:
          'Next.js 15+ App Router configured with React 19, Tailwind CSS, and shared packages.',
        toc: NEXTJS_TOC,
        rawMarkdown: `# Next.js in Morax\n\nScaffolded with React 19, Tailwind CSS v4, and symlinked workspace packages.`,
      };
    case 'vite':
      return {
        title: 'React + Vite',
        subtitle:
          'Instant-boot single page application template powered by Vite and shared UI components.',
        toc: VITE_TOC,
        rawMarkdown: `# React + Vite in Morax\n\nUltra-fast single page application template consuming workspace UI components.`,
      };
    case 'hono-server':
      return {
        title: 'Hono API Server',
        subtitle:
          'Lightweight, ultrafast web-standards backend scaffolded with @hono/node-server and @packages/db.',
        toc: HONO_SERVER_TOC,
        rawMarkdown: `# Hono Server in Morax\n\nUltra-fast, lightweight web-standards API server using @hono/node-server and @packages/db.`,
      };
    case 'express-server':
      return {
        title: 'Express API Server',
        subtitle:
          'Battle-tested, flexible Node.js REST API server with standard middlewares and @packages/db integration.',
        toc: EXPRESS_SERVER_TOC,
        rawMarkdown: `# Express Server in Morax\n\nProduction-ready Express server scaffolded in apps/server with @packages/db and tsdown.`,
      };
    case 'server':
      return {
        title: 'Hono API Server',
        subtitle:
          'Lightweight, ultrafast web-standards backend scaffolded with @hono/node-server and @packages/db.',
        toc: HONO_SERVER_TOC,
        rawMarkdown: `# Hono Server in Morax\n\nUltra-fast, lightweight web-standards API server using @hono/node-server and @packages/db.`,
      };
    case 'shared-ui':
      return {
        title: 'Shared UI Package',
        subtitle:
          'Unified design system and Radix UI primitives shared across Next.js and Vite.',
        toc: SHARED_UI_TOC,
        rawMarkdown: `# Shared UI (@packages/ui)\n\nZero-build component sharing between frontend applications.`,
      };
    case 'database':
      return {
        title: 'Database (Drizzle)',
        subtitle:
          'Centralized Drizzle ORM schemas, pooled database clients, and migration tooling.',
        toc: DATABASE_TOC,
        rawMarkdown: `# Database (@packages/db)\n\nDrizzle ORM models and pooled clients shared across applications.`,
      };
    case 'authentication':
      return {
        title: 'Authentication',
        subtitle:
          'End-to-end user authentication, session cookies, and route handlers with Better Auth.',
        toc: AUTH_TOC,
        rawMarkdown: `# Authentication (@packages/auth)\n\nComplete auth flows powered by Better Auth.`,
      };
    case 'environment':
      return {
        title: 'Environment',
        subtitle:
          'Per-app and per-package .env management with strict fail-fast validation.',
        toc: ENV_TOC,
        rawMarkdown: `# Environment Management\n\nScoped .env, .env.example, and .env.production files with strict fail-fast validation.`,
      };
    case 'ai-skills':
      return {
        title: 'AI Agent Skills & Rules',
        subtitle:
          'Automated skills.sh integration and .agents/rules discovery for AI-assisted coding.',
        toc: AI_SKILLS_TOC,
        rawMarkdown: `# AI Agent Skills\n\nContextual instructions and agent rules for modern IDEs.`,
      };
    case 'workspace':
      return {
        title: 'Workspace & Filtering',
        subtitle:
          'Master PNPM workspace mechanics, filtering commands, and parallel task execution.',
        toc: WORKSPACE_TOC,
        rawMarkdown: `# Workspace Management\n\nPNPM workspace filtering and dependency management.`,
      };
    case 'deployment':
      return {
        title: 'Docker & Deployment',
        subtitle:
          'Production-grade multi-stage Dockerfiles, Docker Compose, and Vercel deployments.',
        toc: DEPLOYMENT_TOC,
        rawMarkdown: `# Docker & Deployment\n\nContainerizing and shipping Morax monorepos to production.`,
      };
    case 'trpc':
      return {
        title: 'tRPC API Layer',
        subtitle:
          'End-to-end typesafe client-server communications with zero code generation (Coming Soon).',
        toc: TRPC_TOC,
        rawMarkdown: `# tRPC in Morax\n\nEnd-to-end typesafe APIs across Next.js, Vite, Hono, and Express.`,
      };
    case 'orpc':
      return {
        title: 'oRPC API Layer',
        subtitle:
          'OpenAPI-first typesafe RPC framework with automatic Swagger spec generation (Coming Soon).',
        toc: ORPC_TOC,
        rawMarkdown: `# oRPC in Morax\n\nContract-first OpenAPI RPC framework for modern TypeScript monorepos.`,
      };
    case 'introduction':
    default:
      return {
        title: 'Introduction',
        subtitle: 'Introduction to Morax — The Next-Gen Monorepo Scaffolder.',
        toc: INTRODUCTION_TOC,
        rawMarkdown: `# Introduction to Morax\n\nMorax is an interactive developer CLI and dynamic scaffolding engine for PNPM Workspaces.`,
      };
  }
};
