/*
  Photographs our clients' live sites as a phone sees them, for the work
  posts: 393 × 724 points at 2×, the page area inside the iPhone frame
  (src/devices/IPhone.tsx), at a few points down each page.

  Out: public/shots/<project>-<n>.png

  Usage: node scripts/shots.mjs [project ...]   (default: all)
*/

import fs from 'node:fs/promises';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const VIEW = { width: 393, height: 724, deviceScaleFactor: 2, isMobile: true, hasTouch: true };

/** Where to stop on each page, in screen heights from the top. */
export const sites = {
  'tarras-afamia': { url: 'https://tarrasafamia.com', at: [0, 1, 2.2] },
  'shadens-cakes': { url: 'https://shadenscakes.com', at: [0, 1, 2.2] },
  dahab: { url: 'https://dahab-hama.shop', at: [0, 1, 2.2] },
  ecostone: { url: 'https://ecostone-sy.com', at: [0, 1, 2.2] },
};

const asked = process.argv.slice(2);
const dir = path.resolve('public/shots');
await fs.mkdir(dir, { recursive: true });

const browser = await puppeteer.launch({ executablePath: CHROME });
for (const [name, { url, at }] of Object.entries(sites)) {
  if (asked.length && !asked.includes(name)) continue;
  const page = await browser.newPage();
  await page.setViewport(VIEW);
  await page.setUserAgent(
    'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
  );
  // Some sites never go quiet on the network, so wait for the load, then a little more.
  try {
    await page.goto(url, { waitUntil: 'load', timeout: 120000 });
  } catch (error) {
    console.warn(`${name}: ${error.message}, photographing what has loaded`);
  }
  await new Promise((r) => setTimeout(r, 9000));
  for (const [i, screens] of at.entries()) {
    await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), screens * VIEW.height);
    // Long enough for reveals and lazy images to come in.
    await new Promise((r) => setTimeout(r, 1500));
    const file = path.join(dir, `${name}-${i + 1}.png`);
    await page.screenshot({ path: file });
    console.log(file);
  }
  await page.close();
}
await browser.close();
