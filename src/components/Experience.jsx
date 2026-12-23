import React from 'react';
import { timeline } from '@/data/profile';
import { PAGE } from '@/components/Nav';
import { Rule } from '@/components/ui/motion';
import posthog from '@/lib/posthog';

export function YearSpan({ start, end }) {
  return (
    <span className="text-ink-3">
      <span className="num text-ink">{start}</span>
      {end !== start && (
        <>
          {' to '}
          {end ? <span className="num text-ink">{end}</span> : 'present'}
        </>
      )}
    </span>
  );
}

/** The live site a job produced, shown here and in the résumé. */
export function WorkLink({ item }) {
  return (
    <a
      href={item.link.href}
      target="_blank"
      rel="noreferrer"
      onClick={() => posthog.capture('project_link_clicked', { project_title: item.role, link_type: 'live', project_type: 'client' })}
      className="link text-sm font-medium inline-flex items-center min-h-[44px]"
    >
      {item.link.label}<span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

export default function Experience() {
  return (
    <section id="experience" aria-labelledby="experience-heading" className={`${PAGE} pt-16 md:pt-20`}>
      <div className="pb-4 border-b-2 border-ink">
        <h2 id="experience-heading" className="label text-ink">Experience and education</h2>
      </div>
      {/* Subgrid lines the paragraphs up when one heading wraps and its neighbour does not. */}
      <ol className="grid lg:grid-cols-3 lg:grid-rows-[auto_auto_1fr]">
        {timeline.map((item, i) => (
          <li key={item.id} className={`relative py-8 lg:row-span-3 lg:grid lg:grid-rows-subgrid lg:gap-y-0 ${i > 0 ? 'lg:pl-8 border-t lg:border-t-0 border-rule' : ''} ${i < timeline.length - 1 ? 'lg:pr-8' : ''}`}>
            {i > 0 && <Rule axis="y" className="hidden lg:block absolute left-0 top-8 bottom-8 w-px" />}
            <p className="text-sm"><YearSpan start={item.start} end={item.end} /></p>
            <h3 className="mt-3 text-2xl md:text-[1.75rem] font-semibold tracking-[-0.02em] text-ink balance">{item.role}</h3>
            <div className="mt-3 max-w-xl">
              <p className="leading-relaxed text-ink-2 pretty">{item.detail}</p>
              {item.link && <p className="mt-2"><WorkLink item={item} /></p>}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
