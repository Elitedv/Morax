import React from 'react';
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

// 1. Zero-Config Workspaces — Isometric stacked workspace plates rising from a cylindrical hub
const WorkspaceConfigWireframe = () => {
  const cx = 120;
  const cy = 148;

  // Three angled workspace cards along the v-axis (back-to-front)
  const cards = [
    { vPos: -17, width: 36, height: 72, zBase: 24, hasGear: false },
    { vPos: 0, width: 38, height: 72, zBase: 24, hasGear: false },
    { vPos: 17, width: 40, height: 72, zBase: 24, hasGear: true },
  ];

  const cardDepth = 2.6;

  return (
    <svg
      viewBox="0 0 240 200"
      className="w-full h-full max-w-[300px] max-h-[248px]"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Cylindrical tiered base */}
      <IsoSlab
        cx={cx}
        cy={cy}
        zBot={0}
        h={24}
        rx={44}
        ry={44}
        r={44}
        seamOffset={17}
        strokeWidth={1.35}
      />

      {/* Concentric recessed slot on cylinder top */}
      <g transform={isoTopMatrix(cx, cy, 24)}>
        <circle
          cx={0}
          cy={0}
          r={36}
          fill={OCCLUDE}
          stroke={STROKE_DIM}
          strokeWidth={1}
        />
        <circle
          cx={0}
          cy={0}
          r={30}
          fill={OCCLUDE}
          stroke={STROKE}
          strokeWidth={1.1}
        />
      </g>

      {/* Side vertical cooling vents on front-right rim of cylinder */}
      {[12, 18, 24].map((uOff, i) => {
        const rad = ((uOff + 18) * Math.PI) / 180;
        const u = 43.5 * Math.cos(rad);
        const v = 43.5 * Math.sin(rad);
        const [x1, y1] = projectIso(u, v, 5, cx, cy);
        const [x2, y2] = projectIso(u, v, 14, cx, cy);
        return (
          <line
            key={i}
            x1={fmt(x1)}
            y1={fmt(y1)}
            x2={fmt(x2)}
            y2={fmt(y2)}
            stroke={STROKE}
            strokeWidth={1.7}
            strokeLinecap="round"
          />
        );
      })}

      {/* Upright workspace module blades (back-to-front painter's order) */}
      {cards.map((card, idx) => {
        const uMin = -card.width / 2;
        const uMax = card.width / 2;
        const vFront = card.vPos + cardDepth / 2;
        const vBack = card.vPos - cardDepth / 2;
        const z0 = card.zBase;
        const z1 = card.zBase + card.height;

        // Top narrow rim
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
        // Right thickness edge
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
        // Front face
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

        return (
          <g key={idx}>
            <path
              d={topRim}
              fill={OCCLUDE}
              stroke={STROKE}
              strokeWidth={1.25}
              strokeLinejoin="round"
            />
            <path
              d={rightEdge}
              fill={OCCLUDE}
              stroke={STROKE}
              strokeWidth={1.25}
              strokeLinejoin="round"
            />
            <path
              d={frontFace}
              fill={OCCLUDE}
              stroke={STROKE}
              strokeWidth={1.35}
              strokeLinejoin="round"
            />

            {/* Config lines mapped directly onto the front card plane */}
            <g transform={isoLeftWallMatrix(uMin, vFront, z1, cx, cy)}>
              <line
                x1={6}
                y1={11}
                x2={card.width - 6}
                y2={11}
                stroke={STROKE}
                strokeWidth={1.3}
                strokeLinecap="round"
              />
              <line
                x1={6}
                y1={18}
                x2={card.width - 10}
                y2={18}
                stroke={STROKE_DIM}
                strokeWidth={1.1}
                strokeLinecap="round"
              />
              <line
                x1={6}
                y1={25}
                x2={card.width - 14}
                y2={25}
                stroke={STROKE_DIM}
                strokeWidth={1.1}
                strokeLinecap="round"
              />

              {/* Gear emblem on the frontmost workspace blade */}
              {card.hasGear && (
                <g transform={`translate(${card.width / 2}, 48)`}>
                  <circle
                    cx={0}
                    cy={0}
                    r={7}
                    stroke={STROKE}
                    strokeWidth={1.2}
                    fill={OCCLUDE}
                  />
                  <circle
                    cx={0}
                    cy={0}
                    r={2.8}
                    stroke={STROKE}
                    strokeWidth={1.1}
                    fill={OCCLUDE}
                  />
                  {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
                    const rad = (deg * Math.PI) / 180;
                    return (
                      <line
                        key={deg}
                        x1={fmt(Math.cos(rad) * 7)}
                        y1={fmt(Math.sin(rad) * 7)}
                        x2={fmt(Math.cos(rad) * 10)}
                        y2={fmt(Math.sin(rad) * 10)}
                        stroke={STROKE}
                        strokeWidth={1.5}
                        strokeLinecap="round"
                      />
                    );
                  })}
                </g>
              )}
            </g>
          </g>
        );
      })}
    </svg>
  );
};

// 2. Orchestrator Engine — Multi-tier server stack wired with orthogonal interconnects + core module
const ScaffoldingEngineWireframe = () => {
  const cx = 120;
  const cy = 140;
  const tiers = [0, 25, 50];

  return (
    <svg
      viewBox="0 0 240 200"
      className="w-full h-full max-w-[300px] max-h-[248px]"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Three stacked isometric chassis layers */}
      {tiers.map((z, idx) => (
        <g key={idx}>
          <IsoSlab
            cx={cx}
            cy={cy}
            zBot={z}
            h={11}
            rx={38}
            ry={38}
            r={5}
            strokeWidth={1.3}
          />

          {/* Left wall vent slots */}
          <g transform={isoLeftWallMatrix(-38, 38, z + 11, cx, cy)}>
            {[9, 14, 19, 24].map((xPos) => (
              <line
                key={xPos}
                x1={xPos}
                y1={3.5}
                x2={xPos}
                y2={8}
                stroke={STROKE}
                strokeWidth={1.2}
                strokeLinecap="round"
              />
            ))}
            <circle cx={65} cy={5.8} r={1.4} fill={STROKE} />
          </g>

          {/* Right wall status indicator bar */}
          <g transform={isoRightWallMatrix(38, 38, z + 11, cx, cy)}>
            <line
              x1={10}
              y1={5.5}
              x2={28}
              y2={5.5}
              stroke={STROKE}
              strokeWidth={1.4}
              strokeLinecap="round"
            />
            <circle cx={60} cy={5.5} r={1.3} fill={STROKE} />
            <circle cx={66} cy={5.5} r={1.3} fill={STROKE} />
          </g>
        </g>
      ))}

      {/* Orthogonal bus routing pipelines connecting layers (clear of vents and bars) */}
      <path
        d={isoLinePath(
          [
            [12, 38, 6],
            [12, 50, 6],
            [12, 50, 56],
            [12, 38, 56],
          ],
          cx,
          cy,
        )}
        stroke={STROKE}
        strokeWidth={1.35}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <path
        d={isoLinePath(
          [
            [12, 50, 31],
            [12, 38, 31],
          ],
          cx,
          cy,
        )}
        stroke={STROKE}
        strokeWidth={1.35}
        strokeLinecap="round"
      />
      <path
        d={isoLinePath(
          [
            [38, -8, 6],
            [50, -8, 6],
            [50, -8, 56],
            [38, -8, 56],
          ],
          cx,
          cy,
        )}
        stroke={STROKE}
        strokeWidth={1.35}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <path
        d={isoLinePath(
          [
            [50, -8, 31],
            [38, -8, 31],
          ],
          cx,
          cy,
        )}
        stroke={STROKE}
        strokeWidth={1.35}
        strokeLinecap="round"
      />

      {/* Top recessed base pad + elevated orchestrator core */}
      <g transform={isoTopMatrix(cx, cy, 61)}>
        <rect
          x={-28}
          y={-28}
          width={56}
          height={56}
          rx={6}
          fill={OCCLUDE}
          stroke={STROKE_DIM}
          strokeWidth={1}
        />
      </g>

      <IsoSlab
        cx={cx}
        cy={cy}
        zBot={67}
        h={8}
        rx={22}
        ry={22}
        r={5}
        strokeWidth={1.35}
      />

      {/* Generator core emblem mapped onto top surface */}
      <g transform={isoTopMatrix(cx, cy, 75)}>
        <rect
          x={-15}
          y={-15}
          width={30}
          height={30}
          rx={4}
          fill={OCCLUDE}
          stroke={STROKE}
          strokeWidth={1.2}
        />
        <path
          d="M -6 5 C -10 5 -11 -1 -6 -2 C -5 -7 3 -8 5 -3 C 10 -3 11 5 6 5 Z"
          fill="none"
          stroke={STROKE}
          strokeWidth={1.5}
          strokeLinejoin="round"
        />
      </g>
    </svg>
  );
};

// 3. PNPM Workspaces — Beveled isometric hardware module with solid glowing PNPM top pad
const PnpmWorkspacesWireframe = () => {
  const cx = 120;
  const cy = 112;

  return (
    <svg
      viewBox="0 0 240 200"
      className="w-full h-full max-w-[300px] max-h-[248px]"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Main rounded isometric compute slab */}
      <IsoSlab
        cx={cx}
        cy={cy}
        zBot={0}
        h={24}
        rx={52}
        ry={52}
        r={14}
        seamOffset={6}
        strokeWidth={1.4}
      />

      {/* Top recessed groove + glowing solid orange PNPM plate */}
      <g transform={isoTopMatrix(cx, cy, 24)}>
        <rect
          x={-41}
          y={-41}
          width={82}
          height={82}
          rx={10}
          fill={OCCLUDE}
          stroke={STROKE_DIM}
          strokeWidth={1.1}
        />
        <rect
          x={-31}
          y={-31}
          width={62}
          height={62}
          rx={8}
          fill={STROKE}
          stroke="#fb923c"
          strokeWidth={1}
        />
        <text
          x={0}
          y={7}
          textAnchor="middle"
          fill={OCCLUDE}
          fontSize="19"
          fontWeight="800"
          letterSpacing="0.06em"
          fontFamily="ui-sans-serif, system-ui, sans-serif"
        >
          PNPM
        </text>
      </g>

      {/* Left-front wall cooling grille (safely above chamfer seam) */}
      <g transform={isoLeftWallMatrix(-52, 52, 24, cx, cy)}>
        {[22, 27, 32, 37, 42].map((xPos) => (
          <line
            key={xPos}
            x1={xPos}
            y1={6.5}
            x2={xPos}
            y2={13.5}
            stroke={STROKE}
            strokeWidth={1.3}
            strokeLinecap="round"
          />
        ))}
      </g>

      {/* Right-front wall status pill + LED dots (safely above chamfer seam) */}
      <g transform={isoRightWallMatrix(52, 52, 24, cx, cy)}>
        <rect
          x={52}
          y={7.5}
          width={14}
          height={5}
          rx={2.5}
          stroke={STROKE}
          strokeWidth={1.2}
          fill={OCCLUDE}
        />
        <circle cx={72} cy={10} r={1.6} fill={STROKE} />
        <circle cx={78} cy={10} r={1.6} fill={STROKE} />
      </g>
    </svg>
  );
};

// 4. Automated Symlinking — Dual-layer linked chassis connected by cross-package pins
const SymlinkWireframe = () => {
  const cx = 120;
  const cy = 140;

  // Visible symlink bridge columns connecting lower tray (z=12) to upper tray (z=42)
  const linkPins: Array<[number, number]> = [
    [-28, 30],
    [28, 30],
    [30, -28],
    [0, 0],
  ];

  return (
    <svg
      viewBox="0 0 240 200"
      className="w-full h-full max-w-[300px] max-h-[248px]"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Lower open package tray */}
      <IsoSlab
        cx={cx}
        cy={cy}
        zBot={0}
        h={12}
        rx={44}
        ry={44}
        r={6}
        strokeWidth={1.3}
      />

      {/* Lower tray recessed internal socket bay */}
      <g transform={isoTopMatrix(cx, cy, 12)}>
        <rect
          x={-34}
          y={-34}
          width={68}
          height={68}
          rx={4}
          fill={OCCLUDE}
          stroke={STROKE_DIM}
          strokeWidth={1.1}
        />
        <line
          x1={-24}
          y1={0}
          x2={24}
          y2={0}
          stroke={STROKE_DIM}
          strokeWidth={0.9}
          strokeDasharray="3 3"
        />
        <line
          x1={0}
          y1={-24}
          x2={0}
          y2={24}
          stroke={STROKE_DIM}
          strokeWidth={0.9}
          strokeDasharray="3 3"
        />
      </g>

      {/* Lower tray front vents & indicator */}
      <g transform={isoLeftWallMatrix(-44, 44, 12, cx, cy)}>
        {[10, 15, 20, 25].map((xPos) => (
          <line
            key={xPos}
            x1={xPos}
            y1={3.5}
            x2={xPos}
            y2={8.5}
            stroke={STROKE}
            strokeWidth={1.3}
            strokeLinecap="round"
          />
        ))}
        <circle cx={72} cy={6} r={1.5} fill={STROKE} />
      </g>

      {/* Symlink vertical interconnect pins bridging lower -> upper layer */}
      {linkPins.map(([u, v], idx) => {
        const [x1, y1] = projectIso(u, v, 12, cx, cy);
        const [x2, y2] = projectIso(u, v, 44, cx, cy);
        return (
          <g key={idx}>
            <line
              x1={fmt(x1)}
              y1={fmt(y1)}
              x2={fmt(x2)}
              y2={fmt(y2)}
              stroke={STROKE}
              strokeWidth={1.5}
              strokeLinecap="round"
            />
            <circle cx={fmt(x1)} cy={fmt(y1)} r={2.3} fill={STROKE} />
          </g>
        );
      })}

      {/* Upper floating workspace tray */}
      <IsoSlab
        cx={cx}
        cy={cy}
        zBot={42}
        h={12}
        rx={44}
        ry={44}
        r={6}
        strokeWidth={1.35}
      />

      {/* Upper tray front vents & port bar */}
      <g transform={isoLeftWallMatrix(-44, 44, 54, cx, cy)}>
        {[10, 15, 20, 25].map((xPos) => (
          <line
            key={xPos}
            x1={xPos}
            y1={3.5}
            x2={xPos}
            y2={8.5}
            stroke={STROKE}
            strokeWidth={1.3}
            strokeLinecap="round"
          />
        ))}
      </g>
      <g transform={isoRightWallMatrix(44, 44, 54, cx, cy)}>
        <line
          x1={14}
          y1={6}
          x2={36}
          y2={6}
          stroke={STROKE}
          strokeWidth={1.5}
          strokeLinecap="round"
        />
        <circle cx={44} cy={6} r={1.5} fill={STROKE} />
      </g>

      {/* Recessed top bay + elevated symlink node badge */}
      <g transform={isoTopMatrix(cx, cy, 54)}>
        <rect
          x={-31}
          y={-31}
          width={62}
          height={62}
          rx={5}
          fill={OCCLUDE}
          stroke={STROKE_DIM}
          strokeWidth={1}
        />
      </g>

      <IsoSlab
        cx={cx}
        cy={cy}
        zBot={58}
        h={7}
        rx={21}
        ry={21}
        r={5}
        strokeWidth={1.35}
      />

      {/* Interlocked link rings inside top plate */}
      <g transform={isoTopMatrix(cx, cy, 65)}>
        <rect
          x={-11}
          y={-5}
          width={13}
          height={10}
          rx={5}
          stroke={STROKE}
          strokeWidth={1.6}
          fill="none"
        />
        <rect
          x={-2}
          y={-5}
          width={13}
          height={10}
          rx={5}
          stroke={STROKE}
          strokeWidth={1.6}
          fill="none"
        />
      </g>
    </svg>
  );
};

// 5. Shared UI Components — Isometric beveled chassis housing Morax's 8-blade component rotor
const SharedUiWireframe = () => {
  const cx = 120;
  const cy = 112;
  const blades = [0, 45, 90, 135, 180, 225, 270, 315];

  return (
    <svg
      viewBox="0 0 240 200"
      className="w-full h-full max-w-[300px] max-h-[248px]"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Main rounded isometric housing */}
      <IsoSlab
        cx={cx}
        cy={cy}
        zBot={0}
        h={24}
        rx={50}
        ry={50}
        r={14}
        seamOffset={6}
        strokeWidth={1.4}
      />

      {/* Recessed top socket + static 8-blade UI rotor */}
      <g transform={isoTopMatrix(cx, cy, 24)}>
        <rect
          x={-37}
          y={-37}
          width={74}
          height={74}
          rx={9}
          fill={OCCLUDE}
          stroke={STROKE}
          strokeWidth={1.15}
        />
        <circle
          cx={0}
          cy={0}
          r={27}
          fill={OCCLUDE}
          stroke={STROKE_DIM}
          strokeWidth={0.9}
        />
        {blades.map((deg) => (
          <g key={deg} transform={`rotate(${deg})`}>
            <path
              d="M -2 -23 L 6 -21 C 8 -16 5 -11 2 -9 L -2.8 -11 C -3.8 -16 -3.2 -20 -2 -23 Z"
              fill={STROKE}
            />
          </g>
        ))}
        <circle
          cx={0}
          cy={0}
          r={7}
          fill={OCCLUDE}
          stroke={STROKE}
          strokeWidth={1.2}
        />
        <circle cx={0} cy={0} r={2.4} fill={STROKE} />
      </g>

      {/* Left-front wall cooling vents (above seam) */}
      <g transform={isoLeftWallMatrix(-50, 50, 24, cx, cy)}>
        {[20, 25, 30, 35].map((xPos) => (
          <line
            key={xPos}
            x1={xPos}
            y1={6.5}
            x2={xPos}
            y2={13.5}
            stroke={STROKE}
            strokeWidth={1.3}
            strokeLinecap="round"
          />
        ))}
      </g>

      {/* Right-front wall status LEDs (above seam) */}
      <g transform={isoRightWallMatrix(50, 50, 24, cx, cy)}>
        <circle cx={58} cy={10} r={1.8} fill={STROKE} />
        <circle cx={66} cy={10} r={1.8} fill={STROKE} />
        <circle cx={74} cy={10} r={1.8} fill={STROKE} />
      </g>
    </svg>
  );
};

// 6. Full Config Control — Stepped concentric contour hub with glowing solid core pad
const ConfigControlWireframe = () => {
  const cx = 120;
  const cy = 112;
  const ringRadii = [43, 39.5, 36, 32.5, 29];

  return (
    <svg
      viewBox="0 0 240 200"
      className="w-full h-full max-w-[300px] max-h-[248px]"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Rounded isometric hub chassis */}
      <IsoSlab
        cx={cx}
        cy={cy}
        zBot={0}
        h={26}
        rx={49}
        ry={49}
        r={16}
        strokeWidth={1.4}
      />

      {/* Concentric stepped contour rings framing solid orange center pad */}
      <g transform={isoTopMatrix(cx, cy, 26)}>
        {ringRadii.map((half, idx) => (
          <rect
            key={half}
            x={-half}
            y={-half}
            width={half * 2}
            height={half * 2}
            rx={13 - idx * 1.1}
            fill="none"
            stroke={STROKE}
            strokeWidth={0.95}
            opacity={0.75 + idx * 0.05}
          />
        ))}

        {/* Solid glowing central config pad */}
        <rect
          x={-23}
          y={-23}
          width={46}
          height={46}
          rx={8}
          fill={STROKE}
          stroke="#fb923c"
          strokeWidth={1}
        />
        <circle cx={0} cy={0} r={3.2} fill={OCCLUDE} />
      </g>

      {/* Left-front wall three glowing status indicator dots */}
      <g transform={isoLeftWallMatrix(-49, 49, 26, cx, cy)}>
        <circle cx={34} cy={13} r={2.4} fill={STROKE} />
        <circle cx={49} cy={13} r={2.4} fill={STROKE} />
        <circle cx={64} cy={13} r={2.4} fill={STROKE} />
      </g>

      {/* Right-front wall subtle recessed seam */}
      <g transform={isoRightWallMatrix(49, 49, 26, cx, cy)}>
        <path
          d="M 20 18 L 76 18"
          stroke={STROKE_DIM}
          strokeWidth={1}
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
};

export {
  WorkspaceConfigWireframe,
  ScaffoldingEngineWireframe,
  PnpmWorkspacesWireframe,
  SymlinkWireframe,
  SharedUiWireframe,
  ConfigControlWireframe,
};
