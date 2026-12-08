import React from 'react';
import {
  WorkspaceConfigWireframe,
  ScaffoldingEngineWireframe,
  PnpmWorkspacesWireframe,
  SymlinkWireframe,
  SharedUiWireframe,
  ConfigControlWireframe,
} from './FeatureIcons';

interface FeatureCardProps {
  title: string;
  description: string;
  wireframe: React.ReactNode;
}

/**
 * Static feature card featuring a top 3D isometric wireframe illustration and left-aligned details.
 */
export const FeatureCard = ({
  title,
  description,
  wireframe,
}: FeatureCardProps) => {
  return (
    <div className="relative bg-[#0B0B0B] border border-zinc-800 border-dashed p-7 md:p-8 flex flex-col justify-between select-text hover:border-zinc-700/80 hover:bg-[#0d0d0d] transition-colors duration-300 group">
      {/* Static Isometric Wireframe Stage */}
      <div className="w-full h-64 flex items-center justify-center mb-6 select-none">
        {wireframe}
      </div>

      {/* Left-aligned Title & Description */}
      <div className="mt-auto">
        <h3 className="text-lg md:text-xl text-white font-medium mb-2.5 tracking-tight font-sans transition-colors duration-300 group-hover:text-orange-500">
          {title}
        </h3>
        <p className="font-mono text-zinc-400 text-xs md:text-[12.5px] leading-relaxed select-text">
          {description}
        </p>
      </div>
    </div>
  );
};

/**
 * Six-card grid displaying Morax's core monorepo scaffolding engines.
 */
const FeatureCards = () => {
  const featuresList: FeatureCardProps[] = [
    {
      title: 'Zero-Config Workspaces',
      description:
        'Bootstraps package structures and root configs dynamically in seconds.',
      wireframe: <WorkspaceConfigWireframe />,
    },
    {
      title: 'Orchestrator Engine',
      description:
        'Executes official generators directly to guarantee always up-to-date templates.',
      wireframe: <ScaffoldingEngineWireframe />,
    },
    {
      title: 'PNPM Workspaces',
      description:
        'Unified dependency caching and fast script execution powered by pnpm.',
      wireframe: <PnpmWorkspacesWireframe />,
    },
    {
      title: 'Automated Symlinking',
      description:
        'Wires cross-package dependencies with local symlinks and zero manual config.',
      wireframe: <SymlinkWireframe />,
    },
    {
      title: 'Shared UI Components',
      description:
        'Pre-configured internal UI modules ready to import across all apps.',
      wireframe: <SharedUiWireframe />,
    },
    {
      title: 'Full Config Control',
      description:
        'Install only what you need with full control over tools and configs.',
      wireframe: <ConfigControlWireframe />,
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 max-w-6xl mx-auto">
      {featuresList.map((feature) => (
        <FeatureCard
          key={feature.title}
          title={feature.title}
          description={feature.description}
          wireframe={feature.wireframe}
        />
      ))}
    </div>
  );
};

export default FeatureCards;
