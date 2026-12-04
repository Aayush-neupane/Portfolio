import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, Download, GraduationCap } from 'lucide-react';
import { withBase } from '../../utils/paths.js';
import { startYear } from '../../utils/stats.js';

gsap.registerPlugin(ScrollTrigger);

const FALLBACK = {
  summary: '',
  experience: [],
  skills: [],
  projects: [],
  education: [],
  certifications: [],
  resumeFile: {},
};

function SectionLabel({ children }) {
  return (
    <p className="font-mono text-[0.65rem] font-medium uppercase tracking-[0.18em] text-accent">
      {children}
    </p>
  );
}

export default function Resume({ data }) {
  const rootRef = useRef(null);
  const d = data || FALLBACK;
  const file = d.resumeFile || {};
  const viewUrl = withBase(file.viewUrl || '/assets/resume.pdf');
  const downloadUrl = withBase(file.downloadUrl || '/assets/resume.pdf');
  const year = new Date().getFullYear();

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
            delay: (i % 4) * 0.05,
            scrollTrigger: { trigger: el, start: 'top 90%', once: true },
          }
        );
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section id="resume" ref={rootRef} className="scroll-mt-20 border-t border-border">
      <div className="mx-auto w-full max-w-6xl px-6 py-24 md:py-32">
        <div className="grid gap-12 lg:grid-cols-[1.15fr_0.85fr] lg:items-start lg:gap-20">
          <div>
            <p data-reveal className="font-mono text-xs font-medium uppercase tracking-[0.18em] text-accent">
              Résumé / {year}
            </p>
            <h2
              data-reveal
              className="mt-5 max-w-2xl font-display text-[clamp(2.6rem,5.5vw,4.6rem)] leading-[0.9] tracking-[-0.03em] text-text"
            >
              Experience,
              <br />
              <em className="italic text-accent">distilled.</em>
            </h2>
            {d.summary && (
              <p data-reveal className="mt-7 max-w-xl text-base leading-[1.7] text-muted">
                {d.summary}
              </p>
            )}
          </div>

          <aside
            data-reveal
            className="rounded-2xl border border-border bg-elevated p-6 lg:mt-1"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="font-mono text-[0.65rem] uppercase tracking-[0.16em] text-muted">
                Open to freelance
              </p>
              <span className="inline-flex items-center gap-2 font-mono text-[0.6rem] uppercase tracking-[0.14em] text-accent">
                <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
                Available
              </span>
            </div>

            <div className="mt-5 flex flex-col gap-2">
              <a
                href={downloadUrl}
                download
                className="inline-flex items-center justify-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-accent-contrast transition duration-200 hover:brightness-110"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                Download PDF
              </a>
              <a
                href={viewUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-border px-5 py-2.5 text-sm font-semibold text-text transition-colors duration-200 hover:border-accent/60 hover:text-accent"
              >
                View Résumé
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>

            <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-border pt-5 font-mono">
              <div>
                <dt className="text-[0.6rem] uppercase tracking-[0.14em] text-muted">Since</dt>
                <dd className="mt-1 text-lg text-text">{startYear(d.experience) ?? 2022}</dd>
              </div>
              <div>
                <dt className="text-[0.6rem] uppercase tracking-[0.14em] text-muted">Roles</dt>
                <dd className="mt-1 text-lg text-text">{d.experience?.length || '-'}</dd>
              </div>
              <div>
                <dt className="text-[0.6rem] uppercase tracking-[0.14em] text-muted">Projects</dt>
                <dd className="mt-1 text-lg text-text">{d.projects?.length || '-'}</dd>
              </div>
              <div>
                <dt className="text-[0.6rem] uppercase tracking-[0.14em] text-muted">Awards</dt>
                <dd className="mt-1 text-lg text-text">{d.certifications?.length || '-'}</dd>
              </div>
            </dl>
          </aside>
        </div>

        <section className="mt-20 border-t border-border pt-10 md:mt-24">
          <div className="grid gap-10 lg:grid-cols-[220px_1fr] lg:gap-16">
            <div className="lg:sticky lg:top-24 lg:self-start">
              <SectionLabel>01 / Experience</SectionLabel>
              <h3 data-reveal className="mt-4 font-display text-3xl leading-tight text-text">
                Where I have
                <br />
                worked.
              </h3>
              <p data-reveal className="mt-4 max-w-xs text-sm leading-relaxed text-muted">
                A timeline of the roles that shaped how I build, teach and ship.
              </p>
            </div>

            <ol>
              {(d.experience || []).map((job) => (
                <li
                  key={job.id}
                  data-reveal
                  className="grid gap-4 border-t border-border py-8 first:border-t-0 first:pt-0 md:grid-cols-[150px_1fr] md:gap-8"
                >
                  <div>
                    <p className="font-mono text-[0.65rem] uppercase tracking-[0.14em] text-accent">
                      {job.startDate} - {job.endDate}
                    </p>
                    {job.endDate === 'Present' && (
                      <span className="mt-2 inline-flex rounded-full border border-accent/30 bg-accent/10 px-2 py-0.5 font-mono text-[0.55rem] uppercase tracking-[0.1em] text-accent">
                        Current
                      </span>
                    )}
                  </div>
                  <div>
                    <h4 className="font-display text-2xl leading-snug text-text">{job.title}</h4>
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
                      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">
                        {job.description}
                      </p>
                    )}
                    {job.achievements && job.achievements.length > 0 && (
                      <ul className="mt-3 space-y-1.5">
                        {job.achievements.map((achievement, i) => (
                          <li key={i} className="flex gap-2.5 text-sm text-muted">
                            <span aria-hidden="true" className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-accent" />
                            {achievement}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {(d.projects || []).length > 0 && (
          <section className="mt-20 border-t border-border pt-10 md:mt-24">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div>
                <SectionLabel>02 / Selected work</SectionLabel>
                <h3 data-reveal className="mt-4 font-display text-3xl leading-tight text-text">
                  Things I have shipped.
                </h3>
              </div>
              <a
                data-reveal
                href="#projects"
                className="group inline-flex items-center gap-1.5 font-mono text-[0.65rem] uppercase tracking-[0.14em] text-muted transition-colors hover:text-accent"
              >
                All projects
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
              </a>
            </div>

            <div className="mt-8 grid gap-4 md:grid-cols-3">
              {d.projects.map((project, i) => (
                <a
                  key={project.title}
                  data-reveal
                  href={project.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex flex-col justify-between rounded-2xl border border-border bg-elevated p-6 transition duration-200 hover:-translate-y-1 hover:border-accent/50"
                >
                  <div>
                    <span className="font-mono text-[0.6rem] uppercase tracking-[0.16em] text-muted">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <h4 className="mt-4 font-display text-2xl leading-snug text-text transition-colors group-hover:text-accent">
                      {project.title}
                    </h4>
                    <p className="mt-3 text-sm leading-relaxed text-muted">{project.description}</p>
                  </div>
                  <div className="mt-6">
                    {project.tech && project.tech.length > 0 && (
                      <p className="font-mono text-[0.6rem] uppercase leading-relaxed tracking-[0.1em] text-accent">
                        {project.tech.join(' · ')}
                      </p>
                    )}
                    <span className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-muted transition-colors group-hover:text-accent">
                      Visit project
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                  </div>
                </a>
              ))}
            </div>
          </section>
        )}

        {(d.skills || []).length > 0 && (
          <section className="mt-20 border-t border-border pt-10 md:mt-24">
            <div className="grid gap-10 lg:grid-cols-[220px_1fr] lg:gap-16">
              <div className="lg:sticky lg:top-24 lg:self-start">
                <SectionLabel>03 / Toolkit</SectionLabel>
                <h3 data-reveal className="mt-4 font-display text-3xl leading-tight text-text">
                  What I build
                  <br />
                  with.
                </h3>
              </div>
              <dl className="grid gap-x-8 gap-y-7 sm:grid-cols-2 lg:grid-cols-3">
                {d.skills.map((group) => (
                  <div key={group.label} data-reveal>
                    <dt className="font-mono text-[0.62rem] uppercase tracking-[0.14em] text-accent">
                      {group.label}
                    </dt>
                    <dd className="mt-2 text-sm leading-relaxed text-muted">
                      {group.items.join(' · ')}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </section>
        )}

        <div className="mt-20 grid gap-12 border-t border-border pt-10 md:mt-24 lg:grid-cols-2 lg:gap-16">
          <section>
            <SectionLabel>04 / Education</SectionLabel>
            <h3 data-reveal className="mt-4 font-display text-3xl leading-tight text-text">
              Foundations.
            </h3>
            <ul className="mt-6 space-y-3">
              {(d.education || []).map((ed) => (
                <li
                  key={ed.id}
                  data-reveal
                  className="flex items-start gap-4 rounded-2xl border border-border bg-elevated p-5"
                >
                  <GraduationCap className="mt-0.5 h-5 w-5 shrink-0 text-accent" aria-hidden="true" />
                  <div>
                    <p className="font-medium text-text">{ed.degree}</p>
                    <p className="mt-1 text-sm leading-relaxed text-muted">
                      {ed.institution}
                      {ed.graduationYear ? ` · ${ed.graduationYear}` : ''}
                      {ed.gpa ? ` · GPA ${ed.gpa}` : ''}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          {(d.certifications || []).length > 0 && (
            <section>
              <SectionLabel>05 / Awards</SectionLabel>
              <h3 data-reveal className="mt-4 font-display text-3xl leading-tight text-text">
                A few wins.
              </h3>
              <ul className="mt-6 space-y-3">
                {d.certifications.map((cert, i) => (
                  <li
                    key={i}
                    data-reveal
                    className="rounded-2xl border border-border bg-subtle p-5"
                  >
                    <div className="flex items-baseline justify-between gap-4">
                      <p className="text-sm font-medium text-text">{cert.name}</p>
                      {cert.year && (
                        <span className="shrink-0 font-mono text-[0.6rem] uppercase tracking-[0.12em] text-accent">
                          {cert.year}
                        </span>
                      )}
                    </div>
                    {cert.issuer && <p className="mt-1 text-sm text-muted">{cert.issuer}</p>}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    </section>
  );
}
