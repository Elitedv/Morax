'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  STROKE,
  STROKE_DIM,
  OCCLUDE,
  fmt,
  projectIso,
  isoTopMatrix,
  isoLeftWallMatrix,
  isoRightWallMatrix,
  isoPolyPath,
  isoLinePath,
  IsoSlab,
} from '../../components/IsometricPrimitives';

// 1. Phase 01 — Interactive Config Isometric Blueprint Deck
export const InteractivePromptVisual = () => {
  const rows = [
    { key: 'workspace', val: 'my-app', bladeIdx: 0 },
    { key: 'web', val: 'Next.js + shadcn', bladeIdx: 1 },
    { key: 'server', val: 'Hono (Bun)', bladeIdx: 1 },
    { key: 'packages', val: '@packages/ui, @packages/db', bladeIdx: 2 },
  ];

  const [activeRow, setActiveRow] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setActiveRow((prev) => (prev + 1) % rows.length);
    }, 1500);
    return () => clearInterval(id);
  }, [rows.length]);

  const current = rows[activeRow];
  const cx = 160;
  const cy = 182;

  const blades = [
    { vPos: -22, width: 52, height: 74, label: 'ROOT' },
    { vPos: 0, width: 56, height: 74, label: 'APPS' },
    { vPos: 22, width: 60, height: 74, label: 'PKGS' },
  ];
  const depth = 3;

  return (
    <div className="w-full max-w-md flex flex-col items-center gap-3 select-none">
      <svg
        viewBox="0 0 320 250"
        className="w-full h-56 overflow-visible"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        {/* Isometric control plinth */}
        <IsoSlab
          cx={cx}
          cy={cy}
          zBot={0}
          h={20}
          rx={62}
          ry={62}
          r={16}
          seamOffset={6}
          strokeWidth={1.35}
        />

        {/* Blueprint grid etched on plinth top */}
        <g transform={isoTopMatrix(cx, cy, 20)}>
          <rect
            x={-48}
            y={-48}
            width={96}
            height={96}
            rx={11}
            fill={OCCLUDE}
            stroke={STROKE_DIM}
            strokeWidth={1}
          />
          <rect
            x={-38}
            y={-38}
            width={76}
            height={76}
            rx={7}
            fill={OCCLUDE}
            stroke={STROKE}
            strokeWidth={0.9}
            strokeDasharray="3 3"
          />
        </g>

        {/* Left plinth grille */}
        <g transform={isoLeftWallMatrix(-62, 62, 20, cx, cy)}>
          {[24, 29, 34, 39, 44].map((xPos) => (
            <line
              key={xPos}
              x1={xPos}
              y1={5}
              x2={xPos}
              y2={11}
              stroke={STROKE}
              strokeWidth={1.3}
              strokeLinecap="round"
            />
          ))}
        </g>

        {/* Sequential pulsing status LEDs on right wall */}
        <g transform={isoRightWallMatrix(62, 62, 20, cx, cy)}>
          {[0, 1, 2].map((dotIdx) => {
            const lit = current.bladeIdx === dotIdx;
            return (
              <motion.circle
                key={dotIdx}
                cx={66 + dotIdx * 10}
                cy={8.5}
                r={2.1}
                fill="#3f3f46"
                animate={{
                  fill: lit ? STROKE : '#3f3f46',
                  r: lit ? [2.1, 2.9, 2.1] : 2.1,
                }}
                transition={{ duration: 0.45 }}
              />
            );
          })}
        </g>

        {/* Animated isometric config blades */}
        {blades.map((blade, idx) => {
          const isActive = current.bladeIdx === idx;
          const uMin = -blade.width / 2;
          const uMax = blade.width / 2;
          const vFront = blade.vPos + depth / 2;
          const vBack = blade.vPos - depth / 2;
          const z0 = 20;
          const z1 = 20 + blade.height;

          const topRim = isoPolyPath(
            [
              [uMin, vBack, z1],
              [uMax, vBack, z1],
              [uMax, vFront, z1],
              [uMin, vFront, z1],
            ],
            cx,
            cy,
          );
          const rightEdge = isoPolyPath(
            [
              [uMax, vFront, z0],
              [uMax, vBack, z0],
              [uMax, vBack, z1],
              [uMax, vFront, z1],
            ],
            cx,
            cy,
          );
          const frontFace = isoPolyPath(
            [
              [uMin, vFront, z0],
              [uMax, vFront, z0],
              [uMax, vFront, z1],
              [uMin, vFront, z1],
            ],
            cx,
            cy,
          );

          const bladeStroke = isActive ? STROKE : STROKE_DIM;

          return (
            <motion.g
              key={blade.label}
              animate={{ y: isActive ? -6 : 0 }}
              transition={{ type: 'spring', stiffness: 260, damping: 24 }}
            >
              <path
                d={topRim}
                fill={OCCLUDE}
                stroke={bladeStroke}
                strokeWidth={isActive ? 1.45 : 1.15}
                strokeLinejoin="round"
              />
              <path
                d={rightEdge}
                fill={OCCLUDE}
                stroke={bladeStroke}
                strokeWidth={isActive ? 1.45 : 1.15}
                strokeLinejoin="round"
              />
              <path
                d={frontFace}
                fill={OCCLUDE}
                stroke={bladeStroke}
                strokeWidth={isActive ? 1.55 : 1.2}
                strokeLinejoin="round"
              />

              {/* Config schematic lines & animated active cursor */}
              <g transform={isoLeftWallMatrix(uMin, vFront, z1, cx, cy)}>
                <rect
                  x={7}
                  y={9}
                  width={12}
                  height={4}
                  rx={1.5}
                  fill={isActive ? STROKE : STROKE_DIM}
                />
                {[21, 30, 39, 48].map((yPos, lineIdx) => (
                  <line
                    key={yPos}
                    x1={7}
                    y1={yPos}
                    x2={blade.width - (8 + (lineIdx % 2) * 8)}
                    y2={yPos}
                    stroke={isActive ? STROKE : STROKE_DIM}
                    strokeWidth={
                      isActive && lineIdx === activeRow % 4 ? 1.8 : 1.1
                    }
                    strokeLinecap="round"
                    opacity={isActive ? 1 : 0.65}
                  />
                ))}

                {isActive && (
                  <motion.circle
                    cx={blade.width - 10}
                    cy={11}
                    r={2.2}
                    fill={STROKE}
                    animate={{ opacity: [1, 0.25, 1] }}
                    transition={{ duration: 0.9, repeat: Infinity }}
                  />
                )}
              </g>
            </motion.g>
          );
        })}
      </svg>

      {/* Compact single-line live CLI readout */}
      <div className="w-full max-w-sm bg-[#060606] border border-zinc-800/90 border-dashed px-3.5 py-2 font-mono text-[11px] flex items-center justify-between gap-3">
        <span className="text-zinc-500 shrink-0">
          <span className="text-orange-500">$</span> create-morax
        </span>
        <AnimatePresence mode="wait">
          <motion.span
            key={current.key}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.2 }}
            className="text-orange-400 truncate"
          >
            ◆ {current.key}:{' '}
            <span className="text-zinc-200">{current.val}</span>
          </motion.span>
        </AnimatePresence>
      </div>
    </div>
  );
};

// 2. Phase 02 — Dynamic Scaffolding Isometric Pipeline + Spinning Rotor
export const DynamicScaffoldingVisual = () => {
  const commands = [
    {
      cmd: 'bunx create-next-app@latest',
      detail: 'apps/web',
      tierIdx: 0,
    },
    {
      cmd: 'bunx shadcn@latest init',
      detail: 'Tailwind v4 + Base UI',
      tierIdx: 1,
    },
    {
      cmd: 'bunx skills add ...',
      detail: '.agents/skills',
      tierIdx: 2,
    },
  ];

  const [cmdIdx, setCmdIdx] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setCmdIdx((prev) => (prev + 1) % commands.length);
    }, 1800);
    return () => clearInterval(id);
  }, [commands.length]);

  const current = commands[cmdIdx];

  // Unified 3D isometric coordinate origin
  const cx = 172;
  const cy = 162;

  const [cxCli, cyCli] = projectIso(-46, 42, 0, cx, cy);
  const [cxStack, cyStack] = projectIso(24, -12, 0, cx, cy);

  const tiers = [0, 26, 52];
  const blades = [0, 45, 90, 135, 180, 225, 270, 315];

  const conduitPaths = [
    isoLinePath(
      [
        [-21, 42, 7],
        [8, 42, 7],
        [8, 28, 7],
      ],
      cx,
      cy,
    ),
    isoLinePath(
      [
        [8, 42, 7],
        [8, 42, 32],
        [8, 28, 32],
      ],
      cx,
      cy,
    ),
    isoLinePath(
      [
        [8, 42, 32],
        [8, 42, 58],
        [8, 28, 58],
      ],
      cx,
      cy,
    ),
  ];

  const rightBusPath = isoLinePath(
    [
      [62, -20, 6],
      [74, -20, 6],
      [74, -20, 58],
      [62, -20, 58],
    ],
    cx,
    cy,
  );

  return (
    <div className="w-full max-w-md flex flex-col items-center gap-3 select-none">
      <svg
        viewBox="0 0 320 250"
        className="w-full h-56 overflow-visible"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        {/* Left-front CLI generator module */}
        <IsoSlab
          cx={cxCli}
          cy={cyCli}
          zBot={0}
          h={14}
          rx={25}
          ry={25}
          r={6}
          strokeWidth={1.35}
        />

        {/* CLI glowing orange prompt pad */}
        <g transform={isoTopMatrix(cxCli, cyCli, 14)}>
          <rect
            x={-16}
            y={-16}
            width={32}
            height={32}
            rx={5}
            fill={STROKE}
            stroke="#fb923c"
            strokeWidth={0.9}
          />
          <text
            x={0}
            y={5}
            textAnchor="middle"
            fill={OCCLUDE}
            fontSize="13"
            fontWeight="800"
            fontFamily="ui-monospace, monospace"
          >
            &gt;_
          </text>
        </g>

        {/* Three stacked isometric orchestrator tiers */}
        {tiers.map((z, idx) => {
          const active = current.tierIdx === idx;
          return (
            <g key={z}>
              <IsoSlab
                cx={cxStack}
                cy={cyStack}
                zBot={z}
                h={11}
                rx={38}
                ry={38}
                r={5}
                stroke={active ? STROKE : STROKE_DIM}
                strokeWidth={active ? 1.5 : 1.15}
              />

              {/* Left wall vents */}
              <g
                transform={isoLeftWallMatrix(-38, 38, z + 11, cxStack, cyStack)}
              >
                {[9, 14, 19, 24].map((xPos) => (
                  <line
                    key={xPos}
                    x1={xPos}
                    y1={3.5}
                    x2={xPos}
                    y2={8}
                    stroke={active ? STROKE : STROKE_DIM}
                    strokeWidth={1.2}
                    strokeLinecap="round"
                  />
                ))}
              </g>

              {/* Right wall live indicator bar */}
              <g
                transform={isoRightWallMatrix(38, 38, z + 11, cxStack, cyStack)}
              >
                <line
                  x1={12}
                  y1={5.5}
                  x2={32}
                  y2={5.5}
                  stroke={active ? STROKE : STROKE_DIM}
                  strokeWidth={1.4}
                  strokeLinecap="round"
                />
                <circle
                  cx={62}
                  cy={5.5}
                  r={1.5}
                  fill={active ? STROKE : STROKE_DIM}
                />
              </g>
            </g>
          );
        })}

        {/* Orthogonal conduits linking CLI -> 3-tier orchestrator (animated pulse flow) */}
        {conduitPaths.map((d, idx) => (
          <g key={idx}>
            <path
              d={d}
              stroke={STROKE_DIM}
              strokeWidth={1.4}
              strokeLinejoin="round"
              strokeLinecap="round"
            />
            <motion.path
              d={d}
              stroke={STROKE}
              strokeWidth={1.8}
              strokeDasharray="6 14"
              strokeLinejoin="round"
              strokeLinecap="round"
              animate={{ strokeDashoffset: [20, 0] }}
              transition={{
                duration: 0.9,
                repeat: Infinity,
                ease: 'linear',
                delay: idx * 0.15,
              }}
            />
          </g>
        ))}

        {/* Right-flank feedback bus */}
        <path
          d={rightBusPath}
          stroke={STROKE_DIM}
          strokeWidth={1.3}
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        <motion.path
          d={rightBusPath}
          stroke={STROKE}
          strokeWidth={1.6}
          strokeDasharray="5 15"
          strokeLinejoin="round"
          strokeLinecap="round"
          animate={{ strokeDashoffset: [20, 0] }}
          transition={{ duration: 1.1, repeat: Infinity, ease: 'linear' }}
        />

        {/* Top recessed turbine module */}
        <IsoSlab
          cx={cxStack}
          cy={cyStack}
          zBot={66}
          h={8}
          rx={24}
          ry={24}
          r={6}
          strokeWidth={1.35}
        />

        {/* Continuously rotating 8-blade Morax turbine mapped flush on isometric top */}
        <g transform={isoTopMatrix(cxStack, cyStack, 74)}>
          <circle
            cx={0}
            cy={0}
            r={18}
            fill={OCCLUDE}
            stroke={STROKE_DIM}
            strokeWidth={0.9}
          />
          <motion.g
            animate={{ rotate: 360 }}
            transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
            style={{ transformOrigin: '0px 0px' }}
          >
            {blades.map((deg) => (
              <g key={deg} transform={`rotate(${deg})`}>
                <path
                  d="M -1.4 -15.5 L 4 -14 C 5.5 -10.5 3.5 -7 1.4 -6 L -2 -7.2 C -2.8 -10.5 -2.2 -13.5 -1.4 -15.5 Z"
                  fill={STROKE}
                />
              </g>
            ))}
          </motion.g>
          <circle
            cx={0}
            cy={0}
            r={5}
            fill={OCCLUDE}
            stroke={STROKE}
            strokeWidth={1.2}
          />
          <circle cx={0} cy={0} r={1.8} fill={STROKE} />
        </g>
      </svg>

      {/* Compact single-line live command strip */}
      <div className="w-full max-w-sm bg-[#060606] border border-zinc-800/90 border-dashed px-3.5 py-2 font-mono text-[11px] flex items-center justify-between gap-3">
        <AnimatePresence mode="wait">
          <motion.span
            key={current.cmd}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.2 }}
            className="text-zinc-200 truncate"
          >
            <span className="text-orange-500">$</span> {current.cmd}
          </motion.span>
        </AnimatePresence>
        <span className="text-[10px] text-orange-400 shrink-0">
          {current.detail}
        </span>
      </div>
    </div>
  );
};

// 3. Phase 03 — Workspace Resolution Isometric Dual-Layer Symlink Matrix
export const WorkspaceResolutionVisual = () => {
  const cx = 160;
  const cy = 178;

  // 4 vertical symlink pillars connecting @packages/* (z=14) -> apps/* (z=54)
  const symlinkBeams: Array<{ u: number; v: number; delay: number }> = [
    { u: -28, v: 28, delay: 0 },
    { u: 28, v: 28, delay: 0.3 },
    { u: 28, v: -28, delay: 0.6 },
    { u: 0, v: 0, delay: 0.45 },
  ];

  return (
    <div className="w-full max-w-md flex flex-col items-center gap-3 select-none">
      <svg
        viewBox="0 0 320 250"
        className="w-full h-56 overflow-visible"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        {/* Lower foundation deck: @packages/* */}
        <IsoSlab
          cx={cx}
          cy={cy}
          zBot={0}
          h={14}
          rx={56}
          ry={56}
          r={10}
          strokeWidth={1.35}
        />

        {/* Package sockets etched onto lower deck */}
        <g transform={isoTopMatrix(cx, cy, 14)}>
          <rect
            x={-42}
            y={-42}
            width={84}
            height={84}
            rx={7}
            fill={OCCLUDE}
            stroke={STROKE_DIM}
            strokeWidth={1}
          />
          {/* Cross-package trace */}
          <line
            x1={-28}
            y1={28}
            x2={28}
            y2={-28}
            stroke={STROKE_DIM}
            strokeWidth={1}
            strokeDasharray="3 3"
          />
          <line
            x1={-28}
            y1={-28}
            x2={28}
            y2={28}
            stroke={STROKE_DIM}
            strokeWidth={1}
            strokeDasharray="3 3"
          />
          {/* Corner socket pads */}
          {[
            [-28, 28],
            [28, 28],
            [28, -28],
          ].map(([sx, sy], idx) => (
            <rect
              key={idx}
              x={sx - 7}
              y={sy - 7}
              width={14}
              height={14}
              rx={3}
              fill={OCCLUDE}
              stroke={STROKE}
              strokeWidth={1.1}
            />
          ))}
        </g>

        {/* Lower deck vents */}
        <g transform={isoLeftWallMatrix(-56, 56, 14, cx, cy)}>
          {[18, 23, 28, 33].map((xPos) => (
            <line
              key={xPos}
              x1={xPos}
              y1={4}
              x2={xPos}
              y2={10}
              stroke={STROKE}
              strokeWidth={1.3}
              strokeLinecap="round"
            />
          ))}
        </g>

        {/* Animated vertical symlink energy beams & rising packets */}
        {symlinkBeams.map((beam, idx) => {
          const [x1, y1] = projectIso(beam.u, beam.v, 14, cx, cy);
          const [x2, y2] = projectIso(beam.u, beam.v, 54, cx, cy);
          const d = `M ${fmt(x1)} ${fmt(y1)} L ${fmt(x2)} ${fmt(y2)}`;

          return (
            <g key={idx}>
              <path
                d={d}
                stroke={STROKE_DIM}
                strokeWidth={1.5}
                strokeLinecap="round"
              />
              <motion.path
                d={d}
                stroke={STROKE}
                strokeWidth={1.7}
                strokeDasharray="5 10"
                strokeLinecap="round"
                animate={{ strokeDashoffset: [15, 0] }}
                transition={{
                  duration: 0.9,
                  repeat: Infinity,
                  ease: 'linear',
                  delay: beam.delay,
                }}
              />
              <motion.circle
                r={2.5}
                fill={STROKE}
                animate={{
                  cx: [x1, x2],
                  cy: [y1, y2],
                  opacity: [0, 1, 1, 0],
                }}
                transition={{
                  duration: 1.4,
                  repeat: Infinity,
                  ease: 'linear',
                  delay: beam.delay,
                }}
              />
            </g>
          );
        })}

        {/* Upper application deck: apps/* */}
        <IsoSlab
          cx={cx}
          cy={cy}
          zBot={52}
          h={14}
          rx={56}
          ry={56}
          r={10}
          strokeWidth={1.4}
        />

        {/* Upper deck vents & right status bar */}
        <g transform={isoLeftWallMatrix(-56, 56, 66, cx, cy)}>
          {[18, 23, 28, 33].map((xPos) => (
            <line
              key={xPos}
              x1={xPos}
              y1={4}
              x2={xPos}
              y2={10}
              stroke={STROKE}
              strokeWidth={1.3}
              strokeLinecap="round"
            />
          ))}
        </g>
        <g transform={isoRightWallMatrix(56, 56, 66, cx, cy)}>
          <line
            x1={22}
            y1={7}
            x2={50}
            y2={7}
            stroke={STROKE}
            strokeWidth={1.5}
            strokeLinecap="round"
          />
          <circle cx={60} cy={7} r={1.6} fill={STROKE} />
        </g>

        {/* Upper deck recessed track + animated beacon ring */}
        <g transform={isoTopMatrix(cx, cy, 66)}>
          <rect
            x={-41}
            y={-41}
            width={82}
            height={82}
            rx={7}
            fill={OCCLUDE}
            stroke={STROKE_DIM}
            strokeWidth={1}
          />
          <motion.rect
            x={-30}
            y={-30}
            width={60}
            height={60}
            rx={7}
            fill="none"
            stroke={STROKE}
            strokeWidth={1}
            style={{ transformOrigin: '0px 0px' }}
            animate={{ opacity: [0.7, 0.15, 0.7], scale: [1, 1.08, 1] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
          />
        </g>

        {/* Center elevated symlink badge */}
        <IsoSlab
          cx={cx}
          cy={cy}
          zBot={71}
          h={8}
          rx={24}
          ry={24}
          r={6}
          strokeWidth={1.4}
        />

        {/* Glowing interlocked symlink rings */}
        <g transform={isoTopMatrix(cx, cy, 79)}>
          <rect
            x={-12}
            y={-5.5}
            width={14}
            height={11}
            rx={5.5}
            stroke={STROKE}
            strokeWidth={1.8}
            fill="none"
          />
          <rect
            x={-2}
            y={-5.5}
            width={14}
            height={11}
            rx={5.5}
            stroke={STROKE}
            strokeWidth={1.8}
            fill="none"
          />
        </g>
      </svg>

      {/* Compact workspace symlink status strip */}
      <div className="w-full max-w-sm bg-[#060606] border border-zinc-800/90 border-dashed px-3.5 py-2 font-mono text-[11px] flex items-center justify-between gap-3">
        <span className="text-zinc-400 truncate">pnpm-workspace.yaml</span>
        <span className="inline-flex items-center gap-1.5 text-orange-400 shrink-0">
          <span className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-pulse" />
          workspace:* linked
        </span>
      </div>
    </div>
  );
};
