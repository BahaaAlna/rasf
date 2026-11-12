/*
  Renders the Instagram posts in src/carousel/decks.ts, each into a folder
  named for the day it goes out: out/instagram/<date> <day>/, holding its
  slides (01.png and on, 1080 × 1920) or its video, and caption.txt.

  The work posts' pictures come from the site (web/public/work) and from
  npm run shots (public/shots).

  Usage: node scripts/carousel.mjs [post ...] [--post-size]
         (default: every post, at reel size; --post-size renders 1080 × 1350)
*/

import fs from 'node:fs/promises';
import path from 'node:path';
import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition } from '@remotion/renderer';

const args = process.argv.slice(2);
const id = args.includes('--post-size') ? 'CarouselPost' : 'CarouselReel';
const asked = args.filter((a) => !a.startsWith('--'));

// The site's own pictures of each project, where the slides can reach them.
await fs.cp(path.resolve('../web/public/work'), path.resolve('public/work'), { recursive: true });

const serveUrl = await bundle({ entryPoint: path.resolve('src/index.ts') });
// Node reads the decks' TypeScript itself (Node 23.6 and on), the same file the slides use.
const { decks } = await import('../src/carousel/decks.ts');

const day = (date) => new Date(`${date}T12:00:00Z`).toLocaleDateString('en-GB', { weekday: 'long', timeZone: 'UTC' });

for (const [name, post] of Object.entries(decks)) {
  if (asked.length && !asked.includes(name)) continue;
  const dir = path.resolve('out', 'instagram', `${post.date} ${day(post.date)}`);
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(path.join(dir, 'caption.txt'), post.caption + '\n');
  if (post.video) {
    await fs.copyFile(path.resolve('out', post.video), path.join(dir, post.video));
    console.log(path.join(dir, post.video));
    continue;
  }
  for (let slide = 1; slide <= post.slides.length; slide++) {
    const inputProps = { deck: name, slide };
    const composition = await selectComposition({ serveUrl, id, inputProps });
    const output = path.join(dir, `${String(slide).padStart(2, '0')}.png`);
    await renderStill({ serveUrl, composition, inputProps, output });
  }
  console.log(`${dir} (${post.slides.length} slides)`);
}
