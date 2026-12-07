/*
  Pure helpers that keep `<title>` and `<meta name="description">` within
  search-engine display limits without cutting words in half or altering the
  visible headings and summaries on the page.
*/

/**
 * Length as written inside an HTML tag or attribute (entities like `&amp;`
 * or `&#39;` take more characters than the glyph they represent).
 */
export function htmlLength(text: string): number {
  let len = 0;
  for (const ch of text) {
    if (ch === '"') len += 6;
    else if (ch === '&' || ch === "'") len += 5;
    else if (ch === '<' || ch === '>') len += 4;
    else len += 1;
  }
  return len;
}

const cleanSpace = (text: string) => text.replace(/\s+/g, ' ').trim();

const TRAILING_STOP_WORDS = /\s+(?:and|or|but|the|a|an|of|in|on|at|to|for|with|from|by|as|where|that|which|how|what|when|who|و|أو|في|من|على|عن|إلى|مع|أن|إن|التي|الذي|بين|حتى|عند)$/iu;

/** Trim `text` cleanly on a clause or word boundary so its HTML length stays ≤ `max`. */
function trimAtWord(text: string, max: number): string {
  if (htmlLength(text) <= max) return text;
  const budget = max - 1; // leave room for the ellipsis
  let end = 0;
  let used = 0;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const step = ch === '"' ? 6 : ch === '&' || ch === "'" ? 5 : ch === '<' || ch === '>' ? 4 : 1;
    if (used + step > budget) break;
    used += step;
    end = i + 1;
  }
  let slice = text.slice(0, end);

  // Prefer ending on a clause separator (comma, colon, dash) near the budget.
  const minClause = Math.floor(end * 0.72);
  let clauseEnd = -1;
  for (const m of slice.matchAll(/[،,;؛:—–](?=\s|$)/gu)) {
    if (m.index! >= minClause) clauseEnd = m.index!;
  }
  if (clauseEnd !== -1) {
    slice = slice.slice(0, clauseEnd);
  } else {
    const space = slice.lastIndexOf(' ');
    if (space > Math.floor(end * 0.55)) slice = slice.slice(0, space);
  }

  slice = slice.replace(/[\s،,;؛:.\-—–]+$/u, '');
  while (TRAILING_STOP_WORDS.test(slice)) {
    slice = slice.replace(TRAILING_STOP_WORDS, '').replace(/[\s،,;؛:.\-—–]+$/u, '');
  }
  return `${slice}…`;
}

/**
 * Search-result `<title>`: appends ` — Brand` when it fits within `max`
 * characters and the title doesn't already name the brand; otherwise keeps
 * the bare title, trimming at a clean clause or word boundary only if needed.
 */
export function seoTitle(title: string | undefined, brand: string, tagline: string, max = 68): string {
  const b = cleanSpace(brand);
  if (!title) return trimAtWord(`${b} — ${cleanSpace(tagline)}`, max);

  const clean = cleanSpace(title);
  const hasBrand = clean.toLowerCase().includes(b.toLowerCase());
  const withBrand = hasBrand ? clean : `${clean} — ${b}`;
  if (htmlLength(withBrand) <= max) return withBrand;
  if (htmlLength(clean) <= max) return clean;

  // Prefer a complete leading question or clause before `:`, `—`, or `-`.
  const question = clean.match(/^(.{36,}?[؟?])\s+/u);
  if (question) {
    const lead = question[1].trim();
    if (htmlLength(lead) <= max) return lead;
  }
  const clause = clean.match(/^(.{38,}?)(?::\s|\s—\s|\s-\s)/u);
  if (clause) {
    const lead = clause[1].trim();
    if (htmlLength(lead) <= max) return lead;
  }
  return trimAtWord(clean, max);
}

/**
 * Search-result `<meta name="description">`: keeps text under `max`
 * characters, preferring a natural sentence boundary before falling back
 * to a word-boundary trim with an ellipsis.
 */
export function seoDescription(text: string, max = 160): string {
  const clean = cleanSpace(text);
  if (htmlLength(clean) <= max) return clean;

  let best = '';
  for (const match of clean.matchAll(/[.؟?!](?=\s|$)/gu)) {
    const candidate = clean.slice(0, match.index! + 1).trim();
    const len = htmlLength(candidate);
    if (len <= max && len >= 85) best = candidate;
  }
  if (best) return best;

  return trimAtWord(clean, max);
}
