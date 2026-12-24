// What the home page shows of each project: a tagline, one sentence and three
// highlights. Every sentence is lifted from projects.js; the full text stays
// in the case-study dialogs.
import { featuredProjects, projects } from './projects';

const [trx, zoneDocket, batin] = featuredProjects;
const pick = (list, indexes) => indexes.map((i) => list[i]).filter(Boolean);

export const featured = [
  {
    ...trx,
    slug: 'trx',
    statusLine: `Live at ${trx.liveLabel}`,
    summary:
      'A simulated market where GitHub repos trade like stocks. Every hour, one versioned formula prices each repo by its size and how fast it’s gaining stars. A demo account lets you trade without an email address.',
    top: pick(trx.highlights, [0, 1, 2]),
  },
  {
    ...zoneDocket,
    slug: 'zonedocket',
    statusLine: `Live at ${zoneDocket.liveLabel}`,
    summary:
      'Type a Toronto address and see which building variances were approved or refused nearby since 2017. A free Monday email covers what’s coming up for planning approval in five GTA towns.',
    top: pick(zoneDocket.highlights, [0, 1, 2]),
  },
  {
    ...batin,
    slug: 'batin',
    statusLine: `${batin.phase} · ${batin.status}`,
    summary:
      'An options order-flow engine built around one question: does big money trading against the crowd say where a stock goes next? Twelve analyses found no usable edge, and I said so.',
    top: pick(batin.highlights, [0, 1, 2]),
  },
];

export const builds = projects.map((p) => ({ ...p, slug: p.title.toLowerCase() }));

// What a recruiter checks first, as plain facts.
export const facts = {
  school: 'Computer Science, Sheridan College',
  city: 'Toronto',
};
