import React, { useCallback, useEffect, useRef, useState } from 'react';
import { m as Motion, useInView, useMotionTemplate, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import CaseStudy from '@/components/CaseStudy';
import { Highlights } from '@/components/ProjectBits';
import { PAGE } from '@/components/Nav';
import { CursorPreview, MaskLines, Rule } from '@/components/ui/motion';
import { builds, featured } from '@/data/skim';
import { useFinePointer, usePrefersReducedMotion } from '@/lib/motion';
import posthog from '@/lib/posthog';

// Pictures the browser can't lazy-load itself are fetched two screens before they
// show: one is too late on a slow phone, where a recording is already downloading.
const NEAR = { once: true, margin: '200% 0px' };

function formatDuration(seconds) {
  const m = Math.floor(seconds / 60);
  const s = String(Math.round(seconds % 60)).padStart(2, '0');
  return `${m}:${s}`;
}

// `frame` wraps the video alone, so a reveal can mask the picture and leave its controls readable.
function DemoVideo({ project, frame = (video) => video }) {
  const ref = useRef(null);
  const near = useInView(ref, NEAR);
  const reduced = usePrefersReducedMotion();
  const [playing, setPlaying] = useState(false);
  const [held, setHeld] = useState(false); // the reader paused it; stop autoplaying
  const saveData = typeof navigator !== 'undefined' && navigator.connection?.saveData;
  const autoplay = !reduced && !saveData && !held;
  const [w, h] = project.demoSize;

  useEffect(() => {
    const video = ref.current;
    if (!video || !autoplay || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) video.play().catch(() => {});
        else video.pause();
      },
      { threshold: 0.4 }
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, [autoplay]);

  const toggle = () => {
    const video = ref.current;
    if (!video) return;
    if (video.paused) {
      setHeld(false);
      video.play().catch(() => {});
      posthog.capture('demo_video_played', { project_title: project.title });
    } else {
      setHeld(true);
      video.pause();
    }
  };

  return (
    <figure>
      {frame(
        <video
          ref={ref}
          src={project.demoVideo}
          poster={near ? project.poster : undefined}
          width={w}
          height={h}
          muted
          loop
          playsInline
          preload="none"
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          aria-label={`Screen recording of ${project.title}`}
          className="block w-full h-auto border border-rule bg-surface"
          style={{ aspectRatio: `${w} / ${h}` }}
        />
      )}
      <figcaption className="mt-3 text-sm text-ink-3">
        <div className="flex items-center gap-3">
          <button type="button" onClick={toggle} className="btn btn-sm btn-icon" aria-pressed={!playing}>
            <span className="sr-only">{playing ? 'Pause the recording' : 'Play the recording'}</span>
            <svg viewBox="0 0 12 12" className="w-2.5 h-2.5" fill="currentColor" aria-hidden="true">
              {playing ? (
                <>
                  <rect x="2.5" y="1.5" width="2.5" height="9" rx="0.6" />
                  <rect x="7" y="1.5" width="2.5" height="9" rx="0.6" />
                </>
              ) : (
                <path d="M3 1.8v8.4a.5.5 0 0 0 .76.43l6.9-4.2a.5.5 0 0 0 0-.86l-6.9-4.2A.5.5 0 0 0 3 1.8z" />
              )}
            </svg>
          </button>
          <span>
            Screen recording, muted · <span className="num text-ink-2">{formatDuration(project.demoDuration)}</span>
          </span>
        </div>
        {project.demoNote && <p className="mt-3 text-base text-ink pretty">{project.demoNote}</p>}
      </figcaption>
    </figure>
  );
}

// The package paints on a canvas fixed to the viewport. Moving it onto the page
// keeps the dust with its column when the reader scrolls mid-effect.
function pinEffectToPage() {
  const observer = new MutationObserver(() => {
    const canvas = document.querySelector('canvas[data-domolition]');
    if (!canvas) return;
    observer.disconnect();
    canvas.style.position = 'absolute';
    canvas.style.top = `${window.scrollY}px`;
  });
  observer.observe(document.body, { childList: true });
  return () => observer.disconnect();
}

/** Lets the reader break its contents with the real `domolition` package, loaded on the first click. */
function Breakable({ children, onBrokenChange }) {
  const [phase, setPhase] = useState('idle'); // idle | breaking | gone
  const [restored, setRestored] = useState(false);
  const hostRef = useRef(null);
  const contentRef = useRef(null);
  const handleRef = useRef(null);

  useEffect(() => () => handleRef.current?.reset(), []);

  const breakIt = useCallback(async () => {
    if (phase !== 'idle') return;
    setPhase('breaking');
    setRestored(false);
    onBrokenChange(true);
    posthog.capture('domolition_triggered');
    const unpin = pinEffectToPage();
    try {
      const { shatter } = await import('domolition/vanilla');
      // Above the page, below the sticky bar (z-40).
      handleRef.current = shatter(contentRef.current, { effect: 'disintegrate', zIndex: 39 });
      await handleRef.current.finished;
      setPhase('gone');
    } catch {
      // The package leaves the column as it found it, so it can be tried again.
      setPhase('idle');
      onBrokenChange(false);
    } finally {
      unpin();
    }
  }, [phase, onBrokenChange]);

  const putBack = () => {
    handleRef.current?.reset();
    setPhase('idle');
    setRestored(true);
    onBrokenChange(false);
  };

  // Keep keyboard focus in the column as its controls swap.
  useEffect(() => {
    const host = hostRef.current;
    if (!host || (phase !== 'gone' && !restored)) return;
    const active = document.activeElement;
    if (active !== document.body && !host.contains(active)) return;
    host.querySelector(phase === 'gone' ? '[data-restore]' : '[data-break]')?.focus({ preventScroll: true });
  }, [phase, restored]);

  return (
    <div ref={hostRef} className="relative">
      <div ref={contentRef} inert={phase === 'gone'} className={restored ? 'rise' : undefined}>
        {children({ breakIt, busy: phase !== 'idle' })}
      </div>

      {phase === 'gone' && (
        <div className="absolute inset-0 flex items-center justify-center">
          <button type="button" onClick={putBack} data-restore className="btn btn-primary rise">
            Put it back
          </button>
        </div>
      )}
    </div>
  );
}

function liveLink(project) {
  if (project.live) return { href: project.live, label: `Visit ${project.liveLabel}`, external: true, kind: 'live' };
  if (project.writeup) return { href: project.writeup, label: 'Read the write-up', external: false, kind: 'writeup' };
  return null;
}

/**
 * The front page's three columns: each project's picture, name and tagline,
 * linked to its spread below. A phone would stack them into a second copy of
 * the same list, so it goes straight to the spreads.
 */
function FrontColumns() {
  return (
    <div className={PAGE}>
      <div className="flex items-baseline justify-between gap-4 pt-5 pb-4 border-b border-rule">
        <h2 id="work-heading" className="label">Selected work</h2>
        <p className="text-sm text-ink-3 hidden md:block">Each story continues below</p>
      </div>
      <div className="hidden md:grid md:grid-cols-3 md:-mx-5">
        {featured.map((p, i) => (
          <article
            key={p.slug}
            className="relative py-8 md:px-5"
          >
            {i > 0 && <Rule axis="y" className="absolute left-0 top-8 bottom-8 w-px" delay={0.15 * i} />}
            <a
              href={`#${p.slug}`}
              onClick={() => posthog.capture('project_teaser_clicked', { project_title: p.title })}
              className="group block"
            >
              <img
                src={p.poster}
                alt=""
                width={p.demoSize[0]}
                height={p.demoSize[1]}
                loading="lazy"
                decoding="async"
                className="w-full aspect-[16/10] object-cover object-top border border-rule bg-surface"
              />
              <h3 className="mt-5 text-[1.75rem] leading-[1.05] font-bold tracking-[-0.03em] text-ink">
                <span className="sig">{p.title}</span>
              </h3>
              <p className="mt-1.5 text-ink-2 balance">{p.tagline}</p>
            </a>
          </article>
        ))}
      </div>
    </div>
  );
}

/**
 * A front-page column opens into its spread: the recording starts clipped to
 * a column's share of the page and unfolds to full width as the spread
 * scrolls in, with a crease riding the edge. Wide screens only; a phone shows
 * it whole.
 */
function Spread({ project, night = false }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const [wide, setWide] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const sync = () => setWide(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);
  const unfold = wide && !reduce;

  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.95', 'start 0.15'] });
  const open = useTransform(scrollYProgress, [0, 1], unfold ? [0, 1] : [1, 1], { clamp: true });
  const inset = useTransform(open, (v) => `${(1 - v) * 52}%`);
  // 1px of slack on every side, or a fractional height shaves the picture's hairline border off.
  const clipPath = useMotionTemplate`inset(-1px calc(${inset} - 1px) -1px -1px)`;
  const crease = useTransform(open, (v) => `${100 - (1 - v) * 52}%`);
  const creaseOpacity = useTransform(open, [0.9, 1], [1, 0]);
  const cta = liveLink(project);

  return (
    <section id={project.slug} ref={ref} aria-labelledby={`${project.slug}-title`} className={night ? 'night' : ''}>
      <div className={`${PAGE} py-16 md:py-24`}>
        <header className="grid lg:grid-cols-12 gap-x-10 gap-y-3 items-end pb-6 border-b border-rule">
          <h3 id={`${project.slug}-title`} className="lg:col-span-8 font-bold text-[clamp(2.5rem,5.2vw,4.5rem)] leading-[0.98] tracking-[-0.035em] text-ink">
            <MaskLines inView lines={[project.title]} />
          </h3>
          <p className="lg:col-span-4 text-xl text-ink-2 balance lg:pb-2">{project.tagline}</p>
        </header>

        <div className="mt-10 grid lg:grid-cols-12 gap-10">
          <div className="lg:col-span-4 flex flex-col">
            <p className="text-lg leading-relaxed text-ink pretty">{project.summary}</p>
            <p className="mt-4 text-sm text-ink-3">
              {project.statusLine}
              {project.github && (
                <>
                  {' · '}
                  <a
                    href={project.github}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => posthog.capture('project_link_clicked', { project_title: project.title, link_type: 'github', project_type: 'featured' })}
                    className="link py-3 whitespace-nowrap"
                  >
                    Source on GitHub<span className="sr-only"> for {project.title} (opens in a new tab)</span>
                  </a>
                </>
              )}
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <CaseStudy
                project={project}
                trigger={<button type="button" className="btn btn-primary">Read the case study</button>}
              />
              {cta && (
                <a
                  href={cta.href}
                  target={cta.external ? '_blank' : undefined}
                  rel={cta.external ? 'noreferrer' : undefined}
                  onClick={() =>
                    cta.kind === 'writeup'
                      ? posthog.capture('case_study_link_clicked', { project_title: project.title, link_type: 'writeup' })
                      : posthog.capture('project_link_clicked', { project_title: project.title, link_type: 'live', project_type: 'featured' })
                  }
                  className="btn"
                >
                  {cta.label}
                  {cta.external && <span className="sr-only"> (opens in a new tab)</span>}
                </a>
              )}
            </div>
          </div>

          <div className="lg:col-span-8">
            <DemoVideo
              project={project}
              frame={(video) => (
                <div className="relative">
                  <Motion.div style={{ clipPath }}>{video}</Motion.div>
                  {unfold && (
                    <Motion.span
                      aria-hidden="true"
                      className="absolute top-0 bottom-0 w-px bg-rule-2"
                      style={{ left: crease, opacity: creaseOpacity }}
                    />
                  )}
                </div>
              )}
            />
          </div>
        </div>

        <Highlights items={project.top} className="mt-14" />
      </div>
    </section>
  );
}

function BuildLinks({ project }) {
  const link = 'link text-sm font-medium inline-flex items-center min-h-[36px]';
  const track = (type) => () =>
    posthog.capture('project_link_clicked', { project_title: project.title, link_type: type, project_type: 'index' });
  return (
    <>
      {project.github && (
        <a href={project.github} target="_blank" rel="noreferrer" onClick={track('github')} className={link}>
          Source<span className="sr-only"> for {project.title} (opens in a new tab)</span>
        </a>
      )}
      {project.live && (
        <a href={project.live} target="_blank" rel="noreferrer" onClick={track('live')} className={link}>
          Site<span className="sr-only"> for {project.title} (opens in a new tab)</span>
        </a>
      )}
      {project.npm && (
        <a href={project.npm} target="_blank" rel="noreferrer" onClick={track('npm')} className={link}>
          npm<span className="sr-only"> (opens in a new tab)</span>
        </a>
      )}
    </>
  );
}

function Brief({ project, fine, breakIt, busy }) {
  return (
    <div>
      {!fine && (
        <img
          src={project.poster}
          alt=""
          loading="lazy"
          decoding="async"
          className="mb-5 w-full aspect-[16/10] object-cover object-top border border-rule bg-surface"
        />
      )}
      <h3 className="text-2xl font-bold tracking-[-0.03em] text-ink">
        <CaseStudy
          project={project}
          trigger={
            <button type="button" className="sig text-left">
              {project.title}<span className="sr-only">, open the write-up</span>
            </button>
          }
        />
      </h3>
      <p className="mt-1.5 text-ink-2 balance">{project.tagline}</p>
      <p className="mt-4 text-[15px] leading-relaxed text-ink-2 pretty">{project.summary}</p>
      <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2">
        {breakIt && (
          <button type="button" onClick={breakIt} aria-busy={busy} data-break className="btn btn-sm">
            Break this column
          </button>
        )}
        <BuildLinks project={project} />
      </div>
    </div>
  );
}

/** The other builds, as the paper's "In brief" columns. Hovering one shows its picture beside the cursor. */
function Briefs() {
  const [active, setActive] = useState(null);
  const [broken, setBroken] = useState(null);
  const fine = useFinePointer();
  const ref = useRef(null);
  const near = useInView(ref, NEAR);
  return (
    <section ref={ref} aria-labelledby="briefs-heading" className={`${PAGE} pt-16 md:pt-24 pb-8`}>
      <div className="flex items-baseline justify-between gap-4 pb-4 border-b-2 border-ink">
        <h2 id="briefs-heading" className="label text-ink">In brief</h2>
        <p className="text-sm text-ink-3 hidden sm:block">More builds, each with its source</p>
      </div>
      <div className="grid md:grid-cols-2 md:gap-x-10">
        {builds.map((b, i) => (
          <article
            key={b.slug}
            id={b.slug}
            className={`relative py-8 ${i > 0 ? 'border-t border-rule' : ''} ${i === 1 ? 'md:border-t-0' : ''}`}
            onPointerEnter={() => setActive(b.slug)}
            onPointerLeave={() => setActive(null)}
          >
            {i % 2 === 1 && <Rule axis="y" className="hidden md:block absolute -left-5 top-8 bottom-8 w-px" delay={0.12 * i} />}
            {b.breakable ? (
              <Breakable
                onBrokenChange={(on) => {
                  setBroken(on ? b.slug : null);
                  setActive(null); // no preview over the restored column until the cursor comes back
                }}
              >
                {({ breakIt, busy }) => <Brief project={b} fine={fine} breakIt={breakIt} busy={busy} />}
              </Breakable>
            ) : (
              <Brief project={b} fine={fine} />
            )}
          </article>
        ))}
      </div>
      <CursorPreview
        items={near ? builds.map((b) => ({ id: b.slug, src: b.poster })) : []}
        activeId={active === broken ? null : active}
      />
    </section>
  );
}

export default function Projects() {
  return (
    <section id="work" aria-labelledby="work-heading">
      <FrontColumns />
      <div className="md:mt-8">
        <Spread project={featured[0]} />
        <Spread project={featured[1]} night />
        <Spread project={featured[2]} />
      </div>
      <Briefs />
    </section>
  );
}
