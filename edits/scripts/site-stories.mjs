/*
  Renders Episode 2's Instagram Stories (src/abusami/SiteStories.tsx), one
  1080 × 1920 PNG each, into out/instagram/stories/abusami-site/.

  Usage: node scripts/site-stories.mjs [n ...]   (default: all 5)
*/

import fs from 'node:fs/promises';
import path from 'node:path';
import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition } from '@remotion/renderer';

const emoji = path.resolve('public/emoji');
if (!(await fs.readdir(emoji).catch(() => [])).length) await import('./emoji.mjs');

const storyCount = 5;
const asked = process.argv.slice(2).map(Number).filter(Boolean);
const dir = path.resolve('out', 'instagram', 'stories', 'abusami-site');
await fs.mkdir(dir, { recursive: true });

const serveUrl = await bundle({ entryPoint: path.resolve('src/index.ts') });
for (let n = 1; n <= storyCount; n++) {
  if (asked.length && !asked.includes(n)) continue;
  const inputProps = { n };
  const composition = await selectComposition({ serveUrl, id: 'AbuSamiSiteStory', inputProps });
  const output = path.join(dir, `${String(n).padStart(2, '0')}.png`);
  await renderStill({ serveUrl, composition, inputProps, output });
  console.log(output);
}
