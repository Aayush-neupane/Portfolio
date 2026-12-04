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

  // Dedicated About page: a stable, crawlable URL for name searches.
  const aboutWork = [
    { title: 'Pana', desc: 'Zero-code website builder', id: '11' },
    { title: 'Sajilo Damak', desc: 'Services marketplace for Damak', id: '7' },
    { title: 'Crystal Cabin Detailing', desc: 'Booking site for a Canadian detailing studio', id: '1' },
    { title: 'Excurion', desc: 'Virtual classroom with a collaborative whiteboard', id: '3' },
    { title: 'AURORA Cube', desc: '3D Rubik’s Cube studio', id: '9' },
    { title: 'Signature', desc: 'Draw and export a transparent signature PNG', id: '114' },
  ];
  const year = today.slice(0, 4);
  const aboutFaqs = [
    {
      q: 'Who is Aayush NP?',
      a: 'Aayush NP is the online name of Aayush Neupane, a web and game developer from Jhapa, Nepal. He builds websites with React and TypeScript, games in Unity, and hardware projects with ESP32.',
    },
    {
      q: 'What does Aayush Neupane do?',
      a: 'He designs and builds fast, usable websites and web apps, Unity games, and ESP32 hardware projects. He works with React, TypeScript, Supabase and Tailwind CSS, and is open for freelance work.',
    },
    {
      q: 'Is Aayush NP available for freelance?',
      a: 'Yes. He is open for freelance web and game projects and usually replies within about 24 hours.',
    },
    {
      q: 'Where is Aayush Neupane based?',
      a: 'Jhapa, Nepal (UTC+05:45). He works with clients remotely.',
    },
    {
      q: 'What has Aayush Neupane built?',
      a: "Selected work includes Pana (a zero-code website builder), Sajilo Damak (a local services marketplace), Crystal Cabin Detailing (a booking site), Excurion (a virtual classroom), AURORA Cube (a 3D Rubik's Cube studio) and Signature (a signature generator).",
    },
    {
      q: 'How do I contact Aayush Neupane?',
      a: 'Email theghostoftheuchiha38@gmail.com or message him on WhatsApp at +977 9862862023. You can also use the contact form at aayushnp.com/#contact.',
    },
    {
      q: 'What is aayushnp.com?',
      a: 'It is the official portfolio of Aayush Neupane (Aayush NP), a web and game developer from Jhapa, Nepal.',
    },
  ];
  const aboutJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'AboutPage',
        '@id': `${SITE}/about/#page`,
        url: `${SITE}/about/`,
        name: 'About Aayush Neupane (Aayush NP)',
        description:
          'Aayush Neupane (Aayush NP) is a web and game developer from Jhapa, Nepal. React, TypeScript, Supabase, Unity and ESP32. See selected work and get in touch.',
        inLanguage: 'en',
        mainEntity: { '@id': `${SITE}/#person` },
        isPartOf: { '@id': `${SITE}/#website` },
        breadcrumb: { '@id': `${SITE}/about/#breadcrumb` },
        dateModified: today,
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${SITE}/about/#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE}/` },
          { '@type': 'ListItem', position: 2, name: 'About', item: `${SITE}/about/` },
        ],
      },
      {
        '@type': 'Person',
        '@id': `${SITE}/#person`,
        name: 'Aayush Neupane',
        givenName: 'Aayush',
        familyName: 'Neupane',
        alternateName: ['Aayush NP', 'AayushNP', 'aayushnp', 'Aayush Neupane (Aayush NP)'],
        jobTitle: 'Web & Game Developer',
        description:
          'Aayush Neupane, known online as Aayush NP (aayushnp), is a web and game developer from Jhapa, Nepal. He builds websites with React and TypeScript, games with Unity, and hardware projects with ESP32.',
        image: `${SITE}/assets/images/profile/me.JPG`,
        url: `${SITE}/`,
        mainEntityOfPage: { '@id': `${SITE}/about/#page` },
        address: {
          '@type': 'PostalAddress',
          addressLocality: 'Jhapa',
          addressRegion: 'Koshi',
          addressCountry: 'NP',
        },
        homeLocation: { '@type': 'Place', name: 'Jhapa, Nepal' },
        nationality: 'Nepali',
        sameAs: [
          'https://github.com/Aayush-neupane',
          'https://www.linkedin.com/in/aayushnp/',
          'https://www.instagram.com/aayushh.np',
          'https://www.facebook.com/khatra.manxey.071129',
        ],
        knowsAbout: [
          'React',
          'TypeScript',
          'Next.js',
          'Node.js',
          'Supabase',
          'PostgreSQL',
          'Unity',
          'Three.js',
          'ESP32',
          'GSAP',
          'Framer Motion',
          'Tailwind CSS',
        ],
        award: [
          '2nd place, Webathon, Madan Bhandari Memorial College, 2026',
          'Web development hackathon, Madan Bhandari Memorial College, 2025',
          'Hackathon participant, White House College, Birtamode, 2026',
        ],
      },
      {
        '@type': 'FAQPage',
        '@id': `${SITE}/about/#faq`,
        isPartOf: { '@id': `${SITE}/about/#page` },
        mainEntity: aboutFaqs.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a },
        })),
      },
      {
        '@type': 'ItemList',
        '@id': `${SITE}/about/#work`,
        name: 'Selected work by Aayush Neupane',
        itemListElement: aboutWork.map((p, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name: p.title,
          url: `${SITE}/project/${p.id}`,
        })),
      },
    ],
  };
  const aboutHtml = `<!DOCTYPE html>
<html lang="en" data-theme="dark">
<head>
<meta charset="utf-8" />
<title>About Aayush Neupane (Aayush NP) — Web &amp; Game Developer, Jhapa, Nepal</title>
<meta name="description" content="Aayush Neupane (Aayush NP) is a web and game developer from Jhapa, Nepal. React, TypeScript, Supabase, Unity and ESP32. Services, selected work and FAQ." />
<link rel="canonical" href="${SITE}/about/" />
<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />
<meta name="author" content="Aayush Neupane" />
<meta name="theme-color" content="#060709" />
<meta property="og:type" content="website" />
<meta property="og:site_name" content="Aayush NP — Aayush Neupane" />
<meta property="og:title" content="About Aayush Neupane (Aayush NP) — Web &amp; Game Developer" />
<meta property="og:description" content="Aayush Neupane (Aayush NP) is a web and game developer from Jhapa, Nepal. React, TypeScript, Supabase, Unity and ESP32." />
<meta property="og:url" content="${SITE}/about/" />
<meta property="og:image" content="${SITE}/assets/og/home.png" />
<meta property="og:image:alt" content="Aayush Neupane (Aayush NP)" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="About Aayush Neupane (Aayush NP) — Web &amp; Game Developer" />
<meta name="twitter:description" content="Aayush Neupane (Aayush NP) is a web and game developer from Jhapa, Nepal." />
<meta name="twitter:image" content="${SITE}/assets/og/home.png" />
<link rel="icon" type="image/png" href="../assets/images/profile/favicon.png" />
<link rel="apple-touch-icon" href="../assets/images/profile/favicon.png" />
<link rel="me" href="https://github.com/Aayush-neupane" />
<link rel="me" href="https://www.linkedin.com/in/aayushnp/" />
<link rel="me" href="https://www.instagram.com/aayushh.np" />
<link rel="me" href="https://www.facebook.com/khatra.manxey.071129" />
<script>try{var t=localStorage.getItem('an-theme')||'dark';document.documentElement.dataset.theme=t==='light'?'light':'dark';}catch(e){document.documentElement.dataset.theme='dark';}</script>
<script type="application/ld+json">${JSON.stringify(aboutJsonLd, null, 2)}</script>
<style>
  * { box-sizing: border-box; }
  :root {
    --bg: #0b0c0e; --panel: #121316; --text: #f0eee9; --muted: #9a9ca3;
    --dim: #6b6e75; --line: #26282d; --accent: #e0603f; --glow: rgba(224, 96, 63, .13);
  }
  html[data-theme="light"] {
    --bg: #f1e7d1; --panel: #f7efdd; --text: #292721; --muted: #6d675f;
    --dim: #938b7d; --line: #d9c8a6; --accent: #b54a2c; --glow: rgba(181, 74, 44, .1);
  }
  @media (prefers-color-scheme: light) {
    html:not([data-theme="dark"]) {
      --bg: #f1e7d1; --panel: #f7efdd; --text: #292721; --muted: #6d675f;
      --dim: #938b7d; --line: #d9c8a6; --accent: #b54a2c; --glow: rgba(181, 74, 44, .1);
    }
  }
  html { color-scheme: dark light; scroll-behavior: smooth; }
  body {
    margin: 0; color: var(--text); background: radial-gradient(900px 420px at 85% -5%, var(--glow), transparent 60%), var(--bg);
    font-family: ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif;
    font-size: 16px; line-height: 1.65; -webkit-font-smoothing: antialiased;
  }
  a { color: inherit; }
  a:focus-visible { outline: 2px solid var(--accent); outline-offset: 3px; }
  .skip {
    position: absolute; left: -9999px; top: 0; padding: 10px 16px; background: var(--accent);
    color: #0b0c0e; font-weight: 700; z-index: 10;
  }
  .skip:focus { left: 16px; top: 16px; }
  .wrap { max-width: 1040px; margin: 0 auto; padding: 28px 24px 64px; }
  .top {
    display: flex; align-items: center; justify-content: space-between; gap: 24px;
    padding-bottom: 20px; border-bottom: 1px solid var(--line);
  }
  .brand {
    display: inline-flex; align-items: center; gap: 8px; text-decoration: none;
    font-family: Georgia, "Times New Roman", serif; font-size: 1.05rem;
  }
  .brand .dot { width: 6px; height: 6px; border-radius: 50%; background: var(--accent); }
  .brand .alias {
    font-family: ui-monospace, "SF Mono", Menlo, Consolas, monospace;
    font-size: .62rem; letter-spacing: .12em; text-transform: uppercase; color: var(--dim);
  }
  nav { display: flex; gap: 18px; font-size: .82rem; }
  nav a { color: var(--muted); text-decoration: none; }
  nav a:hover { color: var(--accent); }
  .hero {
    display: grid; grid-template-columns: 300px minmax(0, 1fr); gap: 48px;
    align-items: start; padding: 56px 0 8px;
  }
  .portrait { margin: 0; }
  .portrait img {
    width: 100%; height: auto; aspect-ratio: 3 / 4; object-fit: cover; display: block;
    border-radius: 16px; border: 1px solid var(--line); background: var(--panel);
  }
  .portrait figcaption {
    margin-top: 10px; font-family: ui-monospace, "SF Mono", Menlo, Consolas, monospace;
    font-size: .62rem; letter-spacing: .14em; text-transform: uppercase; color: var(--dim);
  }
  .eyebrow {
    margin: 0 0 18px; font-family: ui-monospace, "SF Mono", Menlo, Consolas, monospace;
    font-size: .68rem; letter-spacing: .22em; text-transform: uppercase; color: var(--accent);
  }
  h1 {
    margin: 0; font-family: Georgia, "Times New Roman", serif; font-weight: 400;
    font-size: clamp(2.6rem, 6vw, 4.4rem); line-height: .98; letter-spacing: -.02em;
  }
  h1 .alias {
    display: block; margin-top: 16px; font-family: ui-monospace, "SF Mono", Menlo, Consolas, monospace;
    font-size: clamp(.66rem, 1.2vw, .82rem); letter-spacing: .24em; text-transform: uppercase; color: var(--muted);
  }
  .lead { max-width: 620px; margin: 22px 0 0; font-size: 1.1rem; color: var(--muted); }
  .facts {
    display: flex; flex-wrap: wrap; gap: 14px 28px; list-style: none; padding: 18px 0 0;
    margin: 24px 0 0; border-top: 1px solid var(--line);
  }
  .facts span {
    display: block; font-family: ui-monospace, "SF Mono", Menlo, Consolas, monospace;
    font-size: .6rem; letter-spacing: .14em; text-transform: uppercase; color: var(--dim);
  }
  .facts strong { display: block; margin-top: 3px; font-size: .9rem; font-weight: 600; color: var(--text); }
  .actions { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 28px; }
  .button {
    display: inline-flex; align-items: center; gap: 8px; padding: 11px 18px; border-radius: 999px;
    background: var(--accent); color: #0b0c0e; font-size: .8rem; font-weight: 700; text-decoration: none;
    border: 1px solid var(--accent);
  }
  .button.ghost { background: transparent; color: var(--accent); border-color: var(--line); }
  .button:hover { filter: brightness(1.08); }
  .section { margin-top: 52px; padding-top: 36px; border-top: 1px solid var(--line); }
  .section h2 {
    margin: 0 0 18px; font-family: Georgia, "Times New Roman", serif; font-weight: 400;
    font-size: clamp(1.65rem, 3vw, 2.2rem); letter-spacing: -.01em;
  }
  .kicker {
    margin: 0 0 8px; font-family: ui-monospace, "SF Mono", Menlo, Consolas, monospace;
    font-size: .6rem; letter-spacing: .2em; text-transform: uppercase; color: var(--accent);
  }
  .clients {
    display: flex; flex-wrap: wrap; gap: 6px 18px; margin: 24px 0 0; padding-top: 16px;
    border-top: 1px solid var(--line); font-family: ui-monospace, "SF Mono", Menlo, Consolas, monospace;
    font-size: .58rem; letter-spacing: .12em; text-transform: uppercase; color: var(--dim);
  }
  .clients strong { color: var(--muted); font-weight: 500; }
  .services { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
  .service { padding: 18px 20px; border: 1px solid var(--line); border-radius: 12px; background: var(--panel); }
  .service h3 { margin: 0 0 6px; font-family: Georgia, "Times New Roman", serif; font-weight: 400; font-size: 1.2rem; }
  .service p { margin: 0; color: var(--muted); font-size: .86rem; }
  .recognition { list-style: none; margin: 0; padding: 0; border-top: 1px solid var(--line); }
  .recognition li { display: flex; gap: 16px; padding: 14px 0; border-bottom: 1px solid var(--line); }
  .recognition .n { flex: none; padding-top: 3px; font-family: ui-monospace, "SF Mono", Menlo, Consolas, monospace; font-size: .62rem; letter-spacing: .1em; color: var(--accent); }
  .recognition p { margin: 0; font-size: .92rem; }
  .recognition span { color: var(--muted); }
  .quotes { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
  .quote { margin: 0; padding: 20px; border: 1px solid var(--line); border-radius: 12px; background: var(--panel); }
  .quote:last-child { grid-column: 1 / -1; }
  .quote blockquote { margin: 0; font-size: .92rem; line-height: 1.6; color: var(--text); }
  .quote figcaption { margin-top: 14px; font-family: ui-monospace, "SF Mono", Menlo, Consolas, monospace; font-size: .58rem; letter-spacing: .12em; text-transform: uppercase; color: var(--dim); }
  .quote figcaption strong { color: var(--accent); font-weight: 500; }
  .now-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; }
  .now-card { padding: 18px 20px; border: 1px solid var(--line); border-radius: 12px; background: var(--panel); }
  .now-card .k { font-family: ui-monospace, "SF Mono", Menlo, Consolas, monospace; font-size: .58rem; letter-spacing: .18em; text-transform: uppercase; color: var(--accent); }
  .now-card h3 { margin: 6px 0 4px; font-family: Georgia, "Times New Roman", serif; font-weight: 400; font-size: 1.15rem; }
  .now-card p { margin: 0; color: var(--muted); font-size: .84rem; }
  .faq { border-top: 1px solid var(--line); }
  .faq details { border-bottom: 1px solid var(--line); }
  .faq summary {
    display: flex; justify-content: space-between; gap: 16px; padding: 16px 0; cursor: pointer;
    font-weight: 600; font-size: .96rem; list-style: none;
  }
  .faq summary::-webkit-details-marker { display: none; }
  .faq summary::after { content: '+'; color: var(--accent); font-family: ui-monospace, "SF Mono", Menlo, Consolas, monospace; }
  .faq details[open] summary::after { content: '−'; }
  .faq details p { margin: 0 0 16px; max-width: 760px; color: var(--muted); }
  .cta {
    display: flex; align-items: center; justify-content: space-between; gap: 24px; flex-wrap: wrap;
    margin-top: 56px; padding: 28px; border: 1px solid var(--line); border-radius: 18px; background: var(--panel);
  }
  .cta h2 { margin: 0 0 6px; font-family: Georgia, "Times New Roman", serif; font-weight: 400; font-size: clamp(1.6rem, 3vw, 2.2rem); }
  .cta p { margin: 0; color: var(--muted); }
  .cta .actions { margin: 0; }
  .prose { max-width: 740px; color: var(--muted); }
  .prose p { margin: 0 0 14px; }
  .prose strong { color: var(--text); font-weight: 600; }
  .prose a { color: var(--accent); text-underline-offset: 3px; }
  .work { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
  .work a {
    display: block; padding: 18px 20px; border: 1px solid var(--line); border-radius: 12px;
    background: var(--panel); text-decoration: none; transition: border-color .2s, transform .2s;
  }
  .work a:hover { border-color: var(--accent); transform: translateY(-2px); }
  .work .k {
    font-family: ui-monospace, "SF Mono", Menlo, Consolas, monospace; font-size: .58rem;
    letter-spacing: .18em; text-transform: uppercase; color: var(--accent);
  }
  .work .t { display: block; margin: 6px 0 3px; font-family: Georgia, "Times New Roman", serif; font-size: 1.25rem; }
  .work .d { display: block; font-size: .83rem; color: var(--muted); }
  .more {
    margin: 18px 0 0; font-family: ui-monospace, "SF Mono", Menlo, Consolas, monospace;
    font-size: .68rem; letter-spacing: .12em; text-transform: uppercase;
  }
  .more a { color: var(--accent); text-decoration: none; }
  .social { display: flex; flex-wrap: wrap; gap: 10px 20px; list-style: none; padding: 0; margin: 0; }
  .social a {
    display: inline-block; padding-bottom: 4px; border-bottom: 1px solid var(--line);
    font-family: ui-monospace, "SF Mono", Menlo, Consolas, monospace;
    font-size: .68rem; letter-spacing: .12em; text-transform: uppercase;
    color: var(--muted); text-decoration: none;
  }
  .social a:hover { color: var(--accent); border-color: var(--accent); }
  .footer {
    display: flex; justify-content: space-between; gap: 16px; flex-wrap: wrap;
    margin-top: 56px; padding-top: 22px; border-top: 1px solid var(--line);
    font-family: ui-monospace, "SF Mono", Menlo, Consolas, monospace;
    font-size: .6rem; letter-spacing: .08em; text-transform: uppercase; color: var(--dim);
  }
  .footer a { color: var(--muted); text-decoration: none; }
  .footer a:hover { color: var(--accent); }
  @media (max-width: 760px) {
    .hero { grid-template-columns: 1fr; gap: 28px; padding-top: 36px; }
    .portrait { max-width: 320px; }
    .work, .services, .quotes, .now-grid { grid-template-columns: 1fr; }
    .quote:last-child { grid-column: auto; }
    .top { flex-direction: column; align-items: flex-start; }
    .footer { flex-direction: column; }
  }
  @media (prefers-reduced-motion: reduce) { * { transition: none !important; } html { scroll-behavior: auto; } }
</style>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<div class="wrap">
  <header class="top">
    <a class="brand" href="${SITE}/"><span class="dot"></span>Aayush Neupane <span class="alias">(Aayush NP)</span></a>
    <nav aria-label="Primary">
      <a href="${SITE}/">Home</a>
      <a href="#work">Work</a>
      <a href="#faq">FAQ</a>
      <a href="#contact">Contact</a>
    </nav>
  </header>
  <main id="main">
    <section class="hero">
      <figure class="portrait">
        <img src="../assets/images/profile/me.JPG" alt="Portrait of Aayush Neupane" width="900" height="1200" fetchpriority="high" />
        <figcaption>Jhapa, Nepal · 27.03°N / 87.87°E</figcaption>
      </figure>
      <div>
        <p class="eyebrow">Profile / 01</p>
        <h1>Aayush Neupane <span class="alias">Aayush NP</span></h1>
        <p class="lead">Web &amp; game developer from Jhapa, Nepal. I build fast, usable websites with React and TypeScript, games in Unity, and the occasional ESP32 hardware project.</p>
        <ul class="facts">
          <li><span>Based in</span><strong>Jhapa, Nepal</strong></li>
          <li><span>Timezone</span><strong>UTC+05:45</strong></li>
          <li><span>Experience</span><strong>4+ years</strong></li>
          <li><span>Projects</span><strong>27+</strong></li>
          <li><span>Status</span><strong>Open for freelance</strong></li>
        </ul>
        <div class="actions">
          <a class="button" href="#work">See selected work →</a>
          <a class="button ghost" href="#contact">Get in touch →</a>
        </div>
        <p class="clients"><strong>Selected clients</strong> Pana / DMK Group · Crystal Cabin · Cup &amp; Guff · Excurion</p>
      </div>
    </section>

    <section class="section" id="about">
      <p class="kicker">02 / About</p>
      <h2>About</h2>
      <div class="prose">
        <p>I&apos;m <strong>Aayush Neupane</strong> — also known as <strong>Aayush NP</strong> — a web developer from Jhapa, Nepal. Since 2022 I&apos;ve been turning ideas into sites people actually use: a booking site for a Canadian detailing business, a virtual classroom platform, and a hardware control deck for a real RC build.</p>
        <p>My bar is the unglamorous stuff: spacing, timing, error states, the words on the buttons. Every project on <a href="${SITE}/#projects">my portfolio</a> was held to it.</p>
        <p>I build with <strong>React</strong>, <strong>TypeScript</strong>, <strong>Supabase</strong> and <strong>Tailwind CSS</strong>, make games in <strong>Unity</strong>, and tinker with <strong>ESP32</strong> and <strong>Three.js</strong>. I&apos;m open for freelance web and game projects and reply within about 24 hours.</p>
        <p><strong>Now:</strong> shipping freelance web apps, learning offensive-security basics, and photographing streets, skies and gardens around Jhapa.</p>
      </div>
    </section>

    <section class="section" id="services">
      <p class="kicker">03 / Services</p>
      <h2>What I can build</h2>
      <div class="services">
        <div class="service">
          <h3>Websites &amp; landing pages</h3>
          <p>Fast, responsive marketing sites, portfolios and client sites that are easy to update.</p>
        </div>
        <div class="service">
          <h3>Web apps &amp; dashboards</h3>
          <p>React and TypeScript apps with real data, auth, admin flows and clean empty/error states.</p>
        </div>
        <div class="service">
          <h3>Games &amp; interactive 3D</h3>
          <p>Unity games and Three.js experiences, from the first prototype to the final polish pass.</p>
        </div>
        <div class="service">
          <h3>Hardware &amp; IoT</h3>
          <p>ESP32 control panels and connected devices that talk to the web without drama.</p>
        </div>
      </div>
    </section>

    <section class="section" id="work">
      <p class="kicker">04 / Selected work</p>
      <h2>Selected work</h2>
      <div class="work">
        ${aboutWork
          .map(
            (p, i) =>
              `<a href="${SITE}/project/${p.id}"><span class="k">0${i + 1}</span><span class="t">${p.title}</span><span class="d">${p.desc}</span></a>`
          )
          .join('\n        ')}
      </div>
      <p class="more"><a href="${SITE}/#projects">All projects →</a></p>
    </section>

    <section class="section" id="recognition">
      <p class="kicker">05 / Recognition</p>
      <h2>A few nods</h2>
      <ul class="recognition">
        <li><span class="n">01</span><p>2nd place, Webathon, <span>Madan Bhandari Memorial College, 2026</span></p></li>
        <li><span class="n">02</span><p>Web development hackathon, <span>Madan Bhandari Memorial College, 2025</span></p></li>
        <li><span class="n">03</span><p>Hackathon participant, <span>White House College, Birtamode, 2026</span></p></li>
      </ul>
    </section>

    <section class="section" id="testimonials">
      <p class="kicker">06 / Kind words</p>
      <h2>What clients say</h2>
      <div class="quotes">
        <figure class="quote">
          <blockquote>“At DMK Group, we value his dedication, technical contribution, and ability to transform ideas into functional, user-focused digital solutions.”</blockquote>
          <figcaption><strong>Pana / DMK Group</strong> · Website builder, Damak</figcaption>
        </figure>
        <figure class="quote">
          <blockquote>“Aayush Neupane built a website for our crystal cabin that presents the property clearly and works flawlessly. Professional, reliable, and a pleasure to work with. Highly recommended.”</blockquote>
          <figcaption><strong>Crystal Cabin Detailing</strong> · Detailing studio, Canada</figcaption>
        </figure>
        <figure class="quote">
          <blockquote>“Aayush Neupane did an excellent job building a website for our Cup &amp; Guff. The website looks amazing, showcases our property beautifully, and works perfectly. He was professional, responsive, and reliable throughout the entire process. Highly recommended for anyone looking for quality web development services.”</blockquote>
          <figcaption><strong>Cup &amp; Guff</strong> · Kitchen &amp; night delivery, Damak</figcaption>
        </figure>
      </div>
    </section>

    <section class="section" id="now">
      <p class="kicker">07 / Now</p>
      <h2>What I&apos;m doing now</h2>
      <div class="now-grid">
        <div class="now-card">
          <p class="k">Shipping</p>
          <h3>Sajilo Damak</h3>
          <p>A services marketplace for Damak, Jhapa — verified pros, direct booking and ward-level coverage.</p>
        </div>
        <div class="now-card">
          <p class="k">Learning</p>
          <h3>Offensive security</h3>
          <p>Labs, notes and fundamentals — the other side of building things on the web.</p>
        </div>
        <div class="now-card">
          <p class="k">Off the clock</p>
          <h3>Photography</h3>
          <p>Streets, skies and gardens around Jhapa, one frame at a time.</p>
        </div>
      </div>
    </section>

    <section class="section" id="faq">
      <p class="kicker">08 / FAQ</p>
      <h2>Questions, answered</h2>
      <div class="faq">
        ${aboutFaqs
          .map(
            (f) =>
              `<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`
          )
          .join('\n        ')}
      </div>
    </section>

    <section class="section" id="elsewhere">
      <p class="kicker">09 / Elsewhere</p>
      <h2>Elsewhere</h2>
      <ul class="social">
        <li><a href="https://github.com/Aayush-neupane" target="_blank" rel="me noopener">GitHub</a></li>
        <li><a href="https://www.linkedin.com/in/aayushnp/" target="_blank" rel="me noopener">LinkedIn</a></li>
        <li><a href="https://www.instagram.com/aayushh.np" target="_blank" rel="me noopener">Instagram</a></li>
        <li><a href="https://www.facebook.com/khatra.manxey.071129" target="_blank" rel="me noopener">Facebook</a></li>
        <li><a href="https://wa.me/9779862862023?text=Hi%20Aayush%2C%20I%20found%20your%20about%20page%20and%20want%20to%20discuss%20a%20project." target="_blank" rel="noopener">WhatsApp</a></li>
        <li><a href="mailto:theghostoftheuchiha38@gmail.com">Email</a></li>
      </ul>
    </section>

    <section class="cta" id="contact">
      <div>
        <p class="kicker">10 / Contact</p>
        <h2>Have a project in mind?</h2>
        <p>Open for freelance web and game work. Replies within ~24 hours.</p>
      </div>
      <div class="actions">
        <a class="button" href="mailto:theghostoftheuchiha38@gmail.com">Email Aayush →</a>
        <a class="button ghost" href="https://wa.me/9779862862023?text=Hi%20Aayush%2C%20I%20found%20your%20about%20page%20and%20want%20to%20discuss%20a%20project." target="_blank" rel="noopener">WhatsApp →</a>
      </div>
    </section>
  </main>
  <footer class="footer">
    <p>© ${year} Aayush Neupane (Aayush NP · aayushnp). All rights reserved.</p>
    <p><a href="${SITE}/">aayushnp.com</a> · <a href="#contact">Open for freelance</a></p>
  </footer>
</div>
</body>
</html>`;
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
