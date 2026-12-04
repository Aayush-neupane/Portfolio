import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, Download, GraduationCap } from 'lucide-react';
import { withBase } from '../../utils/paths.js';
import { startYear } from '../../utils/stats.js';

gsap.registerPlugin(ScrollTrigger);

const FALLBACK = { summary: '', experience: [], skills: [], projects: [], education: [], certifications: [], resumeFile: {} };

export default function Resume({ data }) {
  const rootRef = useRef(null);
  const d = data || FALLBACK;
  const file = d.resumeFile || {};
  const viewUrl = withBase(file.viewUrl || '/assets/resume.pdf');
  const downloadUrl = withBase(file.downloadUrl || '/assets/resume.pdf');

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
    <section id="resume" ref={rootRef} className="scroll-mt-20 border-t border-border">
      <div className="mx-auto grid w-full max-w-6xl gap-12 px-6 py-24 md:py-32 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <p
            data-reveal
            className="font-mono text-xs font-medium uppercase tracking-[0.18em] text-accent"
          >
            Résumé
          </p>
          <h2
            data-reveal
            className="mt-4 font-display text-[clamp(2rem,4vw,3rem)] leading-tight text-text"
          >
            Experience,
            <br />
            <em className="italic text-accent">distilled.</em>
          </h2>
          {d.summary && (
            <p data-reveal className="mt-5 max-w-md leading-[1.6] text-muted">
              {d.summary}
            </p>
          )}
          <div data-reveal className="mt-8 flex flex-wrap gap-3">
            <a
              href={downloadUrl}
              download
              className="inline-flex items-center gap-2 rounded-full bg-accent px-6 py-2.5 text-sm font-semibold text-accent-contrast transition duration-200 hover:brightness-110"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              Download PDF
            </a>
            <a
              href={viewUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-accent/60 px-6 py-2.5 text-sm font-semibold text-accent transition duration-200 hover:bg-accent hover:text-accent-contrast"
            >
              View Résumé
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
          <dl data-reveal className="mt-8 flex gap-8 border-t border-border pt-5 font-mono">
            <div>
              <dt className="text-[0.7rem] uppercase tracking-[0.14em] text-muted">Since</dt>
              <dd className="mt-1 text-lg text-text">{startYear(d.experience) ?? 2022}</dd>
            </div>
            <div>
              <dt className="text-[0.7rem] uppercase tracking-[0.14em] text-muted">Roles</dt>
              <dd className="mt-1 text-lg text-text">{d.experience?.length || '-'}</dd>
            </div>
            <div>
              <dt className="text-[0.7rem] uppercase tracking-[0.14em] text-muted">Awards</dt>
              <dd className="mt-1 text-lg text-text">{d.certifications?.length || '-'}</dd>
            </div>
          </dl>
        </div>

        <div>
          <h3
            data-reveal
            className="font-mono text-[0.7rem] font-medium uppercase tracking-[0.18em] text-muted"
          >
            Experience
          </h3>
          <ol className="mt-5 space-y-0">
            {(d.experience || []).map((job) => (
              <li key={job.id} data-reveal className="group relative border-l border-border pb-9 pl-7 last:pb-0">
                <span
                  aria-hidden="true"
                  className="absolute -left-[5px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-bg bg-muted transition-colors duration-200 group-hover:bg-accent"
                />
                <div className="flex flex-wrap items-center gap-2 font-mono text-[0.7rem] uppercase tracking-[0.14em] text-accent">
                  <span>
                    {job.startDate} - {job.endDate}
                  </span>
                  {job.endDate === 'Present' && (
                    <span className="rounded-full border border-accent/30 bg-accent/10 px-2 py-0.5 text-[0.55rem] tracking-[0.1em]">
                      Current
                    </span>
                  )}
                </div>
                <h4 className="mt-2 font-display text-2xl leading-snug text-text">
                  {job.title}
                </h4>
                <p className="mt-1 text-sm text-muted">
                  {job.website ? (
                    <a
                      href={job.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-accent underline decoration-accent/40 underline-offset-4 transition-colors hover:text-accent-deep hover:decoration-accent"
                    >
                      {job.company}
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  ) : (
                    job.company
                  )}
                  {job.location ? ` · ${job.location}` : ''}
                </p>
                {job.description && (
                  <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted">
                    {job.description}
                  </p>
                )}
                {job.achievements && job.achievements.length > 0 && (
                  <ul className="mt-3 space-y-1.5">
                    {job.achievements.map((a, i) => (
                      <li key={i} className="flex gap-2.5 text-sm text-muted">
                        <span aria-hidden="true" className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-accent" />
                        {a}
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ol>

          {(d.projects || []).length > 0 && (
            <>
              <h3
                data-reveal
                className="mt-12 font-mono text-[0.7rem] font-medium uppercase tracking-[0.18em] text-muted"
              >
                Selected Work
              </h3>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {d.projects.map((project) => (
                  <a
                    key={project.title}
                    data-reveal
                    href={project.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex flex-col rounded-xl border border-border bg-elevated p-5 transition duration-200 hover:-translate-y-0.5 hover:border-accent/50"
                  >
                    <span className="flex items-start justify-between gap-3">
                      <span className="font-display text-lg leading-snug text-text transition-colors group-hover:text-accent">
                        {project.title}
                      </span>
                      <ArrowUpRight className="mt-1 h-4 w-4 shrink-0 text-muted transition-colors group-hover:text-accent" aria-hidden="true" />
                    </span>
                    <span className="mt-2 text-sm leading-relaxed text-muted">
                      {project.description}
                    </span>
                    {project.tech && project.tech.length > 0 && (
                      <span className="mt-3 font-mono text-[0.6rem] uppercase tracking-[0.12em] text-accent">
                        {project.tech.join(' · ')}
                      </span>
                    )}
                  </a>
                ))}
              </div>
            </>
          )}

          {(d.skills || []).length > 0 && (
            <>
              <h3
                data-reveal
                className="mt-12 font-mono text-[0.7rem] font-medium uppercase tracking-[0.18em] text-muted"
              >
                Toolkit
              </h3>
              <dl className="mt-5 grid gap-x-8 gap-y-4 sm:grid-cols-2">
                {d.skills.map((group) => (
                  <div key={group.label} data-reveal>
                    <dt className="font-mono text-[0.62rem] uppercase tracking-[0.14em] text-accent">
                      {group.label}
                    </dt>
                    <dd className="mt-1.5 text-sm leading-relaxed text-muted">
                      {group.items.join(' · ')}
                    </dd>
                  </div>
                ))}
              </dl>
            </>
          )}

          <h3
            data-reveal
            className="mt-12 font-mono text-[0.7rem] font-medium uppercase tracking-[0.18em] text-muted"
          >
            Education
          </h3>
          <ul className="mt-5 space-y-4">
            {(d.education || []).map((ed) => (
              <li
                key={ed.id}
                data-reveal
                className="flex items-start gap-4 rounded-xl border border-border bg-elevated p-5 transition-colors duration-200 hover:border-linestrong"
              >
                <GraduationCap className="mt-0.5 h-5 w-5 shrink-0 text-accent" aria-hidden="true" />
                <div>
                  <p className="font-medium text-text">{ed.degree}</p>
                  <p className="mt-0.5 text-sm text-muted">
                    {ed.institution}
                    {ed.graduationYear ? ` · ${ed.graduationYear}` : ''}
                    {ed.gpa ? ` · GPA ${ed.gpa}` : ''}
                  </p>
                </div>
              </li>
            ))}
          </ul>

          {(d.certifications || []).length > 0 && (
            <>
              <h3
                data-reveal
                className="mt-12 font-mono text-[0.7rem] font-medium uppercase tracking-[0.18em] text-muted"
              >
                Awards & Certifications
              </h3>
              <ul className="mt-5 grid gap-2 sm:grid-cols-2">
                {d.certifications.map((c, i) => (
                  <li
                    key={i}
                    data-reveal
                    className="rounded-lg border border-border bg-subtle p-3.5 transition duration-200 hover:border-linestrong"
                  >
                    <p className="text-sm text-text">{c.name}{c.year ? ` · ${c.year}` : ''}</p>
                    {c.issuer && <p className="mt-0.5 text-xs text-muted">{c.issuer}</p>}
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
