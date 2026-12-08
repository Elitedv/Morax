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
  isoLinePath,
  IsoSlab,
} from '../../components/IsometricPrimitives';

// 1. Phase 01 — Isometric Tilted CLI Console + Branching Blueprint Pads
export const InteractivePromptVisual = () => {
  const rows = [
    { key: 'workspace', val: 'my-app', padIdx: 0 },
    { key: 'web', val: 'Next.js + shadcn', padIdx: 1 },
    { key: 'server', val: 'Hono (Bun)', padIdx: 1 },
    { key: 'packages', val: '@packages/ui, @packages/db', padIdx: 2 },
  ];

  const [activeRow, setActiveRow] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setActiveRow((prev) => (prev + 1) % rows.length);
    }, 1500);
    return () => clearInterval(id);
  }, [rows.length]);

  const current = rows[activeRow];
  const cx = 175;
  const cy = 152;
  const [cxTerm, cyTerm] = projectIso(-44, -8, 0, cx, cy);

  const pads = [
    { label: 'ROOT', u: 56, v: -28 },
    { label: 'APPS', u: 56, v: 10 },
    { label: 'PKGS', u: 56, v: 48 },
  ];

  return (
    <div className="w-full max-w-xl flex flex-col items-center gap-3 select-none">
      <svg
        viewBox="0 0 360 280"
        className="w-full h-[346px] overflow-visible"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        {/* Branching isometric guide rails connecting CLI console -> target blueprint pads */}
        {pads.map((pad, idx) => {
          const active = current.padIdx === idx;
          const d = isoLinePath(
            [
              [4, -8, 5],
              [24, -8, 5],
              [24, pad.v, 5],
              [38, pad.v, 5],
            ],
            cx,
            cy,
          );
          return (
            <g key={pad.label}>
              <path
                d={d}
                stroke={STROKE_DIM}
                strokeWidth={1.25}
                strokeLinejoin="round"
                strokeLinecap="round"
              />
              {active && (
                <motion.path
                  d={d}
                  stroke={STROKE}
                  strokeWidth={2}
                  strokeDasharray="6 12"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  animate={{ strokeDashoffset: [18, 0] }}
                  transition={{
                    duration: 0.75,
                    repeat: Infinity,
                    ease: 'linear',
                  }}
                />
              )}
            </g>
          );
        })}

        {/* Three target isometric blueprint pads */}
        {pads.map((pad, idx) => {
          const active = current.padIdx === idx;
          const [px, py] = projectIso(pad.u, pad.v, 0, cx, cy);
          return (
            <g key={pad.label}>
              <IsoSlab
                cx={px}
                cy={py}
                zBot={0}
                h={9}
                rx={19}
                ry={15}
                r={4}
                stroke={active ? STROKE : STROKE_DIM}
                strokeWidth={active ? 1.5 : 1.15}
              />
              <g transform={isoTopMatrix(px, py, 9)}>
                <rect
                  x={-13}
                  y={-9}
                  width={26}
                  height={18}
                  rx={3}
                  fill={active ? STROKE : OCCLUDE}
                  stroke={active ? '#fb923c' : STROKE_DIM}
                  strokeWidth={0.9}
                />
                <text
                  x={0}
                  y={3}
                  textAnchor="middle"
                  fill={active ? OCCLUDE : STROKE}
                  fontSize="7.5"
                  fontWeight="700"
                  fontFamily="ui-monospace, monospace"
                >
                  {pad.label}
                </text>
              </g>
            </g>
          );
        })}

        {/* Isometric tilted CLI terminal slab */}
        <IsoSlab
          cx={cxTerm}
          cy={cyTerm}
          zBot={0}
          h={11}
          rx={48}
          ry={34}
          r={7}
          seamOffset={4}
          strokeWidth={1.45}
        />

        {/* CLI prompt rows mapped onto the isometric terminal surface */}
        <g transform={isoTopMatrix(cxTerm, cyTerm, 11)}>
          <rect
            x={-42}
            y={-28}
            width={84}
            height={56}
            rx={4}
            fill={OCCLUDE}
            stroke={STROKE_DIM}
            strokeWidth={1}
          />
          {/* Window header bar */}
          <line
            x1={-42}
            y1={-19}
            x2={42}
            y2={-19}
            stroke={STROKE_DIM}
            strokeWidth={0.9}
          />
          <circle cx={-35} cy={-23.5} r={1.5} fill={STROKE} />
          <circle cx={-30} cy={-23.5} r={1.5} fill={STROKE_DIM} />
          <circle cx={-25} cy={-23.5} r={1.5} fill={STROKE_DIM} />
          <text
            x={36}
            y={-21.5}
            textAnchor="end"
            fill={STROKE_DIM}
            fontSize="6"
            fontFamily="ui-monospace, monospace"
          >
            CLI
          </text>

          {/* 4 interactive prompt rows */}
          {rows.map((row, idx) => {
            const yPos = -11 + idx * 10;
            const isActive = idx === activeRow;
            return (
              <g key={row.key}>
                {isActive && (
                  <rect
                    x={-38}
                    y={yPos - 4.5}
                    width={76}
                    height={8.5}
                    rx={2}
                    fill="rgba(249, 115, 22, 0.16)"
                    stroke={STROKE}
                    strokeWidth={0.7}
                  />
                )}
                <circle
                  cx={-33}
                  cy={yPos}
                  r={1.6}
                  fill={isActive ? STROKE : STROKE_DIM}
                />
                <line
                  x1={-27}
                  y1={yPos}
                  x2={isActive ? 24 : 14 + (idx % 2) * 8}
                  y2={yPos}
                  stroke={isActive ? STROKE : STROKE_DIM}
                  strokeWidth={isActive ? 2 : 1.3}
                  strokeLinecap="round"
                />
                {isActive && (
                  <motion.circle
                    cx={32}
                    cy={yPos}
                    r={1.7}
                    fill={STROKE}
                    animate={{ opacity: [1, 0.2, 1] }}
                    transition={{ duration: 0.85, repeat: Infinity }}
                  />
                )}
              </g>
            );
          })}
        </g>
      </svg>

      {/* Compact single-line live CLI readout */}
      <div className="w-full max-w-md bg-[#060606] border border-zinc-800/90 border-dashed px-3.5 py-2 font-mono text-[11px] flex items-center justify-between gap-3">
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

// 2. Phase 02 — Isometric Radial Dispatch Ring + 3 Parallel Generator Pods
export const DynamicScaffoldingVisual = () => {
  const commands = [
    {
      cmd: 'bunx create-next-app@latest',
      detail: 'apps/web',
      podIdx: 0,
    },
    {
      cmd: 'bunx shadcn@latest init',
      detail: 'Tailwind v4 + Base UI',
      podIdx: 1,
    },
    {
      cmd: 'bunx skills add ...',
      detail: '.agents/skills',
      podIdx: 2,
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
  const cx = 180;
  const cy = 152;
  const [cxHub, cyHub] = projectIso(-54, 24, 0, cx, cy);

  const pods = [
    { label: 'NEXT', u: 44, v: -36 },
    { label: 'UI', u: 44, v: 4 },
    { label: 'SKILLS', u: 44, v: 44 },
  ];

  return (
    <div className="w-full max-w-xl flex flex-col items-center gap-3 select-none">
      <svg
        viewBox="0 0 360 280"
        className="w-full h-[346px] overflow-visible"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        {/* Parallel radial conduits from Dispatch Hub -> 3 Generator Pods */}
        {pods.map((pod, idx) => {
          const active = current.podIdx === idx;
          const d = isoLinePath(
            [
              [-20, 24, 6],
              [2, 24, 6],
              [2, pod.v, 6],
              [18, pod.v, 6],
            ],
            cx,
            cy,
          );
          return (
            <g key={pod.label}>
              <path
                d={d}
                stroke={STROKE_DIM}
                strokeWidth={1.3}
                strokeLinejoin="round"
                strokeLinecap="round"
              />
              <motion.path
                d={d}
                stroke={STROKE}
                strokeWidth={active ? 2 : 1.3}
                strokeDasharray="5 12"
                strokeLinejoin="round"
                strokeLinecap="round"
                opacity={active ? 1 : 0.45}
                animate={{ strokeDashoffset: [17, 0] }}
                transition={{
                  duration: active ? 0.75 : 1.4,
                  repeat: Infinity,
                  ease: 'linear',
                  delay: idx * 0.15,
                }}
              />
            </g>
          );
        })}

        {/* Central-left isometric Dispatch Hub */}
        <IsoSlab
          cx={cxHub}
          cy={cyHub}
          zBot={0}
          h={12}
          rx={34}
          ry={34}
          r={34}
          seamOffset={5}
          strokeWidth={1.45}
        />

        {/* Rotating orbital dispatch ring on top of Hub */}
        <g transform={isoTopMatrix(cxHub, cyHub, 12)}>
          <circle
            cx={0}
            cy={0}
            r={26}
            fill={OCCLUDE}
            stroke={STROKE_DIM}
            strokeWidth={1}
          />
          <motion.g
            animate={{ rotate: 360 }}
            transition={{ duration: 9, repeat: Infinity, ease: 'linear' }}
            style={{ transformOrigin: '0px 0px' }}
          >
            <circle
              cx={0}
              cy={0}
              r={20}
              stroke={STROKE}
              strokeWidth={1.6}
              strokeDasharray="10 7"
            />
            {[0, 90, 180, 270].map((deg) => {
              const rad = (deg * Math.PI) / 180;
              return (
                <circle
                  key={deg}
                  cx={fmt(Math.cos(rad) * 20)}
                  cy={fmt(Math.sin(rad) * 20)}
                  r={2}
                  fill={STROKE}
                />
              );
            })}
          </motion.g>
          <circle cx={0} cy={0} r={10} fill={STROKE} />
          <text
            x={0}
            y={3}
            textAnchor="middle"
            fill={OCCLUDE}
            fontSize="8.5"
            fontWeight="800"
            fontFamily="ui-monospace, monospace"
          >
            &gt;_
          </text>
        </g>

        {/* Three parallel isometric Generator Pods */}
        {pods.map((pod, idx) => {
          const active = current.podIdx === idx;
          const [px, py] = projectIso(pod.u, pod.v, 0, cx, cy);
          return (
            <g key={pod.label}>
              <IsoSlab
                cx={px}
                cy={py}
                zBot={0}
                h={11}
                rx={26}
                ry={18}
                r={5}
                stroke={active ? STROKE : STROKE_DIM}
                strokeWidth={active ? 1.55 : 1.15}
              />
              <g transform={isoTopMatrix(px, py, 11)}>
                <rect
                  x={-20}
                  y={-12}
                  width={40}
                  height={24}
                  rx={3}
                  fill={OCCLUDE}
                  stroke={active ? STROKE : STROKE_DIM}
                  strokeWidth={0.9}
                />
                <text
                  x={-15}
                  y={-2}
                  fill={active ? STROKE : STROKE_DIM}
                  fontSize="7"
                  fontWeight="700"
                  fontFamily="ui-monospace, monospace"
                >
                  {pod.label}
                </text>
                {/* Progress bar track */}
                <rect
                  x={-15}
                  y={4}
                  width={30}
                  height={3.5}
                  rx={1.5}
                  fill="#18181b"
                />
                <motion.rect
                  x={-15}
                  y={4}
                  height={3.5}
                  rx={1.5}
                  fill={active ? STROKE : STROKE_DIM}
                  animate={{ width: active ? [6, 30] : 30 }}
                  transition={{
                    duration: active ? 1.4 : 0.3,
                    ease: [0.23, 1, 0.32, 1],
                  }}
                />
              </g>
            </g>
          );
        })}
      </svg>

      {/* Compact single-line live command strip */}
      <div className="w-full max-w-md bg-[#060606] border border-zinc-800/90 border-dashed px-3.5 py-2 font-mono text-[11px] flex items-center justify-between gap-3">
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

// 3. Phase 03 — Isometric Diamond Star-Mesh (`workspace:*` Core <-> 4 Nodes)
export const WorkspaceResolutionVisual = () => {
  const cx = 180;
  const cy = 152;

  const nodes = [
    { id: 'web', label: 'WEB', u: -54, v: -54, delay: 0 },
    { id: 'ui', label: 'UI', u: 54, v: -54, delay: 0.25 },
    { id: 'srv', label: 'API', u: -54, v: 54, delay: 0.5 },
    { id: 'db', label: 'DB', u: 54, v: 54, delay: 0.75 },
  ];

  const crossLinks: Array<[number, number, number, number]> = [
    [-54, -54, 54, -54],
    [-54, 54, 54, 54],
  ];

  return (
    <div className="w-full max-w-xl flex flex-col items-center gap-3 select-none">
      <svg
        viewBox="0 0 360 280"
        className="w-full h-[346px] overflow-visible"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        {/* Flat isometric coordinate grid diamond */}
        <g transform={isoTopMatrix(cx, cy, 0)}>
          <rect
            x={-72}
            y={-72}
            width={144}
            height={144}
            rx={12}
            fill={OCCLUDE}
            stroke={STROKE_DIM}
            strokeWidth={0.9}
            strokeDasharray="4 4"
            opacity={0.65}
          />
          {/* Expanding radial resolution sonar */}
          <motion.rect
            x={-34}
            y={-34}
            width={68}
            height={68}
            rx={9}
            fill="none"
            stroke={STROKE}
            strokeWidth={1.1}
            style={{ transformOrigin: '0px 0px' }}
            animate={{ scale: [0.9, 1.55], opacity: [0.75, 0] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: 'easeOut' }}
          />
        </g>

        {/* Cross-package horizontal symlink traces */}
        {crossLinks.map(([u1, v1, u2, v2], idx) => {
          const d = isoLinePath(
            [
              [u1, v1, 5],
              [u2, v2, 5],
            ],
            cx,
            cy,
          );
          return (
            <path
              key={idx}
              d={d}
              stroke={STROKE_DIM}
              strokeWidth={1}
              strokeDasharray="3 4"
            />
          );
        })}

        {/* Radial symlink beams + moving packets between center hub & 4 nodes */}
        {nodes.map((node) => {
          const [hx, hy] = projectIso(0, 0, 10, cx, cy);
          const [nx, ny] = projectIso(node.u, node.v, 5, cx, cy);
          const d = `M ${fmt(hx)} ${fmt(hy)} L ${fmt(nx)} ${fmt(ny)}`;
          return (
            <g key={node.id}>
              <path d={d} stroke={STROKE_DIM} strokeWidth={1.3} />
              <motion.path
                d={d}
                stroke={STROKE}
                strokeWidth={1.7}
                strokeDasharray="5 10"
                animate={{ strokeDashoffset: [15, 0] }}
                transition={{
                  duration: 0.9,
                  repeat: Infinity,
                  ease: 'linear',
                  delay: node.delay,
                }}
              />
              <motion.circle
                r={2.4}
                fill={STROKE}
                animate={{
                  cx: [hx, nx],
                  cy: [hy, ny],
                  opacity: [0, 1, 1, 0],
                }}
                transition={{
                  duration: 1.3,
                  repeat: Infinity,
                  ease: 'linear',
                  delay: node.delay,
                }}
              />
            </g>
          );
        })}

        {/* 4 surrounding satellite app/package nodes (back-to-front order) */}
        {nodes.map((node) => {
          const [nx, ny] = projectIso(node.u, node.v, 0, cx, cy);
          return (
            <g key={node.id}>
              <IsoSlab
                cx={nx}
                cy={ny}
                zBot={0}
                h={9}
                rx={22}
                ry={18}
                r={5}
                strokeWidth={1.3}
              />
              <g transform={isoTopMatrix(nx, ny, 9)}>
                <rect
                  x={-15}
                  y={-11}
                  width={30}
                  height={22}
                  rx={3}
                  fill={OCCLUDE}
                  stroke={STROKE_DIM}
                  strokeWidth={0.9}
                />
                <text
                  x={0}
                  y={3}
                  textAnchor="middle"
                  fill={STROKE}
                  fontSize="7.5"
                  fontWeight="700"
                  fontFamily="ui-monospace, monospace"
                >
                  {node.label}
                </text>
              </g>
            </g>
          );
        })}

        {/* Center elevated `workspace:*` core prism */}
        <IsoSlab
          cx={cx}
          cy={cy}
          zBot={8}
          h={14}
          rx={27}
          ry={27}
          r={7}
          seamOffset={5}
          strokeWidth={1.5}
        />

        <g transform={isoTopMatrix(cx, cy, 22)}>
          <rect
            x={-19}
            y={-19}
            width={38}
            height={38}
            rx={5}
            fill={STROKE}
            stroke="#fb923c"
            strokeWidth={0.9}
          />
          <rect
            x={-11}
            y={-5}
            width={13}
            height={10}
            rx={5}
            stroke={OCCLUDE}
            strokeWidth={2}
            fill="none"
          />
          <rect
            x={-2}
            y={-5}
            width={13}
            height={10}
            rx={5}
            stroke={OCCLUDE}
            strokeWidth={2}
            fill="none"
          />
        </g>
      </svg>

      {/* Compact workspace symlink status strip */}
      <div className="w-full max-w-md bg-[#060606] border border-zinc-800/90 border-dashed px-3.5 py-2 font-mono text-[11px] flex items-center justify-between gap-3">
        <span className="text-zinc-400 truncate">pnpm-workspace.yaml</span>
        <span className="inline-flex items-center gap-1.5 text-orange-400 shrink-0">
          <span className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-pulse" />
          workspace:* linked
        </span>
      </div>
    </div>
  );
};
