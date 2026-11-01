/*
  The NewClear star, drawn from its own outline, in a group that maps
  page space (the PDF's 1920 × 1080) onto the frame: the star's middle
  lands on (x, y) and it is `size` pixels across.

  `build` draws it as it is made instead: the square core scaled by
  `core` (0–1) and each arm grown out of the core by `arm(i)` (0–1).
  Once everything is at 1, leave `build` off for the exact outline.
*/

import type { ReactNode } from 'react';
import { arms, core, star } from './brand';

interface Props {
  x: number;
  y: number;
  size: number;
  color: string;
  build?: { core: number; arm: (i: number) => number };
  /** More drawing in the same page space, under the star. */
  children?: ReactNode;
}

export const pageToFrame = (x: number, y: number, size: number) => {
  const k = size / star.box.size;
  return `translate(${x - star.cx * k} ${y - star.cy * k}) scale(${k})`;
};

type Point = [number, number];
const lerp = (a: Point, b: Point, t: number): Point => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const area = (p: Point[]) => p.reduce((s, [x, y], i) => s + x * p[(i + 1) % p.length][1] - p[(i + 1) % p.length][0] * y, 0);

/*
  Every piece as one path, all wound the same way, so they fill as one
  shape: drawn apart, their shared edges show as hairlines.
*/
function outline(pieces: Point[][]) {
  return pieces
    .map((p) => (area(p) < 0 ? [...p].reverse() : p))
    .map((p) => `M${p.map(([x, y]) => `${x} ${y}`).join('L')}Z`)
    .join('');
}

export const Star = ({ x, y, size, color, build, children }: Props) => (
  <g transform={pageToFrame(x, y, size)}>
    {children}
    {build ? (
      <path
        fill={color}
        d={outline([
          core.map((p) => lerp([star.cx, star.cy], p, build.core)),
          ...arms
            .map(({ base, tip }, i) => ({ base, tip, t: build.arm(i) }))
            .filter(({ t }) => t > 0)
            .map(({ base, tip, t }) => [base[0], base[1], lerp(base[1], tip[0], t), lerp(base[0], tip[1], t)]),
        ])}
      />
    ) : (
      <path transform={star.transform} d={star.d} fill={color} />
    )}
  </g>
);
