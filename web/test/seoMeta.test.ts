import assert from 'node:assert/strict';
import { test } from 'node:test';
import { htmlLength, seoDescription, seoTitle } from '../src/lib/seoMeta.ts';

test('seoTitle appends brand when it fits and drops brand suffix when tight', () => {
  assert.equal(seoTitle('Software', 'Rasf', 'Software & design'), 'Software — Rasf');
  assert.equal(
    seoTitle('Tarras Afamia — Restaurant website in Hama with ordering and booking', 'Rasf', 'Studio'),
    'Tarras Afamia — Restaurant website in Hama with ordering and booking',
  );
});

test('seoTitle does not duplicate brand name already present in title', () => {
  const out = seoTitle("Hello, we're Rasf: a software studio from Syria", 'Rasf', 'Studio');
  assert.equal(out, "Hello, we're Rasf: a software studio from Syria");
});

test('seoTitle uses clean leading clause or word boundary for long titles', () => {
  const en = seoTitle(
    'A restaurant website with direct ordering and table booking: what you need and why it pays off',
    'Rasf',
    'Studio',
  );
  assert.equal(en, 'A restaurant website with direct ordering and table booking');
  assert.ok(htmlLength(en) <= 68);

  const ar = seoTitle(
    'السعر الثابت أم السعة الثابتة أم العقد الشهري؟ كيف تختار نموذج التعاقد مع شركة برمجة',
    'رصف',
    'استوديو',
  );
  assert.equal(ar, 'السعر الثابت أم السعة الثابتة أم العقد الشهري؟');
  assert.ok(htmlLength(ar) <= 68);
});

test('seoDescription keeps ideal text, prefers sentence boundary, and trims cleanly', () => {
  const ok = 'A clean summary that already sits comfortably inside the search snippet budget.';
  assert.equal(seoDescription(ok), ok);

  const twoSentences =
    'What it means for your site to be usable by everyone, including people with disabilities and older people. Small details that make a big difference, and why they help everyone.';
  assert.equal(
    seoDescription(twoSentences),
    'What it means for your site to be usable by everyone, including people with disabilities and older people.',
  );

  const longSingle =
    'A bilingual website and learning platform for nutritionist Salam Muty and Wellness & Salam Clinic: clinic tracks and subscriptions, video courses, interactive self-checks, and a blog.';
  const trimmed = seoDescription(longSingle);
  assert.ok(htmlLength(trimmed) <= 160);
  assert.ok(trimmed.endsWith('…'));
  assert.ok(!trimmed.endsWith(' …'));
});
