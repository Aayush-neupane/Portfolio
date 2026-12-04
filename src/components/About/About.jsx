import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, ArrowUpRight, Facebook, Instagram, Mail, MessageCircle } from 'lucide-react';
import { withBase } from '../../utils/paths.js';
import SmartImage from '../Loader/SmartImage.jsx';

gsap.registerPlugin(ScrollTrigger);

function details(sinceYear) {
  return [
    { label: 'Base', value: 'Jhapa, Nepal · UTC+5:45' },
    { label: 'Stack', value: 'React · TypeScript · Supabase' },
    { label: 'Experience', value: `Building for the web since ${sinceYear ?? 2022}` },
    { label: 'Open to', value: 'Freelance' },
  ];
}

const SOCIALS_BASE = [
  { key: 'ig', cls: 'social-ig', label: 'Instagram', href: 'https://www.instagram.com/aayushh.np', Icon: Instagram, me: true },
  { key: 'fb', cls: 'social-fb', label: 'Facebook', href: 'https://www.facebook.com/khatra.manxey.071129', Icon: Facebook, me: true },
];

const SHOW_TESTIMONIALS = true;

const TESTIMONIALS = [
  {
    quote:
      'At DMK Group, we value his dedication, technical contribution, and ability to transform ideas into functional, user-focused digital solutions.',
    name: 'Pana (DMK Group)',
    role: 'Website builder, Damak',
    logo: '/assets/images/clients/pana.svg',
  },
  {
    quote:
      'Aayush Neupane built a website for our crystal cabin that presents the property clearly and works flawlessly. Professional, reliable, and a pleasure to work with. Highly recommended.',
    name: 'Crystal Cabin Detailing',
    role: 'Detailing studio, Canada',
    logo: '/assets/images/clients/crystal-cabin.webp',
  },
  {
    quote:
      'Aayush Neupane did an excellent job building a website for our Cup & Guff. The website looks amazing, showcases our property beautifully, and works perfectly. He was professional, responsive, and reliable throughout the entire process. Highly recommended for anyone looking for quality web development services.',
    name: 'Cup & Guff',
    role: 'Kitchen & night delivery, Damak',
    logo: '/assets/images/clients/cup-and-guff.webp',
  },
];

function Portrait() {
  return (
    <figure data-reveal className="group relative mt-9 max-w-xs">
      <div
        aria-hidden="true"
        className="absolute -bottom-3 -right-3 h-full w-full rounded-xl border border-border transition-colors duration-200 group-hover:border-linestrong"
      />
      <div className="relative overflow-hidden rounded-xl border border-border bg-subtle transition-colors duration-200 group-hover:border-linestrong">
        <SmartImage
          src={withBase('/assets/images/profile/me.JPG')}
          alt="Portrait of Aayush Neupane"
          mark={48}
          caption="portrait unavailable"
          className="aspect-[4/5] w-full"
          imgClassName="h-full w-full object-cover group-hover:scale-[1.03]"
        />
      </div>
      <figcaption className="mt-3 font-mono text-[0.7rem] uppercase tracking-[0.16em] text-muted">
        Aayush Neupane, Jhapa, Nepal
      </figcaption>
    </figure>
  );
}

export default function About({ profile, whatsapp, sinceYear }) {
  const rootRef = useRef(null);
  const email = profile?.email || 'contact@aayushnp.com';

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray('[data-reveal]').forEach((el, i) => {
        gsap.fromTo(
          el,
          { opacity: 0, y: 24 },
          {
            opacity: 1,
            y: 0,
            duration: 0.7,
            ease: 'power3.out',
            delay: (i % 4) * 0.06,
            scrollTrigger: { trigger: el, start: 'top 88%', once: true },
          }
        );
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section id="about" ref={rootRef} className="scroll-mt-20 border-t border-border">
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-6 pt-24 pb-12 md:pt-32 md:pb-16 lg:grid-cols-[40%_60%] lg:gap-14">
        <div>
          <p
            data-reveal
            className="font-mono text-xs font-medium uppercase tracking-[0.18em] text-accent"
          >
            About
          </p>
          <h2
            data-reveal
            className="mt-4 font-display text-[clamp(2rem,4vw,3rem)] leading-tight text-text"
          >
            Developer who
            <br />
            cares about <em className="italic text-accent">craft.</em>
          </h2>

          <Portrait />

          <nav data-reveal aria-label="Social profiles" className="mt-7">
            <p className="font-mono text-[0.7rem] uppercase tracking-[0.18em] text-muted">
              Elsewhere
            </p>

            <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-3">
              {(() => {
                const waNumber = whatsapp?.phoneNumber || '';
                const waText = whatsapp?.defaultMessage || 'Hi Aayush, I found your portfolio and want to chat.';
                const socials = waNumber
                  ? [...SOCIALS_BASE, { key: 'wa', cls: 'social-wa', label: 'WhatsApp', href: `https://wa.me/${waNumber}?text=${encodeURIComponent(waText)}`, Icon: MessageCircle }]
                  : SOCIALS_BASE;
                return socials.map(({ key, cls, label, href, Icon, me }) => (
                <li key={key}>
                  <a
                    href={href}
                    target="_blank"
                    rel={`noopener noreferrer${me ? ' me' : ''}`}
                    aria-label={`${label} profile`}
                    className={`social-link ${cls} inline-flex items-center gap-2 text-sm font-medium text-muted hover:text-text`}
                  >
                    <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                    <span className="social-platform social-label">{label}</span>
                  </a>
                </li>
              ))
              })()}
            </ul>
          </nav>

          <a
            data-reveal
            href={`mailto:${email}?subject=${encodeURIComponent('Project inquiry from your portfolio')}`}
            className="group mt-6 flex items-center justify-between gap-4 rounded-xl border border-accent/30 bg-accent-soft/40 px-5 py-4 transition duration-200 hover:border-accent/60 hover:bg-accent-soft"
          >
            <span className="min-w-0">
              <span className="flex items-center gap-2 font-mono text-[0.6rem] uppercase tracking-[0.16em] text-accent">
                <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                Prefer email?
              </span>
              <span className="mt-1.5 block truncate font-display text-xl text-text transition-colors group-hover:text-accent sm:text-2xl">
                {email}
              </span>
            </span>
            <ArrowUpRight className="h-5 w-5 shrink-0 text-accent transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
          </a>
        </div>

        <div>
          <p data-reveal className="text-base leading-[1.6] text-muted md:text-lg">
            I&apos;m Aayush Neupane — also known as Aayush NP — a web developer
            from Jhapa, Nepal. Since 2022 I&apos;ve been turning ideas into
            sites people actually use, a booking site for a Canadian detailing
            business, a virtual classroom platform, and a hardware control deck
            for a real RC build.
          </p>
          <p data-reveal className="mt-5 text-base leading-[1.6] text-muted md:text-lg">
            My bar is the unglamorous stuff: spacing, timing, error states, the
            words on the buttons. Every project on this page was held to it.
          </p>

          <p data-reveal className="mt-6 font-mono text-xs tracking-[0.08em] text-muted">
            <span className="uppercase text-accent">Now: </span>
            <span className="text-text">{profile?.now || 'Shipping freelance web apps.'}</span>
          </p>

          <a
            data-reveal
            href={withBase('/about/')}
            className="mt-6 inline-flex items-center gap-2 rounded-full border border-accent/60 px-5 py-2.5 text-sm font-semibold text-accent transition-colors duration-200 hover:bg-accent hover:text-accent-contrast"
          >
            Read more about me
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>

          <dl data-reveal className="mt-9 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {details(sinceYear).map((d) => (
              <div
                key={d.label}
                className="rounded-xl border border-border bg-elevated p-5 transition-colors duration-200 hover:border-linestrong"
              >
                <dt className="font-mono text-[0.7rem] uppercase tracking-[0.14em] text-muted">
                  {d.label}
                </dt>
                <dd className="mt-1.5 font-medium text-text">{d.value}</dd>
              </div>
            ))}
          </dl>

          <div data-reveal className="mt-4 rounded-xl border border-border bg-elevated">
            <p className="border-b border-border px-5 py-3 font-mono text-[0.7rem] uppercase tracking-[0.18em] text-muted">
              Recognition
            </p>
            <ul>
              <li className="flex items-baseline gap-3 border-b border-border px-5 py-3.5">
                <span className="font-mono text-xs text-accent">01</span>
                <p className="text-sm text-text">
                  2nd place, Webathon,{' '}
                  <span className="text-muted">Madan Bhandari Memorial College, 2026</span>
                </p>
              </li>
              <li className="flex items-baseline gap-3 border-b border-border px-5 py-3.5">
                <span className="font-mono text-xs text-accent">02</span>
                <p className="text-sm text-text">
                  Web development hackathon,{' '}
                  <span className="text-muted">Madan Bhandari Memorial College, 2025</span>
                </p>
              </li>
              <li className="flex items-baseline gap-3 px-5 py-3.5">
                <span className="font-mono text-xs text-accent">03</span>
                <p className="text-sm text-text">
                  Hackathon participant,{' '}
                  <span className="text-muted">White House College, Birtamode, 2026</span>
                </p>
              </li>
            </ul>
          </div>
          <span className="sr-only">{profile?.location || ''}</span>
        </div>
      </div>
      {SHOW_TESTIMONIALS && (
      <div className="mx-auto w-full max-w-6xl px-6 pb-24 md:pb-32">
        <div data-reveal className="mt-2">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <p className="font-mono text-[0.7rem] uppercase tracking-[0.18em] text-muted">
              Kind words
            </p>
          </div>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            {TESTIMONIALS.map(({ quote, name, role, logo }) => (
              <figure
                key={`${name}-${quote}`}
                className="relative rounded-xl border border-border bg-elevated p-6"
              >
                <blockquote className="font-display text-xl leading-snug text-text">
                  &ldquo;{quote}&rdquo;
                </blockquote>
                <figcaption className="mt-5 flex items-center gap-3 border-t border-border pt-4 text-sm">
                  {logo ? (
                    <img
                      src={withBase(logo)}
                      alt={`${name} logo`}
                      className="h-10 w-10 shrink-0 rounded-lg border border-border bg-base object-contain p-1"
                    />
                  ) : (
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-dashed border-border font-mono text-[0.5rem] uppercase tracking-[0.08em] text-muted/60">
                      Logo
                    </span>
                  )}
                  <span className="min-w-0">
                    <span className="font-semibold text-text">{name}</span>
                    <span className="mt-0.5 block text-muted">{role}</span>
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </div>
      )}
    </section>
  );
}
