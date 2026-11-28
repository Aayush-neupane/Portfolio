import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Menu, X } from 'lucide-react';
import ThemeToggle from '../ThemeToggle/ThemeToggle.jsx';
import AccentPicker from '../ThemeToggle/AccentPicker.jsx';
import LogoMark from '../Logo/LogoMark.jsx';
import { useDialogFocus, inertBackground } from '../../utils/a11y.js';

const FALLBACK_LINKS = [
  { id: 'home', label: 'Home', href: '#home' },
  { id: 'about', label: 'About', href: '#about' },
  { id: 'skills', label: 'Skills', href: '#skills' },
  { id: 'projects', label: 'Projects', href: '#projects' },
  { id: 'services', label: 'Services', href: '#services' },
  { id: 'resume', label: 'Resume', href: '#resume' },
  { id: 'gallery', label: 'Gallery', href: '#/gallery' },
  { id: 'writing', label: 'Writing', href: '#/writing' },
  { id: 'contact', label: 'Contact', href: '#contact' },
];

export default function Navbar({ links, activeSection, onNavClick, isGallery, route }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const overlayRef = useRef(null);
  const items = links && links.length > 0 ? links : FALLBACK_LINKS;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const restoreInert = inertBackground();
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
      restoreInert();
    };
  }, [open]);

  useDialogFocus({ active: open, containerRef: overlayRef });

  const go = (e, href) => {
    e.preventDefault();
    setOpen(false);
    if (onNavClick) onNavClick(href);
  };

  const isActive = (item) => {
    if (item.href.startsWith('#/')) {
      if (!route) return false;
      return route === item.href || route.startsWith(`${item.href}/`);
    }
    return !isGallery && activeSection === item.id;
  };

  return (
    <>
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-200 print:hidden ${scrolled ? 'border-b border-border bg-bg/80 backdrop-blur-md' : 'border-b border-transparent bg-transparent'
        }`}
    >
      <nav
        aria-label="Primary"
        className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-3 sm:px-6"
      >
        <a
          href="#home"
          onClick={(e) => go(e, '#home')}
          aria-label="Aayush Neupane, home"
          className="group flex items-center gap-1.5 font-syne text-[clamp(1.1rem,1.5vw,1.4rem)] font-extrabold uppercase leading-none tracking-[0.02em] text-text transition-colors hover:text-accent max-sm:gap-1 max-sm:text-[0.95rem]"
        >
          <LogoMark className="h-10 w-10 max-sm:h-8 max-sm:w-8" imgClassName="brand-mark" eager />
          <span
            aria-hidden="true"
            className="inline-block h-[5px] w-[5px] shrink-0 rounded-full bg-accent"
          />
          <span className="leading-none">Neupane</span>
        </a>

        <div className="hidden items-center gap-4 lg:flex lg:gap-5">
          {items.map((item) => (
            <a
              key={item.id}
              href={item.href}
              onClick={(e) => go(e, item.href)}
              aria-current={isActive(item) ? 'page' : undefined}
              className={`nav-link text-[0.82rem] font-medium transition-colors hover:text-accent ${isActive(item) ? 'active text-accent' : 'text-muted'
                }`}
            >
              {item.label}
            </a>
          ))}
          <ThemeToggle />
          <AccentPicker />
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <span className="block max-sm:hidden">
            <AccentPicker />
          </span>
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-label={open ? 'Close menu' : 'Open menu'}
            className="grid h-11 w-11 place-items-center rounded-lg border border-border bg-elevated text-text"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>
    </header>

      {open &&
        createPortal(
          <div
            ref={overlayRef}
            className="fixed inset-0 z-40 flex flex-col overflow-y-auto overscroll-contain bg-bg px-6 pb-10 pt-24 lg:hidden"
          >
          <nav aria-label="Mobile" className="flex flex-col">
            {items.map((item, i) => {
              const active = isActive(item);
              return (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={(e) => go(e, item.href)}
                  aria-current={active ? 'page' : undefined}
                  className="route-loader-in group flex items-baseline gap-4 border-b border-border/60 py-3.5"
                  style={{ animationDelay: `${i * 55}ms` }}
                >
                  <span
                    aria-hidden="true"
                    className="font-mono text-xs tabular-nums text-muted"
                  >
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span
                    className={`font-display text-4xl tracking-[-0.01em] transition-colors ${
                      active ? 'text-accent' : 'text-text group-hover:text-accent'
                    }`}
                  >
                    {item.label}
                  </span>
                  {active && (
                    <span
                      aria-hidden="true"
                      className="ml-auto h-1.5 w-1.5 rounded-full bg-accent"
                    />
                  )}
                </a>
              );
            })}
          </nav>
          <button
            type="button"
            onClick={(e) => go(e, '#contact')}
            className="route-loader-in inline-flex items-center justify-center gap-2 rounded-full bg-accent px-7 py-3.5 text-sm font-semibold text-accent-contrast transition-colors hover:brightness-110"
            style={{ animationDelay: `${(items.length + 1) * 55}ms` }}
          >
            Get in touch
          </button>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close menu"
            className="route-loader-in mt-3 inline-flex items-center justify-center gap-2 rounded-full border border-border px-7 py-3 text-sm font-medium text-muted transition-colors hover:border-linestrong hover:text-text"
            style={{ animationDelay: `${(items.length + 2) * 55}ms` }}
          >
            Close
          </button>
        </div>,
        document.body
      )}
    </>
  );
}
