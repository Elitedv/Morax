import React from 'react';

export const COS30 = 0.8660254;
export const SIN30 = 0.5;

export const STROKE = '#f97316';
export const STROKE_DIM = '#c2410c';
export const OCCLUDE = '#0b0b0b';

export const fmt = (n: number): string => n.toFixed(2);

export const projectIso = (
  u: number,
  v: number,
  z: number,
  cx: number,
  cy: number,
): [number, number] => [cx + (u - v) * COS30, cy + (u + v) * SIN30 - z];

export const ptStr = (p: [number, number]): string =>
  `${fmt(p[0])} ${fmt(p[1])}`;

export const isoTopMatrix = (cx: number, cy: number, z = 0): string =>
  `matrix(${fmt(COS30)} ${fmt(SIN30)} ${fmt(-COS30)} ${fmt(SIN30)} ${fmt(cx)} ${fmt(cy - z)})`;

export const isoLeftWallMatrix = (
  u0: number,
  v0: number,
  z0: number,
  cx: number,
  cy: number,
): string => {
  const [sx, sy] = projectIso(u0, v0, z0, cx, cy);
  return `matrix(${fmt(COS30)} ${fmt(SIN30)} 0 1 ${fmt(sx)} ${fmt(sy)})`;
};

export const isoRightWallMatrix = (
  u0: number,
  v0: number,
  z0: number,
  cx: number,
  cy: number,
): string => {
  const [sx, sy] = projectIso(u0, v0, z0, cx, cy);
  return `matrix(${fmt(COS30)} ${fmt(-SIN30)} 0 1 ${fmt(sx)} ${fmt(sy)})`;
};

/**
 * Sample points along the front isometric silhouette (leftmost tangent to rightmost tangent)
 * of a rounded rectangle centered at (0, 0) in the (u, v) plane.
 */
const sampleFrontSilhouette = (
  rx: number,
  ry: number,
  r: number,
  stepsPerCorner = 8,
): Array<[number, number]> => {
  const cr = Math.min(r, rx, ry);
  const pts: Array<[number, number]> = [];

  const pushArc = (
    cu: number,
    cv: number,
    startDeg: number,
    endDeg: number,
    includeFirst: boolean,
  ) => {
    const startIdx = includeFirst ? 0 : 1;
    for (let i = startIdx; i <= stepsPerCorner; i++) {
      const deg = startDeg + ((endDeg - startDeg) * i) / stepsPerCorner;
      const rad = (deg * Math.PI) / 180;
      pts.push([cu + cr * Math.cos(rad), cv + cr * Math.sin(rad)]);
    }
  };

  if (cr <= 0.01) {
    return [
      [-rx, ry],
      [rx, ry],
      [rx, -ry],
    ];
  }

  pushArc(-rx + cr, ry - cr, 135, 90, true);
  pushArc(rx - cr, ry - cr, 90, 0, rx - cr > -rx + cr + 0.01);
  pushArc(rx - cr, -ry + cr, 0, -45, ry - cr > -ry + cr + 0.01);

  return pts;
};

/**
 * Sample full closed perimeter of a rounded rectangle in the (u, v) plane.
 */
const sampleFullPerimeter = (
  rx: number,
  ry: number,
  r: number,
  stepsPerCorner = 8,
): Array<[number, number]> => {
  const cr = Math.min(r, rx, ry);
  if (cr <= 0.01) {
    return [
      [-rx, -ry],
      [rx, -ry],
      [rx, ry],
      [-rx, ry],
    ];
  }

  const pts: Array<[number, number]> = [];
  const corners: Array<[number, number, number, number]> = [
    [-rx + cr, ry - cr, 180, 90],
    [rx - cr, ry - cr, 90, 0],
    [rx - cr, -ry + cr, 0, -90],
    [-rx + cr, -ry + cr, -90, -180],
  ];

  corners.forEach(([cu, cv, s, e], cIdx) => {
    for (let i = cIdx === 0 ? 0 : 1; i <= stepsPerCorner; i++) {
      const deg = s + ((e - s) * i) / stepsPerCorner;
      const rad = (deg * Math.PI) / 180;
      pts.push([cu + cr * Math.cos(rad), cv + cr * Math.sin(rad)]);
    }
  });

  return pts;
};

export interface IsoBoxPaths {
  topPath: string;
  skirtPath: string;
  contourAt: (z: number) => string;
}

/**
 * Computes exact SVG paths for an isometric rounded prism or cylinder (when rx === ry === r).
 */
export const buildIsoBox = (
  cx: number,
  cy: number,
  zBot: number,
  h: number,
  rx: number,
  ry: number,
  r: number,
): IsoBoxPaths => {
  const zTop = zBot + h;
  const topUv = sampleFullPerimeter(rx, ry, r);
  const topPts = topUv.map(([u, v]) => projectIso(u, v, zTop, cx, cy));
  const topPath = `M ${topPts.map(ptStr).join(' L ')} Z`;

  const frontUv = sampleFrontSilhouette(rx, ry, r);
  const topFront = frontUv.map(([u, v]) => projectIso(u, v, zTop, cx, cy));
  const botFront = [...frontUv]
    .reverse()
    .map(([u, v]) => projectIso(u, v, zBot, cx, cy));

  const skirtPath = `M ${topFront.map(ptStr).join(' L ')} L ${botFront.map(ptStr).join(' L ')} Z`;

  const contourAt = (z: number) => {
    const pts = frontUv.map(([u, v]) => projectIso(u, v, z, cx, cy));
    return `M ${pts.map(ptStr).join(' L ')}`;
  };

  return { topPath, skirtPath, contourAt };
};

export const isoPolyPath = (
  pts3d: Array<[number, number, number]>,
  cx: number,
  cy: number,
): string => {
  const projected = pts3d.map(([u, v, z]) => projectIso(u, v, z, cx, cy));
  return `M ${projected.map(ptStr).join(' L ')} Z`;
};

export const isoLinePath = (
  pts3d: Array<[number, number, number]>,
  cx: number,
  cy: number,
): string => {
  const projected = pts3d.map(([u, v, z]) => projectIso(u, v, z, cx, cy));
  return `M ${projected.map(ptStr).join(' L ')}`;
};

/**
 * Reusable 3D isometric slab component with optional chamfer seam line.
 */
export const IsoSlab = ({
  cx,
  cy,
  zBot,
  h,
  rx,
  ry,
  r,
  seamOffset,
  stroke = STROKE,
  strokeWidth = 1.35,
  topFill = OCCLUDE,
}: {
  cx: number;
  cy: number;
  zBot: number;
  h: number;
  rx: number;
  ry: number;
  r: number;
  seamOffset?: number;
  stroke?: string;
  strokeWidth?: number;
  topFill?: string;
}) => {
  const box = buildIsoBox(cx, cy, zBot, h, rx, ry, r);
  return (
    <g>
      <path
        d={box.skirtPath}
        fill={OCCLUDE}
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      {seamOffset !== undefined && (
        <path
          d={box.contourAt(zBot + seamOffset)}
          fill="none"
          stroke={STROKE_DIM}
          strokeWidth={0.9}
          strokeLinecap="round"
        />
      )}
      <path
        d={box.topPath}
        fill={topFill}
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </g>
  );
};
