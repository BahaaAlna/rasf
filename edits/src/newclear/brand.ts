/*
  NewClear79's identity, as the reel needs it: the colours from the
  palette slide, and the star's outline and construction lines lifted
  from the identity PDF (page space: 1920 × 1080). The other marks are
  cut out of the same PDF into public/newclear79/.
*/

import grid from '../../public/newclear79/grid.json';

export const nc = {
  black: '#0b0b0d',
  charcoal: '#2a2a2e',
  lime: '#c7ff3d',
  orange: '#f66b34',
  white: '#f8f8f8',
  grey: '#aaaaaa',
};

export const palette = [nc.black, nc.charcoal, nc.lime, nc.orange, nc.white];

/** The star, one compound shape, in page space. */
export const star = {
  transform: 'matrix(1,0,0,-1,1018.97,541.9943)',
  d: 'M0 0V-.34H145.6V-57.59H.61V-56.98H0V-57.59H.61V-202.57H-56.64V-57.23H-57.12L-142.25-202.57H-203.49L-118.54-57.58-117.95-57.23H-117.94V-56.98H-118.19L-118.54-57.58-263.54-142.52V-81.28L-118.19 3.85V4.33H-263.54V61.58H-118.55L-118.19 60.97H-117.94V61.58H-118.55L-203.49 206.56H-142.25L-56.97 60.97H-56.64V206.56H.61V61.57L0 61.22V60.97H.61V61.57L145.6 146.51V85.27Z',
  // Its box, and the middle the reel turns and scales it about.
  box: { x: 755.43, y: 335.43, size: 409.14 },
  cx: 960,
  cy: 540,
};

type Point = [number, number];

/*
  The star as it is built: a square core and eight arms around it, read
  off the outline above. Each arm is its two corners on the core (base)
  and its two at the far end (tip), clockwise from the top.
*/
export const core: Point[] = [
  [900.42, 480.41],
  [1019.58, 480.41],
  [1019.58, 599.58],
  [900.42, 599.58],
];

export const arms: { base: [Point, Point]; tip: [Point, Point] }[] = [
  { base: [[962.33, 480.41], [1019.58, 480.41]], tip: [[1019.58, 335.43], [962.33, 335.43]] },
  { base: [[1019.58, 480.42], [1019.58, 541.99]], tip: [[1164.57, 456.72], [1164.57, 395.48]] },
  { base: [[1019.58, 542.33], [1019.58, 599.58]], tip: [[1164.57, 599.58], [1164.57, 542.33]] },
  { base: [[1019.58, 599.58], [962.33, 599.58]], tip: [[962.33, 744.56], [1019.58, 744.56]] },
  { base: [[961.85, 599.22], [900.43, 599.57]], tip: [[815.48, 744.56], [876.72, 744.56]] },
  { base: [[900.78, 538.14], [900.43, 599.57]], tip: [[755.43, 684.51], [755.43, 623.27]] },
  { base: [[900.78, 480.41], [900.78, 537.66]], tip: [[755.43, 537.66], [755.43, 480.41]] },
  { base: [[900.42, 480.41], [962.0, 481.02]], tip: [[876.72, 335.43], [815.48, 335.43]] },
];

/** The 18 construction lines (x1, y1, x2, y2), in page space. */
export const lines = grid as [number, number, number, number][];

/** The logo variations, each with the ground it sits on. Tile 6 is left out: its ground is a gradient. */
export const tiles = [
  { src: 'newclear79/tile-1.png', ground: '#f8f8f8' },
  { src: 'newclear79/tile-2.png', ground: '#2a2a2d' },
  { src: 'newclear79/tile-3.png', ground: '#0a0a0d' },
  { src: 'newclear79/tile-4.png', ground: '#f8f8f8' },
  { src: 'newclear79/tile-5.png', ground: '#2a2a2d' },
  { src: 'newclear79/tile-7.png', ground: '#f8f8f8' },
  { src: 'newclear79/tile-8.png', ground: '#2a2a2d' },
  { src: 'newclear79/tile-9.png', ground: '#c6ff3c' },
];

export const credit = {
  ar: { kind: 'هوية بصرية', by: 'من تصميم' },
  en: { kind: 'Brand identity', by: 'Designed by' },
};
