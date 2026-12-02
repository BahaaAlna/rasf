const SITE = 'https://rasf.studio';
const FIRESTORE = 'https://firestore.googleapis.com/v1/projects/rasf-437ae/databases/(default)/documents';
const INDEXNOW_KEY = '364cccd842a38f85cd70a2affd2a5e89';

async function mapPool(items, limit, fn) {
  const results = new Array(items.length);
  let i = 0;
  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, async () => {
      while (i < items.length) {
        const idx = i++;
        results[idx] = await fn(items[idx], idx);
      }
    }),
  );
  return results;
}

async function fetchText(url) {
  const res = await fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(12000) });
  const text = await res.text();
  return { status: res.status, text };
}

function damascusDate(date = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Damascus' }).format(date);
}

async function main() {
  const today = damascusDate();
  const endpoints = [
    '/robots.txt',
    '/sitemap-index.xml',
    '/sitemap-0.xml',
    '/rss.xml',
    '/en/rss.xml',
    `/${INDEXNOW_KEY}.txt`,
  ];

  let sitemapXml = '';
  const epResults = await mapPool(endpoints, 6, async (ep) => {
    try {
      const r = await fetchText(SITE + ep);
      if (ep === '/sitemap-0.xml') sitemapXml = r.text;
      return { endpoint: ep, status: r.status };
    } catch {
      return { endpoint: ep, status: 'ERR' };
    }
  });

  const urls = [...sitemapXml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(([, block]) => ({
    loc: block.match(/<loc>([^<]+)<\/loc>/)?.[1] ?? '',
    lastmod: block.match(/<lastmod>([^<]+)<\/lastmod>/)?.[1] ?? '',
  }));

  const allInternalLinks = new Set();
  const technicalIssues = [];
  const metaIssues = [];

  const pages = await mapPool(urls, 16, async ({ loc, lastmod }) => {
    const r = await fetchText(loc);
    const html = r.text;
    const title = html.match(/<title>([\s\S]*?)<\/title>/i)?.[1]?.trim() ?? '';
    const desc = html.match(/<meta\s+name="description"\s+content="([^"]*)"/i)?.[1] ?? '';
    const canonical = html.match(/<link\s+rel="canonical"\s+href="([^"]*)"/i)?.[1] ?? '';
    const robots = html.match(/<meta\s+name="robots"\s+content="([^"]*)"/i)?.[1] ?? '';
    const ogImage = html.match(/<meta\s+property="og:image"\s+content="([^"]*)"/i)?.[1] ?? '';
    const hreflangs = [...html.matchAll(/<link\s+rel="alternate"\s+hreflang="([^"]+)"\s+href="([^"]+)"/gi)];
    const h1s = [...html.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/gi)];
    const ldRaw = html.match(/<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/i)?.[1];

    let ldValid = false;
    let orgInfo = null;
    if (ldRaw) {
      try {
        const parsed = JSON.parse(ldRaw);
        ldValid = true;
        const graph = parsed['@graph'] ?? [parsed];
        const org = graph.find((n) => n['@type'] === 'Organization');
        if (org) orgInfo = { email: org.email, telephone: org.telephone, sameAs: org.sameAs ?? [] };
      } catch (e) {
        technicalIssues.push(`JSON-LD غير صالح في \`${loc}\`: ${e.message}`);
      }
    }

    const mainHtml = html.match(/<main[^>]*>([\s\S]*?)<\/main>/i)?.[1] ?? html;
    const links = [...mainHtml.matchAll(/href="([^"]+)"/gi)].map((m) => m[1]);
    for (const href of links) {
      if (href.startsWith('/') && !href.startsWith('//')) {
        const clean = href.split('#')[0];
        if (clean) allInternalLinks.add(clean);
      }
    }

    if (r.status !== 200) technicalIssues.push(`الحالة \`${r.status}\` في ${loc}`);
    if (canonical !== loc) technicalIssues.push(`عدم تطابق \`canonical\` في ${loc}`);
    if (h1s.length !== 1) technicalIssues.push(`عدد وسوم \`H1\` يساوي ${h1s.length} في ${loc}`);
    if (!ldValid) technicalIssues.push(`غياب JSON-LD في ${loc}`);
    if (robots.includes('noindex')) technicalIssues.push(`وجود \`noindex\` في خريطة الموقع لـ ${loc}`);
    if (hreflangs.length < 3) technicalIssues.push(`وسوم \`hreflang\` غير مكتملة في ${loc}`);

    if (!title) {
      metaIssues.push({ severity: 200, loc, detail: 'عنوان الصفحة مفقود' });
    } else if (title.length > 68) {
      metaIssues.push({ severity: title.length, loc, detail: `عنوان طويل (${title.length} حرفاً)` });
    }
    if (!desc) {
      metaIssues.push({ severity: 200, loc, detail: 'وصف الميتا مفقود' });
    } else if (desc.length < 70 || desc.length > 165) {
      metaIssues.push({ severity: desc.length, loc, detail: `طول وصف الميتا (${desc.length} حرفاً)` });
    }

    return { loc, lastmod, title, ogImage, orgInfo };
  });

  const brokenLinks = [];
  const redirectLinks = [];
  await mapPool([...allInternalLinks], 20, async (path) => {
    const res = await fetch(SITE + path, { method: 'HEAD', redirect: 'manual', signal: AbortSignal.timeout(10000) });
    if (res.status >= 400) brokenLinks.push(`${path} (${res.status})`);
    else if (res.status >= 300) redirectLinks.push(`${path} (${res.status})`);
  });

  const badOg = [];
  await mapPool([...new Set(pages.map((p) => p.ogImage).filter(Boolean))], 20, async (img) => {
    const res = await fetch(img, { method: 'HEAD', redirect: 'manual', signal: AbortSignal.timeout(10000) });
    if (res.status !== 200) badOg.push(`${img} (${res.status})`);
  });

  const fsRes = await fetch(`${FIRESTORE}:runQuery`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      structuredQuery: {
        from: [{ collectionId: 'posts' }],
        where: { fieldFilter: { field: { fieldPath: 'draft' }, op: 'EQUAL', value: { booleanValue: false } } },
      },
    }),
  });
  const rows = await fsRes.json();
  const posts = rows
    .filter((r) => r.document)
    .map((r) => {
      const f = r.document.fields ?? {};
      const ar = f.ar?.mapValue?.fields ?? {};
      const en = f.en?.mapValue?.fields ?? {};
      return {
        slug: r.document.name.split('/').pop(),
        category: f.category?.stringValue ?? 'none',
        date: f.date?.timestampValue?.slice(0, 10) ?? '',
        updatedAt: f.updatedAt?.timestampValue?.slice(0, 10) ?? '',
        arTitle: ar.title?.stringValue ?? '',
        enTitle: en.title?.stringValue ?? '',
      };
    })
    .sort((a, b) => b.date.localeCompare(a.date));

  const cutoff = damascusDate(new Date(Date.now() - 7 * 86400_000));
  const recentPosts = posts.filter((p) => p.date >= cutoff);
  const missingTrans = posts.filter((p) => !p.arTitle || !p.enTitle);
  const cats = {};
  for (const p of posts) cats[p.category] = (cats[p.category] ?? 0) + 1;
  const oldest = posts.slice(-5);

  const failedEndpoints = epResults.filter((e) => e.status !== 200);
  const org = pages.find((p) => p.loc === `${SITE}/`)?.orgInfo;
  metaIssues.sort((a, b) => b.severity - a.severity);

  const lines = [];
  lines.push(`# تقرير وخطوات SEO الأسبوعية — رصف (${today})`);
  lines.push('');
  lines.push('## 1. ملخص الصحة التقنية للموقع');
  lines.push('| المؤشر | النتيجة |');
  lines.push('| --- | --- |');
  lines.push(`| الصفحات المفهرسة في Sitemap | **${pages.length}** صفحة |`);
  lines.push(`| المقالات المنشورة | **${posts.length}** مقالاً (برمجة: ${cats.software ?? 0} · تصميم: ${cats.design ?? 0}) |`);
  lines.push(`| ملفات SEO الأساسية (robots / sitemap / RSS / IndexNow) | ${failedEndpoints.length === 0 ? '✅ كلها تعمل (200 OK)' : `❌ أخطاء في: ${failedEndpoints.map((e) => e.endpoint).join('، ')}`} |`);
  lines.push(`| الروابط الداخلية المكسورة | ${brokenLinks.length === 0 ? '✅ 0' : `❌ ${brokenLinks.length}`} |`);
  lines.push(`| سلاسل إعادة التوجيه الداخلية | ${redirectLinks.length === 0 ? '✅ 0' : `⚠️ ${redirectLinks.length}`} |`);
  lines.push(`| صور OG المعطلة | ${badOg.length === 0 ? '✅ 0' : `❌ ${badOg.length}`} |`);
  lines.push(`| مقالات ناقصة الترجمة | ${missingTrans.length === 0 ? '✅ 0' : `⚠️ ${missingTrans.length}`} |`);
  lines.push(`| ملاحظات العناوين وأوصاف الميتا | **${metaIssues.length}** ملاحظة |`);
  lines.push(`| حسابات \`sameAs\` في Schema | ${org?.sameAs?.length ? org.sameAs.join(' · ') : 'غير مضافة'} |`);
  lines.push('');

  if (technicalIssues.length || brokenLinks.length || badOg.length) {
    lines.push('### ⚠️ مشاكل تقنية تتطلب تدخلاً فورياً');
    for (const i of technicalIssues.slice(0, 10)) lines.push(`- [ ] ${i}`);
    for (const l of brokenLinks.slice(0, 10)) lines.push(`- [ ] رابط داخلي مكسور: \`${l}\``);
    for (const o of badOg.slice(0, 10)) lines.push(`- [ ] صورة OG معطلة: \`${o}\``);
    lines.push('');
  }

  lines.push('## 2. طلب فهرسة المقالات الجديدة في Google Search Console');
  if (recentPosts.length === 0) {
    lines.push('- ⚠️ لم يُنشر أي مقال جديد خلال آخر 7 أيام — خطّط لنشر مقال هذا الأسبوع.');
  } else {
    lines.push('افتح **URL Inspection** في Google Search Console واطلب فهرسة الروابط التالية (Bing/Yandex تُبلَّغ تلقائياً عبر IndexNow):');
    for (const p of recentPosts) {
      lines.push(`- [ ] **${p.arTitle || p.slug}** (${p.date})`);
      lines.push(`  - AR: ${SITE}/blog/${p.slug}/`);
      lines.push(`  - EN: ${SITE}/en/blog/${p.slug}/`);
    }
  }
  lines.push('');

  lines.push('## 3. أهم تحسينات العناوين وأوصاف الميتا لهذا الأسبوع');
  if (metaIssues.length === 0) {
    lines.push('- ✅ جميع العناوين وأوصاف الميتا ضمن الطول المثالي.');
  } else {
    lines.push('اختصر هذه الصفحات من لوحة التحكم (`dashboard/`) لتحسين نسبة النقر (CTR) ومنع قص النص في نتائج البحث:');
    for (const m of metaIssues.slice(0, 8)) {
      lines.push(`- [ ] ${m.loc} — ${m.detail}`);
    }
  }
  lines.push('');

  lines.push('## 4. خطة المحتوى والتحديث');
  const nextCategory = (cats.design ?? 0) < (cats.software ?? 0) ? 'التصميم (`design`)' : 'البرمجة (`software`)';
  lines.push(`- [ ] **مقال الأسبوع:** يُفضّل أن يكون في قسم **${nextCategory}** لموازنة المحتوى (حالياً برمجة: ${cats.software ?? 0}، تصميم: ${cats.design ?? 0}).`);
  lines.push('- [ ] **تحديث مقال قديم:** أضف فقرة أو مثالاً جديداً وحدّث أحد أقدم المقالات لتنشيط تاريخ التعديل (`lastmod`):');
  for (const p of oldest) {
    lines.push(`  - \`${p.slug}\` (نُشر: ${p.date} · آخر تحديث: ${p.updatedAt || '—'})`);
  }
  lines.push('');

  lines.push('## 5. قائمة التحقق الأسبوعية اليدوية');
  lines.push('- [ ] مراجعة **Google Search Console → Performance** للكلمات ذات الظهور العالي ونسبة النقر المنخفضة (المراتب 5–15).');
  lines.push('- [ ] مشاركة مقال أو دراسة حالة هذا الأسبوع على **LinkedIn** أو المجتمعات التقنية مع رابط مباشر للموقع.');
  lines.push('- [ ] فحص سرعة الصفحة الرئيسية والمقال الجديد على **PageSpeed Insights** للجوال.');
  lines.push('- [ ] بعد أي تعديل في لوحة التحكم، أعد البناء والنشر على **Cloudflare Pages** حتى تتحدث الصفحات والـ Sitemap.');

  console.log(lines.join('\n'));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
