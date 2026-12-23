import React from 'react';
import HalftonePortrait from './HalftonePortrait';
import { MaskLines, Reveal } from '@/components/ui/motion';
import { PAGE } from '@/components/Nav';
import posthog from '@/lib/posthog';
import zakiPortrait from '../assets/zaki-portrait.webp';

/** The lead story: the headline, and the halftone portrait as the front-page photo. */
export default function Hero() {
  return (
    <section aria-labelledby="hero-heading" className={PAGE}>
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_min(36vw,32.2rem)] lg:grid-rows-[auto_1fr] border-b-2 border-ink">
        <div className="pt-8 lg:pt-10 lg:pr-12">
          {/* The first line runs 7.75em, so a small phone gets the size that keeps it whole. */}
          <h1 id="hero-heading" className="font-bold text-[max(min(2.6rem,(100vw-2.5rem)/7.85),min(5.4vw,4.75rem))] leading-[0.98] tracking-[-0.035em] text-ink">
            <MaskLines
              delay={0.55}
              lines={[
                'I turned GitHub into',
                'a stock market.',
              ]}
            />
          </h1>

          <Reveal inView={false} delay={0.85} className="mt-7 max-w-[34rem]">
            <p className="text-lg md:text-xl leading-relaxed text-ink-2 pretty">
              I’m Zaki Amin Ahmad, a full-stack developer studying Computer Science, with a focus on
              data analytics. I build the whole system: the pipeline, the database, the API and the
              interface.
            </p>
          </Reveal>

          <Reveal inView={false} delay={0.95} className="mt-9 flex flex-wrap items-center gap-3">
            <a
              href="#work"
              onClick={() => posthog.capture('hero_cta_clicked', { cta: 'work' })}
              className="btn btn-primary btn-lg"
            >
              See the work
              <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" aria-hidden="true" fill="none"
                   stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="M8 3v10M3.5 8.5 8 13l4.5-4.5" />
              </svg>
            </a>
            <a
              href="#resume"
              onClick={() => posthog.capture('resume_link_clicked', { source: 'hero' })}
              className="btn btn-lg"
            >
              Open the résumé
            </a>
          </Reveal>
        </div>

        {/* Below lg the quote and the portrait share a row, and the portrait stands on the fold. */}
        <blockquote className="relative z-10 col-start-1 row-start-2 pt-10 self-start max-w-[36%] sm:max-w-none lg:self-end lg:pb-10">
          <p className="text-sm text-ink-3 pretty">“To live without risk is to risk without living.”</p>
        </blockquote>

        <figure className="col-start-1 row-start-2 self-end justify-self-end w-[74%] max-w-[21rem] pt-4 lg:col-start-2 lg:row-start-1 lg:row-span-2 lg:w-full lg:max-w-none lg:pt-6">
          <HalftonePortrait
            src={zakiPortrait}
            aspect={612 / 540}
            label="Halftone portrait of Zaki Amin Ahmad, printed as a grid of dots"
          />
        </figure>
      </div>
    </section>
  );
}
