// Prerenders one static HTML file per project: dist/project/<id>/index.html
// Each file carries full OG/Twitter tags (absolute URLs) so shared project
// links unfurl with their screenshot: social crawlers don't run JS and never
// see hash routes, so the SPA alone can't do this. Browsers hitting the file
// are instantly redirected into the matching hash route.
//
// Runs as part of `npm run build`. Pure node:fs/path/url. Never fails the
// build, worst case it warns and the deploy proceeds without stubs.
//
// Env:
//   OG_SITE_URL: public origin, e.g. https://aayushnp.com
//                 (defaults to the canonical domain)
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderAbout } from './about-page.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const SITE = (process.env.OG_SITE_URL || 'https://aayushnp.com').replace(/\/$/, '');

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

try {
  const dataPath = join(root, 'public', 'data', 'projects.json');
  if (!existsSync(dataPath)) {
    console.warn('prerender: public/data/projects.json missing, skipping.');
    process.exit(0);
  }
  const data = JSON.parse(readFileSync(dataPath, 'utf8'));
  const items = [...(data.featured || []), ...(data.archive || [])];
  if (items.length === 0) {
    console.warn('prerender: no projects found, skipping.');
    process.exit(0);
  }

  let n = 0;
  for (const p of items) {
    const id = encodeURIComponent(String(p.id));
    const pretty = `${SITE}/project/${id}`;
    const title = `${p.title || 'Project'} | Aayush Neupane`;
    const desc = p.description || 'A project by Aayush Neupane.';
    // Prefer the generated social card (scripts/generate_og_cards.py), then
    // the project screenshot, then the default logo.
    const ogFile = `assets/og/${String(p.id).replace(/[^A-Za-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '') || 'project'}.png`;
    const hasCard = existsSync(join(root, 'public', ogFile));
    const img = hasCard
      ? `${SITE}/${ogFile}`
      : typeof p.image === 'string' && p.image.startsWith('/')
        ? `${SITE}${p.image}`
        : `${SITE}/assets/images/profile/logo.jpg`;
    // Fixed dimensions only when the generated 1200x630 card is used.
    const cardDims = hasCard
      ? '<meta property="og:image:width" content="1200" />\n<meta property="og:image:height" content="630" />\n'
      : '';
    const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}" />
<link rel="canonical" href="${esc(pretty)}" />
<meta property="og:type" content="article" />
<meta property="og:site_name" content="Aayush Neupane" />
<meta property="og:title" content="${esc(title)}" />
<meta property="og:description" content="${esc(desc)}" />
<meta property="og:url" content="${esc(pretty)}" />
<meta property="og:image" content="${esc(img)}" />
${cardDims}<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="${esc(title)}" />
<meta name="twitter:description" content="${esc(desc)}" />
<meta name="twitter:image" content="${esc(img)}" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="robots" content="index, follow" />
<script type="application/ld+json">${esc(JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'CreativeWork',
      name: p.title,
      description: p.description,
      url: pretty,
      image: img,
      author: { '@type': 'Person', name: 'Aayush Neupane', url: 'https://aayushnp.com/' },
      keywords: (p.techStack || []).join(', '),
    }))}</script>
<script>try{var m=location.pathname.match(/\\/project\\/([^/]+)\\/?$/);var pid=m?decodeURIComponent(m[1]):"${esc(id)}";var base=location.pathname.replace(/\\/project\\/[^/]+\\/?$/,"")||"/";base=base.replace(/\\/$/,"");location.replace(base+"/#/project/"+pid);}catch(e){}</script>
</head>
<body>
<main style="max-width:48rem;margin:0 auto;padding:2rem 1.5rem;font-family:system-ui,sans-serif;line-height:1.6">
<h1>${esc(p.title || 'Project')}</h1>
<p>${esc(desc)}</p>
<p>By <a href="${SITE}/">Aayush Neupane (Aayush NP)</a>.</p>
<p><a href="${esc(pretty)}">Open the case study</a></p>
</main>
</body>
</html>
`;
    const outDir = join(root, 'dist', 'project', String(p.id));
    mkdirSync(outDir, { recursive: true });
    writeFileSync(join(outDir, 'index.html'), html);
    n++;
  }

  // Gallery frames get the same treatment: one static stub per photo so a
  // shared /gallery/:id link unfurls with the photo and its title.
  let g = 0;
  try {
    const galPath = join(root, 'public', 'data', 'gallery.json');
    if (existsSync(galPath)) {
      const gal = JSON.parse(readFileSync(galPath, 'utf8'));
      const seen = new Set();
      const frames = [...(gal.featured || []), ...(gal.photos || [])].filter((f) => {
        const key = String(f.id);
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });
      for (const f of frames) {
        const id = encodeURIComponent(String(f.id));
        const pretty = `${SITE}/gallery/${id}`;
        const title = `${f.title || 'Photo'} | Aayush Neupane`;
        const desc = f.story || f.title || 'A photograph by Aayush Neupane.';
        const card = `assets/og/gallery-${String(f.id).replace(/[^A-Za-z0-9_-]+/g, '-')}.jpg`;
        const hasCard = existsSync(join(root, 'public', card));
        const img = hasCard
          ? `${SITE}/${card}`
          : typeof f.src === 'string' && f.src.startsWith('/')
            ? `${SITE}${f.src}`
            : `${SITE}/assets/images/profile/logo.jpg`;
        const cardDims = hasCard
          ? '<meta property="og:image:width" content="1200" />\n<meta property="og:image:height" content="630" />\n'
          : '';
        const ghtml = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}" />
<link rel="canonical" href="${esc(pretty)}" />
<meta property="og:type" content="article" />
<meta property="og:site_name" content="Aayush Neupane" />
<meta property="og:title" content="${esc(title)}" />
<meta property="og:description" content="${esc(desc)}" />
<meta property="og:url" content="${esc(pretty)}" />
<meta property="og:image" content="${esc(img)}" />
${cardDims}<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="${esc(title)}" />
<meta name="twitter:description" content="${esc(desc)}" />
<meta name="twitter:image" content="${esc(img)}" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="robots" content="index, follow" />
<script type="application/ld+json">${esc(JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'Photograph',
          name: f.title,
          description: desc,
          url: pretty,
          image: img,
          author: { '@type': 'Person', name: 'Aayush Neupane', url: `${SITE}/` },
        }))}</script>
<script>try{var m=location.pathname.match(/\\/gallery\\/([^/]+)\\/?$/);var pid=m?decodeURIComponent(m[1]):"${esc(id)}";var base=location.pathname.replace(/\\/gallery\\/[^/]+\\/?$/,"")||"/";base=base.replace(/\\/$/,"");location.replace(base+"/#/gallery/"+pid);}catch(e){}</script>
</head>
<body>
<main style="max-width:48rem;margin:0 auto;padding:2rem 1.5rem;font-family:system-ui,sans-serif;line-height:1.6">
<h1>${esc(f.title || 'Photo')}</h1>
<p>${esc(desc)}</p>
<p>Photograph by <a href="${SITE}/">Aayush Neupane</a>.</p>
<p><a href="${esc(pretty)}">Open the photo</a></p>
</main>
</body>
</html>
`;
        const outDir = join(root, 'dist', 'gallery', String(f.id));
        mkdirSync(outDir, { recursive: true });
        writeFileSync(join(outDir, 'index.html'), ghtml);
        g++;
      }
    }
  } catch (err) {
    console.warn(`prerender: gallery stubs skipped (${err && err.message ? err.message : err})`);
  }

  // Poems get one static stub each so a shared /writing/:slug link unfurls
  // with the poem's own title and description, then lands on the hash route.
  let w = 0;
  const poemUrls = [];
  const poemList = [];
  try {
    const poemPath = join(root, 'src', 'data', 'poems.json');
    if (existsSync(poemPath)) {
      const poems = JSON.parse(readFileSync(poemPath, 'utf8')).poems || [];
      for (const poem of poems) {
        const slug = encodeURIComponent(poem.slug);
        const pretty = `${SITE}/writing/${slug}`;
        const title = `${poem.translit || poem.title} | Aayush Neupane`;
        const desc = poem.description || 'A poem by Aayush Neupane.';
        const img = `${SITE}/assets/images/profile/logo.jpg`;
        const whtml = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}" />
<link rel="canonical" href="${esc(pretty)}" />
<meta property="og:type" content="article" />
<meta property="og:site_name" content="Aayush Neupane" />
<meta property="og:title" content="${esc(title)}" />
<meta property="og:description" content="${esc(desc)}" />
<meta property="og:url" content="${esc(pretty)}" />
<meta property="og:image" content="${esc(img)}" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="${esc(title)}" />
<meta name="twitter:description" content="${esc(desc)}" />
<meta name="twitter:image" content="${esc(img)}" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="robots" content="index, follow" />
<script type="application/ld+json">${esc(JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'CreativeWork',
          name: poem.title,
          alternativeHeadline: poem.translit,
          description: desc,
          url: pretty,
          image: img,
          inLanguage: poem.lang === 'ne' ? 'ne' : 'en',
          author: { '@type': 'Person', name: 'Aayush Neupane', url: `${SITE}/` },
        }))}</script>
<script>try{var m=location.pathname.match(/\\/writing\\/([^/]+)\\/?$/);var pid=m?decodeURIComponent(m[1]):"${esc(poem.slug)}";var base=location.pathname.replace(/\\/writing\\/[^/]+\\/?$/,"")||"/";base=base.replace(/\\/$/,"");location.replace(base+"/#/writing/"+pid);}catch(e){}</script>
</head>
<body>
<main style="max-width:48rem;margin:0 auto;padding:2rem 1.5rem;font-family:system-ui,sans-serif;line-height:1.7">
<h1>${esc(poem.translit || poem.title)}</h1>
<p>${esc(desc)}</p>
<p><em>${esc(poem.title)}</em>${poem.date ? ` · ${esc(poem.date)}` : ''}</p>
${(poem.stanzas || [])
  .map((stanza) => `<p>${stanza.map((lineText) => esc(lineText)).join('<br />')}</p>`)
  .join('\n')}
<p>By <a href="${SITE}/">Aayush Neupane</a>.</p>
<p><a href="${esc(pretty)}">Open the poem</a></p>
</main>
</body>
</html>
`;
        const outDir = join(root, 'dist', 'writing', String(poem.slug));
        mkdirSync(outDir, { recursive: true });
        writeFileSync(join(outDir, 'index.html'), whtml);
        poemUrls.push(
          `  <url>\n    <loc>${SITE}/writing/${slug}</loc>\n    <lastmod>${new Date().toISOString().slice(0, 10)}</lastmod>\n    <changefreq>yearly</changefreq>\n    <priority>0.7</priority>\n  </url>`
        );
        poemList.push({ loc: pretty, title: poem.translit || poem.title });
        w++;
      }
    }
  } catch (err) {
    console.warn(`prerender: poem stubs skipped (${err && err.message ? err.message : err})`);
  }

  // Sitemap with one entry per project (dist-only; public source untouched).
  const today = new Date().toISOString().slice(0, 10);

  // Dedicated About page: a designed, crawlable profile page for name searches.
  const aboutHtml = renderAbout({ site: SITE, today });
  mkdirSync(join(root, 'dist', 'about'), { recursive: true });
  writeFileSync(join(root, 'dist', 'about', 'index.html'), aboutHtml);

  const galUrls = [];
  try {
    const galPath = join(root, 'public', 'data', 'gallery.json');
    if (existsSync(galPath)) {
      const gal = JSON.parse(readFileSync(galPath, 'utf8'));
      const seen = new Set();
      for (const f of [...(gal.featured || []), ...(gal.photos || [])]) {
        const key = String(f.id);
        if (seen.has(key)) continue;
        seen.add(key);
        galUrls.push(
          `  <url>\n    <loc>${SITE}/gallery/${encodeURIComponent(key)}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>yearly</changefreq>\n    <priority>0.6</priority>\n  </url>`
        );
      }
    }
  } catch {
    /* gallery sitemap entries are optional */
  }
  const urls = [
    `  <url>\n    <loc>${SITE}/</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>1.0</priority>\n  </url>`,
    `  <url>\n    <loc>${SITE}/about/</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.9</priority>\n  </url>`,
    ...items.map(
      (p) =>
        `  <url>\n    <loc>${SITE}/project/${encodeURIComponent(String(p.id))}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.8</priority>\n  </url>`
    ),
    ...galUrls,
    ...poemUrls,
  ];
  writeFileSync(
    join(root, 'dist', 'sitemap.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`
  );

  // llms.txt: plain-text guide for LLMs / AI answer engines (llmstxt.org).
  // Generated from the same data as the sitemap so it never drifts.
  const oneLine = (s, max = 220) => {
    const t = String(s ?? '').replace(/\s+/g, ' ').trim();
    if (t.length <= max) return t;
    return `${t.slice(0, max - 1).replace(/\s+\S*$/, '')}…`;
  };
  const llms = [
    '# Aayush Neupane | Web & Game Developer',
    '',
    '> Aayush Neupane is a web and game developer based in Jhapa, Nepal. He builds',
    '> websites with React, TypeScript and Supabase, games in Unity, and embedded',
    '> electronics with ESP32. Open for freelance web projects.',
    '> Also known as Aayush NP, AayushNP or aayushnp; his site is https://aayushnp.com/.',
    '',
    '## Projects',
    ...items.map((p) => {
      const caseUrl = `${SITE}/project/${encodeURIComponent(String(p.id))}`;
      const head = p.liveUrl ? `[${p.title}](${p.liveUrl})` : `[${p.title}](${caseUrl})`;
      const desc = oneLine(p.description);
      const tail = p.liveUrl ? ` Case study: ${caseUrl}` : '';
      return desc ? `- ${head}: ${desc}${tail}` : `- ${head}${tail}`;
    }),
    '',
    '## Photography',
    `- Gallery of street, sky and garden photography: ${SITE}/#/gallery`,
    '',
    '## Writing',
    `- Notes on seeing, making, and attention: ${SITE}/#/writing`,
    ...poemList.map((poem) => `- ${poem.title}: ${poem.loc}`),
    '',
    '## Links',
    `- Portfolio: ${SITE}/`,
    `- About Aayush Neupane (Aayush NP): ${SITE}/about/`,
    '- GitHub: https://github.com/aayush-neupane',
    '- LinkedIn: https://www.linkedin.com/in/aayushnp/',
    '- Instagram: https://www.instagram.com/aayushh.np',
    '',
  ].join('\n');
  writeFileSync(join(root, 'dist', 'llms.txt'), llms);

  // Homepage fallback: AI crawlers (GPTBot, ClaudeBot, PerplexityBot) don't run
  // JS, so an empty SPA shell tells them nothing. Put the same identity facts
  // in #root; React replaces them on mount, no-JS visitors keep them.
  const homePath = join(root, 'dist', 'index.html');
  if (existsSync(homePath)) {
    const html = readFileSync(homePath, 'utf8');
    const fallback = `<div id="root"><main style="max-width:48rem;margin:0 auto;padding:2rem 1.5rem;font-family:system-ui,sans-serif;line-height:1.6">
<h1>Aayush Neupane (Aayush NP)</h1>
<p><strong>Aayush Neupane</strong> — also known as <strong>Aayush NP</strong> or <strong>aayushnp</strong> — is a web and game developer based in Jhapa, Nepal. He builds websites with React, TypeScript and Supabase, games in Unity, and embedded electronics with ESP32. Open for freelance web projects.</p>
<h2>About Aayush NP</h2>
<p>Aayush NP is the online name of Aayush Neupane, a developer from Jhapa, Nepal. His work spans fast marketing sites, full-stack web apps, Unity games and ESP32 hardware projects. He has shipped 27+ projects, from a zero-code website builder and a local services marketplace to a Canadian detailing booking site, a virtual classroom, a 3D Rubik's Cube studio and a bilingual typing game.</p>
<h2>Selected work</h2>
<ul>
${items
  .slice(0, 8)
  .map(
    (p) =>
      `<li><a href="${SITE}/project/${encodeURIComponent(String(p.id))}">${esc(p.title)}</a> — ${esc(oneLine(p.description, 140))}</li>`
  )
  .join('\n')}
</ul>
<p><a href="${SITE}/#/projects">All projects</a> · <a href="${SITE}/about/">Full about page</a> · <a href="${SITE}/#/gallery">Photography</a> · <a href="${SITE}/#/writing">Writing</a> · <a href="${SITE}/#about">About</a></p>
<h2>Elsewhere</h2>
<p><a href="${SITE}/">aayushnp.com</a> · <a href="https://github.com/Aayush-neupane" rel="me">GitHub</a> · <a href="https://www.linkedin.com/in/aayushnp/" rel="me">LinkedIn</a> · <a href="https://www.instagram.com/aayushh.np" rel="me">Instagram</a> · <a href="https://www.facebook.com/khatra.manxey.071129" rel="me">Facebook</a> · <a href="mailto:theghostoftheuchiha38@gmail.com">Email</a></p>
<p>Open for freelance web and game projects — replies within ~24 hours.</p>
</main></div>`;
    if (html.includes('<div id="root"></div>')) {
      writeFileSync(homePath, html.replace('<div id="root"></div>', fallback));
    }
  }

  console.log(`prerendered ${n} project pages + ${g} gallery stubs + ${w} poem stubs + sitemap + llms.txt -> dist/`);
} catch (err) {
  console.warn(`prerender: skipped (${err && err.message ? err.message : err})`);
}
