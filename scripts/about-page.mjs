// Renders the dedicated /about/ page.
// Kept in its own module because this page is a designed editorial page,
// not a redirect stub like the project/gallery pages.
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

const esc = (s) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const aboutWork = [
  { title: 'Pana', desc: 'Zero-code website builder', tag: 'Web app', img: 'pana.webp', id: '11' },
  { title: 'Sajilo Damak', desc: 'Services marketplace for Damak', tag: 'Marketplace', img: 'sajilo-damak-2.webp', id: '7' },
  { title: 'Crystal Cabin Detailing', desc: 'Booking site for a Canadian detailing studio', tag: 'Client work', img: 'crystalcabin-detailing.webp', id: '1' },
  { title: 'Excurion', desc: 'Virtual classroom with a collaborative whiteboard', tag: 'Ed-tech', img: 'excurion.webp', id: '3' },
  { title: 'AURORA Cube', desc: '3D Rubik’s Cube studio', tag: 'Game / 3D', img: 'cube.webp', id: '9' },
  { title: 'Signature', desc: 'Draw and export a transparent signature PNG', tag: 'Tool', img: 'signature.svg', id: '114' },
];

const awards = [
  { year: '2026', title: '2nd place, Webathon', place: 'Madan Bhandari Memorial College' },
  { year: '2025', title: 'Web development hackathon', place: 'Madan Bhandari Memorial College' },
  { year: '2026', title: 'Hackathon participant', place: 'White House College, Birtamode' },
];

const services = [
  {
    n: '01',
    icon: 'web',
    title: 'Websites & landing pages',
    desc: 'Fast, responsive marketing sites, portfolios and client sites that are easy to update.',
  },
  {
    n: '02',
    icon: 'app',
    title: 'Web apps & dashboards',
    desc: 'React and TypeScript apps with real data, auth, admin flows and clean empty/error states.',
  },
  {
    n: '03',
    icon: 'game',
    title: 'Games & interactive 3D',
    desc: 'Unity games and Three.js experiences, from the first prototype to the final polish pass.',
  },
  {
    n: '04',
    icon: 'chip',
    title: 'Hardware & IoT',
    desc: 'ESP32 control panels and connected devices that talk to the web without drama.',
  },
];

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
    a: 'Email contact@aayushnp.com or message him on WhatsApp at +977 9862862023. You can also use the contact form at aayushnp.com/#contact.',
  },
  {
    q: 'What is aayushnp.com?',
    a: 'It is the official portfolio of Aayush Neupane (Aayush NP), a web and game developer from Jhapa, Nepal.',
  },
];

const icons = {
  web: '<path d="M8 6 3 12l5 6M16 6l5 6-5 6"/>',
  app: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M9 9v11"/>',
  game: '<rect x="3" y="8" width="18" height="9" rx="4.5"/><path d="M8 11v3M6.5 12.5h3"/><circle cx="16" cy="12" r=".65"/><circle cx="18" cy="14" r=".65"/>',
  chip: '<rect x="7" y="7" width="10" height="10" rx="2"/><path d="M9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3"/>',
};

function featuredFrames() {
  try {
    const gallery = JSON.parse(readFileSync(join(root, 'public/data/gallery.json'), 'utf8'));
    const picked = (gallery.featured || []).slice(0, 3);
    return picked.map((f) => {
      const thumb = f.src.replace(/\.[^.]+$/, '-thumb.avif');
      return {
        ...f,
        thumb: existsSync(join(root, 'public', thumb)) ? thumb : null,
      };
    });
  } catch {
    return [];
  }
}

export function renderAbout({ site, today }) {
  const year = String(today).slice(0, 4);
  const frames = featuredFrames();

  const socialLinks = [
    { label: 'GitHub', handle: '@Aayush-neupane', href: 'https://github.com/Aayush-neupane', me: true },
    { label: 'LinkedIn', handle: '/in/aayushnp', href: 'https://www.linkedin.com/in/aayushnp/', me: true },
    { label: 'Instagram', handle: '@aayushh.np', href: 'https://www.instagram.com/aayushh.np', me: true },
    { label: 'Facebook', handle: 'khatra.manxey.071129', href: 'https://www.facebook.com/khatra.manxey.071129', me: true },
    { label: 'WhatsApp', handle: '+977 9862862023', href: 'https://wa.me/9779862862023?text=Hi%20Aayush%2C%20I%20found%20your%20about%20page%20and%20want%20to%20discuss%20a%20project.', me: false },
    { label: 'Email', handle: 'contact@aayushnp.com', href: 'mailto:contact@aayushnp.com', me: false },
  ];

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'AboutPage',
        '@id': `${site}/about/#page`,
        url: `${site}/about/`,
        name: 'About Aayush Neupane (Aayush NP)',
        description:
          'Aayush Neupane (Aayush NP) is a web and game developer from Jhapa, Nepal. React, TypeScript, Supabase, Unity and ESP32. Services, selected work, client words and FAQ.',
        inLanguage: 'en',
        mainEntity: { '@id': `${site}/#person` },
        isPartOf: { '@id': `${site}/#website` },
        breadcrumb: { '@id': `${site}/about/#breadcrumb` },
        primaryImageOfPage: { '@type': 'ImageObject', url: `${site}/assets/images/profile/me.JPG` },
        dateModified: today,
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${site}/about/#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${site}/` },
          { '@type': 'ListItem', position: 2, name: 'About', item: `${site}/about/` },
        ],
      },
      {
        '@type': 'Person',
        '@id': `${site}/#person`,
        name: 'Aayush Neupane',
        givenName: 'Aayush',
        familyName: 'Neupane',
        alternateName: ['Aayush NP', 'AayushNP', 'aayushnp', 'Aayush Neupane (Aayush NP)'],
        jobTitle: 'Web & Game Developer',
        description:
          'Aayush Neupane, known online as Aayush NP (aayushnp), is a web and game developer from Jhapa, Nepal. He builds websites with React and TypeScript, games with Unity, and hardware projects with ESP32.',
        image: `${site}/assets/images/profile/me.JPG`,
        url: `${site}/`,
        mainEntityOfPage: { '@id': `${site}/about/#page` },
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
        award: awards.map((a) => `${a.title}, ${a.place}, ${a.year}`),
      },
      {
        '@type': 'FAQPage',
        '@id': `${site}/about/#faq`,
        isPartOf: { '@id': `${site}/about/#page` },
        mainEntity: aboutFaqs.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a },
        })),
      },
      {
        '@type': 'ItemList',
        '@id': `${site}/about/#work`,
        name: 'Selected work by Aayush Neupane',
        itemListElement: aboutWork.map((p, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name: p.title,
          url: `${site}/project/${p.id}`,
        })),
      },
    ],
  };

  const projectCards = aboutWork
    .map(
      (p) => `<a class="project" href="${site}/project/${p.id}">
        <span class="project-media">
          <img src="../assets/images/projects/${p.img}" alt="${esc(p.title)} — ${esc(p.desc)}" loading="lazy" decoding="async" />
          <span class="project-arrow" aria-hidden="true">↗</span>
        </span>
        <span class="project-body">
          <span class="project-tag">${esc(p.tag)}</span>
          <span class="project-title">${esc(p.title)}</span>
          <span class="project-desc">${esc(p.desc)}</span>
        </span>
      </a>`
    )
    .join('\n        ');

  const serviceCards = services
    .map(
      (s) => `<article class="service-card">
        <div class="service-top">
          <span class="service-num">${s.n}</span>
          <svg class="service-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[s.icon]}</svg>
        </div>
        <h3>${esc(s.title)}</h3>
        <p>${esc(s.desc)}</p>
      </article>`
    )
    .join('\n        ');

  const awardCards = awards
    .map(
      (a) => `<article class="award">
        <span class="award-year">${a.year}</span>
        <h3>${esc(a.title)}</h3>
        <p>${esc(a.place)}</p>
      </article>`
    )
    .join('\n        ');

  const quoteCards = [
    {
      text: 'At DMK Group, we value his dedication, technical contribution, and ability to transform ideas into functional, user-focused digital solutions.',
      name: 'Pana / DMK Group',
      role: 'Website builder, Damak',
    },
    {
      text: 'Aayush Neupane built a website for our crystal cabin that presents the property clearly and works flawlessly. Professional, reliable, and a pleasure to work with. Highly recommended.',
      name: 'Crystal Cabin Detailing',
      role: 'Detailing studio, Canada',
    },
    {
      text: 'Aayush Neupane did an excellent job building a website for our Cup & Guff. The website looks amazing, showcases our property beautifully, and works perfectly. He was professional, responsive, and reliable throughout the entire process. Highly recommended for anyone looking for quality web development services.',
      name: 'Cup & Guff',
      role: 'Kitchen & night delivery, Damak',
    },
  ]
    .map(
      (q) => `<figure class="quote">
        <blockquote>${esc(q.text)}</blockquote>
        <figcaption><strong>${esc(q.name)}</strong> · ${esc(q.role)}</figcaption>
      </figure>`
    )
    .join('\n        ');

  const faqItems = aboutFaqs
    .map(
      (f) => `<details>
        <summary>${esc(f.q)}</summary>
        <p>${esc(f.a)}</p>
      </details>`
    )
    .join('\n        ');

  const socialRows = socialLinks
    .map(
      (s) => `<a class="social-row" href="${s.href}"${s.href.startsWith('mailto:') ? '' : ' target="_blank"'} rel="${s.me ? 'me ' : ''}noopener">
        <span class="social-name">${esc(s.label)}</span>
        <span class="social-handle">${esc(s.handle)}</span>
        <span class="social-arrow" aria-hidden="true">↗</span>
      </a>`
    )
    .join('\n        ');

  const frameCards = frames
    .map(
      (f) => `<a class="frame" href="${site}/#/gallery/${f.id}">
        <picture>
          ${f.thumb ? `<source srcset="..${f.thumb}" type="image/avif" />` : ''}
          <img src="..${f.src}" alt="${esc(f.title)} — ${esc(f.location || 'Jhapa, Nepal')}" loading="lazy" decoding="async" />
        </picture>
        <span class="frame-caption"><strong>${esc(f.title)}</strong></span>
      </a>`
    )
    .join('\n        ');

  const marqueeHalf = ['OPEN FOR FREELANCE', 'WEB', 'GAMES', 'HARDWARE', 'PHOTOGRAPHY', 'JHAPA, NEPAL']
    .map((item) => `<span>${item}</span><span class="sep">✦</span>`)
    .join('');

  return `<!DOCTYPE html>
<html lang="en" data-theme="dark">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>About Aayush Neupane (Aayush NP) — Web &amp; Game Developer, Jhapa, Nepal</title>
<meta name="description" content="Aayush Neupane (Aayush NP) is a web and game developer from Jhapa, Nepal. React, TypeScript, Supabase, Unity and ESP32. Services, selected work, client words and FAQ." />
<link rel="canonical" href="${site}/about/" />
<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />
<meta name="author" content="Aayush Neupane" />
<meta name="theme-color" content="#060709" />
<meta property="og:type" content="website" />
<meta property="og:site_name" content="Aayush NP — Aayush Neupane" />
<meta property="og:title" content="About Aayush Neupane (Aayush NP) — Web &amp; Game Developer" />
<meta property="og:description" content="Aayush Neupane (Aayush NP) is a web and game developer from Jhapa, Nepal. React, TypeScript, Supabase, Unity and ESP32." />
<meta property="og:url" content="${site}/about/" />
<meta property="og:image" content="${site}/assets/og/home-v2.png" />
<meta property="og:image:alt" content="Aayush Neupane (Aayush NP)" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="About Aayush Neupane (Aayush NP) — Web &amp; Game Developer" />
<meta name="twitter:description" content="Aayush Neupane (Aayush NP) is a web and game developer from Jhapa, Nepal." />
<meta name="twitter:image" content="${site}/assets/og/home-v2.png" />
<link rel="icon" type="image/png" href="../assets/images/profile/favicon-2.png" />
<link rel="apple-touch-icon" href="../assets/images/profile/favicon-2.png" />
<link rel="preload" href="../fonts/syne.woff2" as="font" type="font/woff2" crossorigin />
<link rel="preload" href="../fonts/instrument-serif.woff2" as="font" type="font/woff2" crossorigin />
<link rel="preload" href="../fonts/plus-jakarta.woff2" as="font" type="font/woff2" crossorigin />
<link rel="me" href="https://github.com/Aayush-neupane" />
<link rel="me" href="https://www.linkedin.com/in/aayushnp/" />
<link rel="me" href="https://www.instagram.com/aayushh.np" />
<link rel="me" href="https://www.facebook.com/khatra.manxey.071129" />
<script>
(function () {
  var root = document.documentElement;
  try {
    var t = localStorage.getItem('an-theme') || 'dark';
    root.dataset.theme = t === 'light' ? 'light' : 'dark';
  } catch (e) { root.dataset.theme = 'dark'; }
  root.classList.add('js');

  var accents = {
    crimson: { dark: 'oklch(0.65 0.18 25)', light: 'oklch(0.52 0.155 25)' },
    pink: { dark: 'oklch(0.72 0.15 8)', light: 'oklch(0.55 0.16 8)' },
    gold: { dark: 'oklch(0.76 0.12 85)', light: 'oklch(0.55 0.12 85)' },
    yellow: { dark: 'oklch(0.82 0.16 95)', light: 'oklch(0.60 0.15 95)' },
    teal: { dark: 'oklch(0.74 0.16 190)', light: 'oklch(0.52 0.13 190)' }
  };
  var aliases = { emerald: 'teal', indigo: 'plum', plum: 'pink' };

  window.__applyAboutAccent = function () {
    var theme = root.dataset.theme === 'light' ? 'light' : 'dark';
    var name = 'crimson';
    try { name = localStorage.getItem('an-accent') || 'crimson'; } catch (e) {}
    name = aliases[name] || name;
    var pair = accents[name];
    if (pair) root.style.setProperty('--accent', pair[theme]);
    else root.style.removeProperty('--accent');
  };
  window.__applyAboutAccent();
})();
</script>
<script type="application/ld+json">${JSON.stringify(jsonLd, null, 2)}</script>
<style>
  @font-face { font-family: 'Instrument Serif'; src: url('../fonts/instrument-serif.woff2') format('woff2'); font-style: normal; font-weight: 400; font-display: swap; }
  @font-face { font-family: 'Instrument Serif'; src: url('../fonts/instrument-serif-italic.woff2') format('woff2'); font-style: italic; font-weight: 400; font-display: swap; }
  @font-face { font-family: 'Syne'; src: url('../fonts/syne.woff2') format('woff2'); font-style: normal; font-weight: 400 800; font-display: swap; }
  @font-face { font-family: 'Plus Jakarta Sans'; src: url('../fonts/plus-jakarta.woff2') format('woff2'); font-style: normal; font-weight: 200 800; font-display: swap; }
  @font-face { font-family: 'JetBrains Mono'; src: url('../fonts/jetbrains-mono.woff2') format('woff2'); font-style: normal; font-weight: 400; font-display: swap; }

  * { box-sizing: border-box; }
  :root {
    --bg: #0b0c0e; --panel: #121316; --elevated: #17181c; --text: #f0eee9;
    --muted: #9a9ca3; --dim: #6b6e75; --line: #26282d; --accent: oklch(0.65 0.18 25);
    --accent-contrast: #0b0c0e; --glow: color-mix(in srgb, var(--accent) 16%, transparent);
    --grid-line: rgba(255, 255, 255, .035); --soft: rgba(232, 88, 84, .12);
    --font-display: 'Instrument Serif', Georgia, 'Times New Roman', serif;
    --font-sans: 'Plus Jakarta Sans', ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif;
    --font-mono: 'JetBrains Mono', ui-monospace, 'SFMono-Regular', Menlo, monospace;
    --font-syne: 'Syne', ui-sans-serif, system-ui, sans-serif;
    --max: 1120px;
  }
  html[data-theme="light"] {
    --bg: #f1e7d1; --panel: #f7efdd; --elevated: #f5edda; --text: #292721;
    --muted: #6d675f; --dim: #938b7d; --line: #d9c8a6; --accent: oklch(0.52 0.155 25);
    --accent-contrast: #ffffff;
    --grid-line: rgba(41, 39, 33, .055); --soft: rgba(177, 58, 56, .1);
  }
  @media (prefers-color-scheme: light) {
    html:not([data-theme="dark"]) {
      --bg: #f1e7d1; --panel: #f7efdd; --elevated: #f5edda; --text: #292721;
      --muted: #6d675f; --dim: #938b7d; --line: #d9c8a6; --accent: oklch(0.52 0.155 25);
      --accent-contrast: #ffffff;
      --grid-line: rgba(41, 39, 33, .055); --soft: rgba(177, 58, 56, .1);
    }
  }
  html { color-scheme: dark light; scroll-behavior: smooth; }
  body {
    margin: 0; background: var(--bg); color: var(--text);
    font-family: var(--font-sans); font-size: 16px; line-height: 1.65;
    -webkit-font-smoothing: antialiased; text-rendering: optimizeLegibility;
  }
  a { color: inherit; }
  img { max-width: 100%; }
  ::selection { background: var(--accent); color: #fff; }
  :focus-visible { outline: 2px solid var(--accent); outline-offset: 3px; }
  .wrap { width: 100%; max-width: var(--max); margin: 0 auto; padding: 0 28px; }
  .skip { position: absolute; left: -9999px; top: 0; z-index: 200; padding: 10px 16px; background: var(--accent); color: #0b0c0e; font-weight: 700; }
  .skip:focus { left: 16px; top: 16px; }
  .progress { position: fixed; inset: 0 0 auto 0; height: 2px; z-index: 120; background: var(--accent); transform: scaleX(0); transform-origin: 0 50%; }

  .top { position: sticky; top: 0; z-index: 100; background: var(--bg); border-bottom: 1px solid var(--line); }
  .top-inner { display: flex; align-items: center; justify-content: space-between; gap: 24px; min-height: 64px; }
  .brand { display: inline-flex; align-items: center; gap: 7px; text-decoration: none; font-family: var(--font-syne); font-weight: 800; font-size: .95rem; letter-spacing: .02em; text-transform: uppercase; white-space: nowrap; }
  .brand-mark {
    display: block; flex: none; width: 26px; height: 26px; background: var(--text);
    -webkit-mask: url('../assets/images/profile/logo.svg') center / contain no-repeat;
    mask: url('../assets/images/profile/logo.svg') center / contain no-repeat;
    transition: background .2s;
  }
  .brand:hover .brand-mark { background: var(--accent); }
  .brand-dot { width: 5px; height: 5px; border-radius: 50%; background: var(--accent); flex: none; }
  .top nav { display: flex; align-items: center; gap: 22px; font-size: .8rem; }
  .top nav a { color: var(--muted); text-decoration: none; transition: color .2s; }
  .top nav a:hover, .top nav a[aria-current="page"] { color: var(--accent); }
  .theme-btn { display: grid; place-items: center; width: 36px; height: 36px; border-radius: 50%; border: 1px solid var(--line); background: transparent; color: var(--muted); cursor: pointer; transition: color .2s, border-color .2s; }
  .theme-btn:hover { color: var(--accent); border-color: var(--accent); }
  .theme-btn svg { width: 17px; height: 17px; }
  .theme-btn .sun { display: none; }
  html[data-theme="light"] .theme-btn .sun { display: block; }
  html[data-theme="light"] .theme-btn .moon { display: none; }

  .hero { position: relative; overflow: hidden; border-bottom: 1px solid var(--line); }
  .hero::before {
    content: ''; position: absolute; inset: 0; pointer-events: none;
    background-image: linear-gradient(var(--grid-line) 1px, transparent 1px), linear-gradient(90deg, var(--grid-line) 1px, transparent 1px);
    background-size: 44px 44px;
    mask-image: radial-gradient(circle at 60% 0%, #000 0, transparent 72%);
  }
  .hero-inner { position: relative; z-index: 1; display: grid; grid-template-columns: minmax(0, 1.12fr) minmax(0, .88fr); gap: 64px; align-items: center; padding: 76px 0 66px; }
  .kicker { display: flex; align-items: center; gap: 12px; margin: 0 0 22px; font-family: var(--font-mono); font-size: .6rem; letter-spacing: .2em; text-transform: uppercase; color: var(--dim); }
  .kicker::before { content: ''; width: 28px; height: 1px; background: var(--accent); }
  h1 { margin: 0; font-family: var(--font-syne); font-weight: 800; font-size: clamp(3rem, 6.2vw, 5.3rem); line-height: .86; letter-spacing: -.055em; }
  h1 > span { display: block; white-space: nowrap; }
  h1 .accent { color: var(--accent); }
  .alias { margin: 20px 0 0; font-family: var(--font-mono); font-size: .66rem; letter-spacing: .18em; text-transform: uppercase; color: var(--muted); }
  .alias span { color: var(--accent); padding: 0 6px; }
  .lead { max-width: 54ch; margin: 24px 0 0; font-size: 1.06rem; color: var(--muted); }
  .facts { display: flex; flex-wrap: wrap; gap: 14px 30px; list-style: none; margin: 30px 0 0; padding: 18px 0 0; border-top: 1px solid var(--line); }
  .facts span { display: block; font-family: var(--font-mono); font-size: .56rem; letter-spacing: .14em; text-transform: uppercase; color: var(--dim); }
  .facts strong { display: block; margin-top: 4px; font-size: .9rem; font-weight: 600; color: var(--text); }
  .actions { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 28px; }
  .button { display: inline-flex; align-items: center; gap: 8px; padding: 11px 18px; border: 1px solid var(--accent); border-radius: 999px; background: var(--accent); color: var(--accent-contrast); font-size: .78rem; font-weight: 700; text-decoration: none; transition: filter .2s, transform .2s; }
  .button:hover { filter: brightness(1.08); transform: translateY(-1px); }
  .button.ghost { background: transparent; color: var(--accent); border-color: var(--line); }
  .button.ghost:hover { border-color: var(--accent); }
  .email-card { display: flex; align-items: center; gap: 14px; max-width: 420px; margin-top: 22px; padding: 14px 16px; border: 1px solid color-mix(in oklch, var(--accent) 32%, var(--line)); border-radius: 14px; background: var(--soft); text-decoration: none; transition: border-color .2s, background .2s; }
  .email-card:hover { border-color: var(--accent); background: color-mix(in oklch, var(--accent) 15%, transparent); }
  .email-card-icon { display: grid; place-items: center; width: 34px; height: 34px; flex: none; border: 1px solid color-mix(in oklch, var(--accent) 30%, transparent); border-radius: 10px; color: var(--accent); }
  .email-card-icon svg { width: 17px; height: 17px; }
  .email-card-copy { min-width: 0; }
  .email-card-label { display: block; font-family: var(--font-mono); font-size: .54rem; letter-spacing: .16em; text-transform: uppercase; color: var(--accent); }
  .email-card-address { display: block; margin-top: 3px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-family: var(--font-display); font-size: clamp(1.1rem, 2.2vw, 1.45rem); color: var(--text); }
  .email-card:hover .email-card-address { color: var(--accent); }
  .email-card-arrow { margin-left: auto; flex: none; color: var(--accent); font-family: var(--font-mono); }
  .clients { margin: 34px 0 0; padding-top: 16px; border-top: 1px solid var(--line); font-family: var(--font-mono); font-size: .56rem; letter-spacing: .12em; text-transform: uppercase; color: var(--dim); line-height: 1.9; }
  .clients strong { margin-right: 10px; color: var(--muted); font-weight: 400; }
  .portrait-card { position: relative; justify-self: end; width: 100%; max-width: 410px; margin: 0; }
  .portrait-media { position: relative; aspect-ratio: 3 / 4; overflow: hidden; border: 1px solid var(--line); border-radius: 20px; background: var(--panel); }
  .portrait-media img { width: 100%; height: 100%; object-fit: cover; display: block; filter: saturate(.9) contrast(1.02); }
  .portrait-media::after { content: ''; position: absolute; inset: 0; background: linear-gradient(180deg, transparent 58%, rgba(0, 0, 0, .48)); pointer-events: none; }
  .portrait-no { position: absolute; top: 14px; right: 14px; z-index: 1; padding: 4px 8px; border-radius: 999px; background: rgba(0, 0, 0, .32); color: #fff; font-family: var(--font-mono); font-size: .54rem; letter-spacing: .14em; }
  .status { position: absolute; left: 14px; bottom: 14px; z-index: 1; display: inline-flex; align-items: center; gap: 7px; padding: 8px 12px; border-radius: 999px; background: var(--accent); color: var(--accent-contrast); font-family: var(--font-mono); font-size: .54rem; letter-spacing: .1em; text-transform: uppercase; }
  .status-dot { width: 5px; height: 5px; border-radius: 50%; background: currentColor; animation: pulse 2.2s ease-in-out infinite; }
  .portrait-card figcaption { display: flex; justify-content: space-between; gap: 12px; margin-top: 12px; font-family: var(--font-mono); font-size: .54rem; letter-spacing: .12em; text-transform: uppercase; color: var(--dim); }
  @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: .3; } }

  .marquee { overflow: hidden; border-top: 1px solid var(--line); }
  .marquee-track { display: flex; width: max-content; animation: marquee 34s linear infinite; }
  .marquee-half { display: flex; align-items: center; gap: 26px; padding: 14px 26px 14px 0; font-family: var(--font-mono); font-size: .56rem; letter-spacing: .18em; text-transform: uppercase; color: var(--muted); white-space: nowrap; }
  .marquee-half .sep { color: var(--accent); }
  @keyframes marquee { to { transform: translateX(-50%); } }

  .section { padding: 88px 0; border-bottom: 1px solid var(--line); scroll-margin-top: 82px; }
  .section-head { display: grid; grid-template-columns: 180px minmax(0, 1fr); gap: 48px; align-items: start; margin-bottom: 38px; }
  .section-label { display: flex; align-items: baseline; gap: 10px; font-family: var(--font-mono); font-size: .6rem; letter-spacing: .18em; text-transform: uppercase; color: var(--dim); }
  .section-label .num { color: var(--accent); }
  .section-head h2 { max-width: 17ch; margin: 0; font-family: var(--font-display); font-weight: 400; font-size: clamp(2.2rem, 4.6vw, 3.8rem); line-height: 1.02; letter-spacing: -.025em; }
  .section-head .dek { max-width: 58ch; margin: 18px 0 0; color: var(--muted); font-size: 1rem; }

  .about-grid { display: grid; grid-template-columns: .92fr 1.08fr; gap: 56px; align-items: start; }
  .about-quote { position: sticky; top: 100px; }
  .quote-mark { display: block; height: .45em; font-family: var(--font-display); font-size: 4.5rem; line-height: .7; color: var(--accent); }
  .about-quote p { margin: 18px 0 0; font-family: var(--font-display); font-style: italic; font-size: clamp(1.7rem, 2.8vw, 2.4rem); line-height: 1.12; letter-spacing: -.01em; }
  .prose { max-width: 62ch; color: var(--muted); }
  .prose p { margin: 0 0 18px; }
  .prose strong { color: var(--text); font-weight: 600; }
  .prose a { color: var(--accent); text-underline-offset: 3px; }
  .chips { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 26px; }
  .chips span { padding: 6px 11px; border: 1px solid var(--line); border-radius: 999px; font-family: var(--font-mono); font-size: .56rem; letter-spacing: .08em; text-transform: uppercase; color: var(--muted); }

  .services-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
  .service-card { position: relative; padding: 26px; border: 1px solid var(--line); border-radius: 16px; background: var(--panel); transition: border-color .25s, transform .25s; }
  .service-card:hover { border-color: var(--accent); transform: translateY(-3px); }
  .service-top { display: flex; align-items: center; justify-content: space-between; gap: 16px; margin-bottom: 36px; }
  .service-num { font-family: var(--font-mono); font-size: .58rem; letter-spacing: .16em; color: var(--accent); }
  .service-icon { width: 30px; height: 30px; color: var(--muted); }
  .service-card h3 { margin: 0 0 8px; font-family: var(--font-display); font-weight: 400; font-size: 1.55rem; line-height: 1.1; }
  .service-card p { max-width: 40ch; margin: 0; color: var(--muted); font-size: .9rem; }

  .work-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 30px 24px; }
  .project { display: flex; flex-direction: column; text-decoration: none; }
  .project-media { position: relative; display: block; aspect-ratio: 16 / 10; overflow: hidden; border: 1px solid var(--line); border-radius: 14px; background: var(--panel); }
  .project-media img { width: 100%; height: 100%; object-fit: cover; object-position: top center; display: block; transition: transform .65s cubic-bezier(.2, .7, .2, 1); }
  .project:hover .project-media img { transform: scale(1.035); }
  .project-media::after { content: ''; position: absolute; inset: 0; background: linear-gradient(180deg, transparent 60%, rgba(0, 0, 0, .32)); opacity: .55; pointer-events: none; }
  .project-arrow { position: absolute; top: 12px; right: 12px; z-index: 1; display: grid; place-items: center; width: 34px; height: 34px; border: 1px solid var(--line); border-radius: 50%; background: var(--bg); color: var(--text); font-family: var(--font-mono); font-size: .8rem; transition: background .2s, color .2s, border-color .2s; }
  .project:hover .project-arrow { background: var(--accent); border-color: var(--accent); color: var(--accent-contrast); }
  .project-body { padding: 16px 2px 0; }
  .project-tag { display: block; font-family: var(--font-mono); font-size: .56rem; letter-spacing: .16em; text-transform: uppercase; color: var(--accent); }
  .project-title { display: block; margin: 6px 0 3px; font-family: var(--font-display); font-size: 1.65rem; line-height: 1.1; }
  .project-desc { display: block; max-width: 44ch; color: var(--muted); font-size: .88rem; }
  .work-more { margin: 30px 0 0; font-family: var(--font-mono); font-size: .6rem; letter-spacing: .12em; text-transform: uppercase; }
  .work-more a { color: var(--accent); text-decoration: none; }

  .awards { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
  .award { padding: 26px; border: 1px solid var(--line); border-radius: 16px; background: var(--panel); }
  .award-year { display: block; font-family: var(--font-display); font-size: 3rem; line-height: 1; color: var(--accent); }
  .award h3 { margin: 20px 0 5px; font-family: var(--font-sans); font-size: .95rem; font-weight: 600; }
  .award p { margin: 0; color: var(--muted); font-size: .82rem; }

  .quotes { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
  .quote { margin: 0; padding: 30px; border: 1px solid var(--line); border-radius: 16px; background: var(--panel); }
  .quote:first-child { grid-column: 1 / -1; }
  .quote blockquote { margin: 0; font-family: var(--font-display); font-size: clamp(1.35rem, 2.2vw, 1.95rem); line-height: 1.22; letter-spacing: -.01em; }
  .quote figcaption { margin-top: 22px; font-family: var(--font-mono); font-size: .56rem; letter-spacing: .12em; text-transform: uppercase; color: var(--dim); }
  .quote figcaption strong { color: var(--accent); font-weight: 400; }

  .now-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
  .now-card { padding: 24px; border: 1px solid var(--line); border-radius: 16px; background: var(--panel); }
  .now-status { display: flex; align-items: center; gap: 7px; font-family: var(--font-mono); font-size: .56rem; letter-spacing: .14em; text-transform: uppercase; color: var(--accent); }
  .now-status .dot { width: 5px; height: 5px; border-radius: 50%; background: var(--accent); }
  .now-card h3 { margin: 15px 0 6px; font-family: var(--font-display); font-weight: 400; font-size: 1.55rem; line-height: 1.1; }
  .now-card p { margin: 0; color: var(--muted); font-size: .86rem; }
  .frames { margin-top: 48px; padding-top: 28px; border-top: 1px solid var(--line); }
  .frames-head { display: flex; align-items: baseline; justify-content: space-between; gap: 16px; margin-bottom: 18px; }
  .frames-head .label { font-family: var(--font-mono); font-size: .58rem; letter-spacing: .16em; text-transform: uppercase; color: var(--accent); }
  .frames-head a { font-family: var(--font-mono); font-size: .58rem; letter-spacing: .12em; text-transform: uppercase; color: var(--muted); text-decoration: none; }
  .frames-head a:hover { color: var(--accent); }
  .frame-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; }
  .frame { display: block; text-decoration: none; }
  .frame picture { display: block; aspect-ratio: 4 / 5; overflow: hidden; border: 1px solid var(--line); border-radius: 14px; background: var(--panel); }
  .frame img { width: 100%; height: 100%; object-fit: cover; display: block; transition: transform .6s cubic-bezier(.2, .7, .2, 1); }
  .frame:hover img { transform: scale(1.04); }
  .frame-caption { display: block; margin-top: 9px; font-family: var(--font-mono); font-size: .54rem; letter-spacing: .06em; color: var(--dim); line-height: 1.5; }
  .frame-caption strong { color: var(--muted); font-weight: 400; }

  .faq-grid { display: grid; grid-template-columns: .78fr 1.22fr; gap: 56px; align-items: start; }
  .faq-aside { position: sticky; top: 100px; }
  .faq-aside p { margin: 0 0 18px; color: var(--muted); }
  .faq-list { border-top: 1px solid var(--line); }
  .faq-list details { border-bottom: 1px solid var(--line); }
  .faq-list summary { display: flex; justify-content: space-between; gap: 18px; padding: 16px 0; cursor: pointer; list-style: none; font-size: .98rem; font-weight: 600; }
  .faq-list summary::-webkit-details-marker { display: none; }
  .faq-list summary::after { content: '+'; color: var(--accent); font-family: var(--font-mono); font-weight: 400; }
  .faq-list details[open] summary::after { content: '−'; }
  .faq-list details p { max-width: 72ch; margin: 0 0 16px; color: var(--muted); font-size: .92rem; }

  .social-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 0 48px; border-top: 1px solid var(--line); }
  .social-row { display: flex; align-items: center; gap: 16px; padding: 16px 0; border-bottom: 1px solid var(--line); text-decoration: none; }
  .social-name { min-width: 80px; font-family: var(--font-display); font-size: 1.2rem; }
  .social-handle { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-family: var(--font-mono); font-size: .58rem; letter-spacing: .04em; color: var(--muted); }
  .social-arrow { color: var(--dim); font-family: var(--font-mono); transition: color .2s, transform .2s; }
  .social-row:hover .social-arrow { color: var(--accent); transform: translate(1px, -1px); }
  .social-row:hover .social-name { color: var(--accent); }

  .contact { position: relative; overflow: hidden; padding: 100px 0 108px; text-align: center; }
  .contact::before { content: ''; position: absolute; left: 50%; top: -220px; width: 760px; height: 520px; translate: -50% 0; background: radial-gradient(circle, var(--glow), transparent 65%); pointer-events: none; }
  .contact-inner { position: relative; z-index: 1; }
  .contact h2 { margin: 0; font-family: var(--font-display); font-weight: 400; font-size: clamp(3rem, 8vw, 6.2rem); line-height: .94; letter-spacing: -.035em; }
  .contact h2 em { font-style: italic; color: var(--accent); }
  .contact p { max-width: 52ch; margin: 22px auto 0; color: var(--muted); }
  .contact .actions { justify-content: center; margin-top: 26px; }
  .contact-meta { margin: 26px 0 0; font-family: var(--font-mono); font-size: .58rem; letter-spacing: .08em; color: var(--dim); line-height: 1.9; }
  .contact-meta a { color: var(--muted); text-decoration: none; white-space: nowrap; }
  .contact-meta a:hover { color: var(--accent); }

  .footer { padding: 26px 0 34px; }
  .footer-inner { display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap; font-family: var(--font-mono); font-size: .54rem; letter-spacing: .08em; text-transform: uppercase; color: var(--dim); }
  .footer-mark { display: inline-block; width: 18px; height: 18px; margin-right: 8px; vertical-align: -3px; background: var(--dim); }
  .footer a { color: var(--muted); text-decoration: none; }
  .footer a:hover { color: var(--accent); }

  .js [data-reveal] { opacity: 0; transform: translateY(22px); transition: opacity .75s cubic-bezier(.2, .7, .2, 1), transform .75s cubic-bezier(.2, .7, .2, 1); }
  .js [data-reveal].in { opacity: 1; transform: none; }

  @media (max-width: 960px) {
    .hero-inner { grid-template-columns: 1fr; gap: 40px; padding: 56px 0 46px; }
    .portrait-card { justify-self: start; max-width: 420px; }
    .section-head { grid-template-columns: 1fr; gap: 16px; }
    .section-label { margin-bottom: 2px; }
    .about-grid, .faq-grid { grid-template-columns: 1fr; gap: 28px; }
    .about-quote, .faq-aside { position: static; }
    .awards, .now-grid { grid-template-columns: 1fr 1fr; }
    .awards .award:last-child { grid-column: 1 / -1; }
  }
  @media (max-width: 720px) {
    .wrap { padding: 0 20px; }
    .top-inner { min-height: 58px; flex-wrap: wrap; gap: 10px; padding: 11px 20px; }
    .top nav { order: 3; width: 100%; gap: 18px; overflow-x: auto; padding-bottom: 3px; scrollbar-width: none; }
    .top nav::-webkit-scrollbar { display: none; }
    .theme-btn { margin-left: auto; }
    .brand { font-size: .86rem; }
    .hero-inner { gap: 32px; }
    h1 { font-size: clamp(2.75rem, 11.5vw, 4.4rem); }
    .section { padding: 64px 0; scroll-margin-top: 128px; }
    .services-grid, .work-grid, .quotes, .now-grid, .social-grid { grid-template-columns: 1fr; }
    .frame-grid {
      display: flex; gap: 12px; overflow-x: auto; scroll-snap-type: x mandatory;
      padding-bottom: 6px; scrollbar-width: none;
    }
    .frame-grid::-webkit-scrollbar { display: none; }
    .frame { flex: 0 0 78%; scroll-snap-align: start; }
    .quote:first-child, .awards .award:last-child { grid-column: auto; }
    .awards { grid-template-columns: 1fr; }
    .quotes .quote { padding: 24px; }
    .work-grid { gap: 26px; }
    .frames-head { align-items: flex-start; flex-direction: column; gap: 6px; }
    .contact { padding: 72px 0 80px; }
    .footer-inner { flex-direction: column; align-items: flex-start; }
  }
  @media (prefers-reduced-motion: reduce) {
    .js [data-reveal] { opacity: 1; transform: none; transition: none; }
    .marquee-track, .status-dot { animation: none; }
    html { scroll-behavior: auto; }
  }
</style>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<div class="progress" id="progress" aria-hidden="true"></div>
<header class="top">
  <div class="wrap top-inner">
    <a class="brand" href="${site}/" aria-label="Aayush Neupane, home"><span class="brand-mark" aria-hidden="true"></span><span class="brand-dot" aria-hidden="true"></span>Neupane</a>
    <nav aria-label="Primary">
      <a href="${site}/">Home</a>
      <a href="#about" aria-current="page">About</a>
      <a href="#work">Work</a>
      <a href="#faq">FAQ</a>
      <a href="#contact">Contact</a>
    </nav>
    <button class="theme-btn" id="theme-toggle" type="button" aria-label="Toggle color theme" title="Toggle color theme">
      <svg class="moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.8 14.3A8.6 8.6 0 0 1 9.7 3.2 8.6 8.6 0 1 0 20.8 14.3Z"/></svg>
      <svg class="sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>
    </button>
  </div>
</header>
<main id="main">
  <section class="hero">
    <div class="wrap hero-inner">
      <div data-reveal>
        <p class="kicker">Profile / 01</p>
        <h1><span>Aayush</span><span>Neupane<span class="accent">.</span></span></h1>
        <p class="alias">Aayush NP <span>·</span> aayushnp.com</p>
        <p class="lead">Web &amp; game developer from Jhapa, Nepal. I build fast, usable websites with React and TypeScript, games in Unity, and the occasional ESP32 hardware project.</p>
        <ul class="facts">
          <li><span>Based in</span><strong>Jhapa, Nepal</strong></li>
          <li><span>Timezone</span><strong>UTC+05:45</strong></li>
          <li><span>Experience</span><strong>4+ years</strong></li>
          <li><span>Projects</span><strong>27+</strong></li>
        </ul>
        <div class="actions">
          <a class="button" href="#work">See selected work <span aria-hidden="true">↓</span></a>
          <a class="button ghost" href="#contact">Get in touch <span aria-hidden="true">→</span></a>
        </div>
        <a class="email-card" data-reveal href="mailto:contact@aayushnp.com">
          <span class="email-card-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>
          </span>
          <span class="email-card-copy">
            <span class="email-card-label">Prefer email?</span>
            <span class="email-card-address">contact@aayushnp.com</span>
          </span>
          <span class="email-card-arrow" aria-hidden="true">↗</span>
        </a>
        <p class="clients"><strong>Selected clients</strong>Pana / DMK Group · Crystal Cabin · Cup &amp; Guff · Excurion</p>
      </div>
      <figure class="portrait-card" data-reveal>
        <div class="portrait-media">
          <img src="../assets/images/profile/me.JPG" alt="Portrait of Aayush Neupane" width="900" height="1200" fetchpriority="high" />
          <span class="portrait-no">PORTRAIT / 2026</span>
          <span class="status"><span class="status-dot"></span>Open for freelance</span>
        </div>
        <figcaption><span>Jhapa, Nepal</span><span>27.03°N / 87.87°E</span></figcaption>
      </figure>
    </div>
    <div class="marquee" aria-hidden="true">
      <div class="marquee-track">
        <div class="marquee-half">${marqueeHalf}</div>
        <div class="marquee-half">${marqueeHalf}</div>
      </div>
    </div>
  </section>

  <section class="section" id="about">
    <div class="wrap">
      <div class="section-head" data-reveal>
        <div class="section-label"><span class="num">02</span><span>About</span></div>
        <div>
          <h2>A developer who cares about the unglamorous stuff.</h2>
          <p class="dek">Spacing, timing, error states, the words on the buttons. The polish people feel but rarely name.</p>
        </div>
      </div>
      <div class="about-grid" data-reveal>
        <div class="about-quote">
          <span class="quote-mark" aria-hidden="true">“</span>
          <p>I like turning ideas into things people can actually use — from clean, reliable websites to games worth playing.</p>
        </div>
        <div class="prose">
          <p>I&apos;m <strong>Aayush Neupane</strong> — also known as <strong>Aayush NP</strong> — a web developer from Jhapa, Nepal. Since 2022 I&apos;ve been turning ideas into sites people actually use: a booking site for a Canadian detailing business, a virtual classroom platform, and a hardware control deck for a real RC build.</p>
          <p>My bar is the unglamorous stuff: spacing, timing, error states, the words on the buttons. Every project on <a href="${site}/#projects">my portfolio</a> was held to it.</p>
          <p>I build with <strong>React</strong>, <strong>TypeScript</strong>, <strong>Supabase</strong> and <strong>Tailwind CSS</strong>, make games in <strong>Unity</strong>, and tinker with <strong>ESP32</strong> and <strong>Three.js</strong>. I&apos;m open for freelance web and game projects and reply within about 24 hours.</p>
          <p><strong>Now:</strong> shipping freelance web apps, learning offensive-security basics, and photographing streets, skies and gardens around Jhapa.</p>
          <div class="chips" aria-label="Tools and technologies">
            <span>React</span><span>TypeScript</span><span>Next.js</span><span>Supabase</span><span>PostgreSQL</span><span>Unity</span><span>Three.js</span><span>ESP32</span><span>Tailwind</span><span>GSAP</span>
          </div>
        </div>
      </div>
    </div>
  </section>

  <section class="section" id="services">
    <div class="wrap">
      <div class="section-head" data-reveal>
        <div class="section-label"><span class="num">03</span><span>Services</span></div>
        <div>
          <h2>What I can build.</h2>
          <p class="dek">Four ways I usually help — from a single landing page to a full product and the hardware around it.</p>
        </div>
      </div>
      <div class="services-grid" data-reveal>
        ${serviceCards}
      </div>
    </div>
  </section>

  <section class="section" id="work">
    <div class="wrap">
      <div class="section-head" data-reveal>
        <div class="section-label"><span class="num">04</span><span>Selected work</span></div>
        <div>
          <h2>Six projects that show the range.</h2>
          <p class="dek">Web apps, client sites, marketplaces, games and tools. Each one has a full case study.</p>
        </div>
      </div>
      <div class="work-grid" data-reveal>
        ${projectCards}
      </div>
      <p class="work-more"><a href="${site}/#projects">All projects →</a></p>
    </div>
  </section>

  <section class="section" id="recognition">
    <div class="wrap">
      <div class="section-head" data-reveal>
        <div class="section-label"><span class="num">05</span><span>Recognition</span></div>
        <div>
          <h2>A few nods.</h2>
          <p class="dek">Small wins from hackathons and college builds, mostly for shipping under pressure.</p>
        </div>
      </div>
      <div class="awards" data-reveal>
        ${awardCards}
      </div>
    </div>
  </section>

  <section class="section" id="testimonials">
    <div class="wrap">
      <div class="section-head" data-reveal>
        <div class="section-label"><span class="num">06</span><span>Kind words</span></div>
        <div>
          <h2>What clients say.</h2>
          <p class="dek">A few words from the people on the other side of the handoff.</p>
        </div>
      </div>
      <div class="quotes" data-reveal>
        ${quoteCards}
      </div>
    </div>
  </section>

  <section class="section" id="now">
    <div class="wrap">
      <div class="section-head" data-reveal>
        <div class="section-label"><span class="num">07</span><span>Now</span></div>
        <div>
          <h2>What I&apos;m doing now.</h2>
          <p class="dek">The current rotation: one product, one subject to learn, and a camera on the weekends.</p>
        </div>
      </div>
      <div class="now-grid" data-reveal>
        <article class="now-card">
          <p class="now-status"><span class="dot"></span>Shipping</p>
          <h3>Sajilo Damak</h3>
          <p>A services marketplace for Damak, Jhapa — verified pros, direct booking and ward-level coverage.</p>
        </article>
        <article class="now-card">
          <p class="now-status"><span class="dot"></span>Learning</p>
          <h3>Offensive security</h3>
          <p>Labs, notes and fundamentals — the other side of building things on the web.</p>
        </article>
        <article class="now-card">
          <p class="now-status"><span class="dot"></span>Off the clock</p>
          <h3>Photography</h3>
          <p>Streets, skies and gardens around Jhapa, one frame at a time.</p>
        </article>
      </div>
      ${
        frames.length
          ? `<div class="frames" data-reveal>
        <div class="frames-head">
          <span class="label">Off the clock / Frames</span>
          <a href="${site}/#/gallery">See the gallery →</a>
        </div>
        <div class="frame-grid">
          ${frameCards}
        </div>
      </div>`
          : ''
      }
    </div>
  </section>

  <section class="section" id="faq">
    <div class="wrap">
      <div class="section-head" data-reveal>
        <div class="section-label"><span class="num">08</span><span>FAQ</span></div>
        <div>
          <h2>Questions, answered.</h2>
          <p class="dek">The things people usually ask before they send a brief.</p>
        </div>
      </div>
      <div class="faq-grid" data-reveal>
        <aside class="faq-aside">
          <p>Still curious? Send a note with what you&apos;re building and where you&apos;re stuck.</p>
          <a class="button ghost" href="mailto:contact@aayushnp.com">Ask me directly <span aria-hidden="true">→</span></a>
        </aside>
        <div class="faq-list">
          ${faqItems}
        </div>
      </div>
    </div>
  </section>

  <section class="section" id="elsewhere">
    <div class="wrap">
      <div class="section-head" data-reveal>
        <div class="section-label"><span class="num">09</span><span>Elsewhere</span></div>
        <div>
          <h2>Find me around.</h2>
          <p class="dek">The profiles I actually check, and the fastest ways to reach me.</p>
        </div>
      </div>
      <div class="social-grid" data-reveal>
        ${socialRows}
      </div>
    </div>
  </section>

  <section class="contact" id="contact">
    <div class="wrap contact-inner" data-reveal>
      <p class="kicker" style="justify-content:center">10 / Contact</p>
      <h2>Let&apos;s build <em>something.</em></h2>
      <p>Open for freelance web and game projects. Tell me what you&apos;re making — I reply within about 24 hours.</p>
      <div class="actions">
        <a class="button" href="mailto:contact@aayushnp.com">Email Aayush <span aria-hidden="true">→</span></a>
        <a class="button ghost" href="https://wa.me/9779862862023?text=Hi%20Aayush%2C%20I%20found%20your%20about%20page%20and%20want%20to%20discuss%20a%20project." target="_blank" rel="noopener">WhatsApp <span aria-hidden="true">→</span></a>
      </div>
      <p class="contact-meta"><a href="mailto:contact@aayushnp.com">contact@aayushnp.com</a><br /><a href="https://wa.me/9779862862023" target="_blank" rel="noopener">+977 9862862023</a> · Jhapa, Nepal</p>
    </div>
  </section>
</main>
<footer class="footer">
  <div class="wrap footer-inner">
    <p><span class="brand-mark footer-mark" aria-hidden="true"></span>© ${year} Aayush Neupane (Aayush NP · aayushnp). All rights reserved.</p>
    <p><a href="${site}/">aayushnp.com</a> · <a href="#main">Back to top ↑</a></p>
  </div>
</footer>
<script>
  (function () {
    var root = document.documentElement;
    var btn = document.getElementById('theme-toggle');
    if (btn) {
      btn.addEventListener('click', function () {
        var next = root.dataset.theme === 'light' ? 'dark' : 'light';
        root.dataset.theme = next;
        if (window.__applyAboutAccent) window.__applyAboutAccent();
        try { localStorage.setItem('an-theme', next); } catch (e) {}
      });
    }
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var items = Array.prototype.slice.call(document.querySelectorAll('[data-reveal]'));
    if (!reduce && 'IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12 });
      items.forEach(function (el) { io.observe(el); });
    } else {
      items.forEach(function (el) { el.classList.add('in'); });
    }
    var bar = document.getElementById('progress');
    function onScroll() {
      var h = document.documentElement;
      var max = h.scrollHeight - h.clientHeight;
      var p = max > 0 ? h.scrollTop / max : 0;
      if (bar) bar.style.transform = 'scaleX(' + p + ')';
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  })();
</script>
</body>
</html>`;
}
