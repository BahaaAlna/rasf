/*
  The road under the carousel: stones laid along one strip as wide as all
  the slides together, so a stone cut by a slide's edge carries on into
  the next one as you swipe.

  On the first slides the stones are still loose, tossed above the road
  and turned; they settle as the road goes on, and by the middle every
  one is in its place. It ends on a single blue stone: the logo's dot.
*/

import { color } from '../brand';

/** The two sizes: a carousel post (4:5), and the same slides upright for Reels and Stories (9:16). */
export const SLIDE = { width: 1080, height: 1350 };
export const REEL = { width: 1080, height: 1920 };

export const ROAD = { rows: 3, rowHeight: 32, gap: 6 };

/**
 * Where things sit on a slide of this height: the road's top, the line
 * under it, and the top of the room for the words. On a reel the bottom
 * fifth sits under Instagram's own caption and buttons, and the top under
 * its header, so everything is kept clear of both.
 */
export function layout(height: number) {
  const reel = height > SLIDE.height;
  const road = reel ? 1430 : 1112;
  return { road, foot: road + 124, top: reel ? 250 : 106 };
}

/** The highest a loose stone may be tossed, so it stays clear of the words above. */
const LIFT = 250;

/** The site's own greys for its stones (web/src/lib/logo/letters.ts), and how often one is grey. */
const SHADES = ['#55555c', '#8a8a91', '#bcbcc1'];
const SPECKLE = 0.13;

export interface Stone {
  x: number;
  y: number;
  width: number;
  height: number;
  turn: number;
  opacity: number;
  colour: string;
}

/** Repeatable randomness, so every render lays the same road. */
function random(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}

/** How loose the stones still are at x: fully at the start, none past `settled` slides. */
const looseness = (x: number, settled: number) => Math.max(0, 1 - x / (settled * SLIDE.width)) ** 1.6;

export function layRoad(slides: number, top: number): { stones: Stone[]; dot: { x: number; y: number; size: number } } {
  const next = random(79);
  // Short of the last edge, leaving room for the dot.
  const end = slides * SLIDE.width - 300;
  const stones: Stone[] = [];

  for (let row = 0; row < ROAD.rows; row++) {
    const y = top + row * (ROAD.rowHeight + ROAD.gap);
    // Each row starts off a little differently, so the joints never line up.
    let x = -next() * 60;
    while (x < end - 40) {
      const width = Math.min(46 + next() * 74, end - 40 - x);
      const loose = looseness(x, 2.4);
      stones.push({
        x,
        y: y - loose * next() * (LIFT - row * (ROAD.rowHeight + ROAD.gap)),
        width,
        height: ROAD.rowHeight,
        turn: loose * (next() - 0.5) * 70,
        opacity: 1 - loose * 0.6,
        colour: next() < SPECKLE ? SHADES[Math.floor(next() * SHADES.length)] : color.ink,
      });
      x += width + ROAD.gap;
    }
  }

  const size = ROAD.rows * ROAD.rowHeight + (ROAD.rows - 1) * ROAD.gap;
  return { stones, dot: { x: end + 28, y: top, size } };
}
