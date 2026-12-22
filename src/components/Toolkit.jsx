import React from 'react';
import { PAGE } from '@/components/Nav';
import { builds, featured } from '@/data/skim';
import { toolkit } from '@/data/toolkit';
import posthog from '@/lib/posthog';

const REPO = 'https://github.com/zakiaminn/zakiamin';
const titles = new Map([...featured, ...builds].map((p) => [p.slug, p.title]));

function UsedIn({ tool, slug }) {
  const track = () => posthog.capture('toolkit_link_clicked', { tool, project_title: titles.get(slug) ?? 'This site' });
  if (slug === 'site') {
    return (
      <a href={REPO} target="_blank" rel="noreferrer" onClick={track} className="sig whitespace-nowrap">
        this site<span className="sr-only"> (source on GitHub, opens in a new tab)</span>
      </a>
    );
  }
  return <a href={`#${slug}`} onClick={track} className="sig whitespace-nowrap">{titles.get(slug)}</a>;
}

/** The toolkit as a paper's index: each tool, and the projects on this page that use it. */
export default function Toolkit() {
  return (
    <section id="toolkit" aria-labelledby="toolkit-heading" className={`${PAGE} pt-16 md:pt-20 pb-20 md:pb-28`}>
      <div className="flex items-baseline justify-between gap-4 pb-4 border-b-2 border-ink">
        <h2 id="toolkit-heading" className="label text-ink">Toolkit</h2>
        <p className="text-sm text-ink-3">Where I used each one</p>
      </div>
      <dl className="pt-3 md:columns-2 gap-10 md:[column-rule:1px_solid_var(--rule)]">
        {toolkit.map(({ tool, usedIn }) => (
          <div key={tool} className="break-inside-avoid flex items-baseline justify-between gap-6 py-2 md:py-2.5 border-b border-rule">
            <dt className="shrink-0 text-[17px] font-semibold text-ink">{tool}</dt>
            <dd className="text-sm leading-6 text-ink-3 text-right balance">
              {usedIn.map((slug, i) => (
                <React.Fragment key={slug}>
                  {i > 0 && ', '}
                  <UsedIn tool={tool} slug={slug} />
                </React.Fragment>
              ))}
            </dd>
          </div>
        ))}
      </dl>
      <p className="pt-8 text-sm text-ink-3">
        The full list is on the{' '}
        <a href="#resume" onClick={() => posthog.capture('resume_link_clicked', { source: 'toolkit' })} className="link">résumé</a>.
      </p>
    </section>
  );
}
