import React, { useEffect, useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Tabs, SegmentedTabsList, TabsContent } from '@/components/ui/tabs';
import { Highlights, TechLine } from '@/components/ProjectBits';
import { usePrefersReducedMotion } from '@/lib/motion';
import { useHashDialog } from '@/lib/useHashDialog';
import posthog from '@/lib/posthog';

const TABS = [
  { value: 'overview', label: 'Overview' },
  { value: 'log', label: 'Build log' },
  { value: 'stack', label: 'Stack' },
];

function ExternalLinks({ project }) {
  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
      {project.writeup && (
        <a
          href={project.writeup}
          onClick={() => posthog.capture('case_study_link_clicked', { project_title: project.title, link_type: 'writeup' })}
          className="sig text-ink font-medium inline-flex items-center min-h-[44px]"
        >
          Read the full write-up
        </a>
      )}
      {project.live && (
        <a
          href={project.live}
          target="_blank"
          rel="noreferrer"
          onClick={() => posthog.capture('case_study_link_clicked', { project_title: project.title, link_type: 'live' })}
          className="sig text-ink font-medium inline-flex items-center min-h-[44px]"
        >
          Visit the live site
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      )}
      {project.github && (
        <a
          href={project.github}
          target="_blank"
          rel="noreferrer"
          onClick={() => posthog.capture('case_study_link_clicked', { project_title: project.title, link_type: 'github' })}
          className="sig text-ink font-medium inline-flex items-center min-h-[44px]"
        >
          Read the source
          <span className="sr-only"> for {project.title} (opens in a new tab)</span>
        </a>
      )}
      {project.npm && (
        <a
          href={project.npm}
          target="_blank"
          rel="noreferrer"
          onClick={() => posthog.capture('case_study_link_clicked', { project_title: project.title, link_type: 'npm' })}
          className="sig text-ink font-medium inline-flex items-center min-h-[44px]"
        >
          View on npm
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      )}
      {project.comingSoon && !project.live && !project.github && (
        <span className="text-ink-3 inline-flex items-center min-h-[44px]">
          Source and live demo open at launch.
        </span>
      )}
      {!project.comingSoon && !project.live && !project.github && !project.npm && (
        <span className="text-ink-3 inline-flex items-center min-h-[44px]">
          Private repo.
        </span>
      )}
    </div>
  );
}

function Media({ project }) {
  const reduced = usePrefersReducedMotion();
  const [mw, mh] = project.demoSize ?? [16, 9];

  if (project.demoVideo) {
    // Short loops stand in for the old GIFs: silent, looping, no chrome.
    // Under reduced motion they wait for a press like any other video.
    const loop = project.demoLoop && !reduced;
    const video = (
      <video
        src={project.demoVideo}
        poster={project.poster}
        width={mw}
        height={mh}
        playsInline
        muted={project.demoLoop}
        loop={project.demoLoop}
        autoPlay={loop}
        controls={!loop}
        preload={loop ? 'auto' : 'none'}
        aria-label={`Screen recording: ${project.title} demo`}
        className="block w-full h-auto border border-rule bg-surface-2"
      />
    );
    if (!project.demoCaption) return video;
    return (
      <figure>
        {video}
        <figcaption className="mt-3 text-sm text-ink-3">
          {project.demoNote && <p className="mb-1.5 text-base text-ink pretty">{project.demoNote}</p>}
          {project.demoCaption}
        </figcaption>
      </figure>
    );
  }

  if (project.posterAlt) {
    return (
      <img
        src={project.poster}
        alt={project.posterAlt}
        width={mw}
        height={mh}
        decoding="async"
        className="block w-full h-auto border border-rule bg-surface-2"
      />
    );
  }

  if (project.demoComingSoon) {
    return (
      <div className="border border-rule bg-surface w-full aspect-video flex flex-col items-center justify-center gap-2 px-6 text-center">
        <span className="label">Demo at launch</span>
        <span className="text-sm text-ink-2 max-w-xs">
          A live walkthrough lands with the public deployment.
        </span>
      </div>
    );
  }

  return null;
}

/** Extra screenshots: phones side by side, or wide ones (`stacked`) one above the other. */
function Gallery({ gallery }) {
  return (
    <figure>
      <div className={`grid gap-4 ${gallery.stacked ? '' : 'grid-cols-2 max-w-[34rem]'}`}>
        {gallery.images.map((img) => (
          <img
            key={img.src}
            src={img.src}
            alt={img.alt}
            width={img.size[0]}
            height={img.size[1]}
            loading="lazy"
            decoding="async"
            className="block w-full h-auto border border-rule bg-surface-2"
          />
        ))}
      </div>
      {gallery.caption && <figcaption className="mt-3 text-sm text-ink-3">{gallery.caption}</figcaption>}
    </figure>
  );
}

/** A real excerpt of a tool's output, kept as text rather than a picture of it. */
function Report({ report }) {
  return (
    <figure>
      <pre className="num overflow-x-auto border border-rule bg-surface px-5 py-4 text-[0.8125rem] leading-relaxed font-normal tracking-normal text-ink-2">
        <code>{report.text}</code>
      </pre>
      {report.caption && <figcaption className="mt-3 text-sm text-ink-3">{report.caption}</figcaption>}
    </figure>
  );
}

/** How the stack connects, stage by stage, as hairline rows like the list below it. */
function Pipeline({ project }) {
  return (
    <div>
      <p className="label">How it fits together</p>
      <ol className="mt-4 border-t border-rule" aria-label={`${project.title} pipeline, in order`}>
        {project.pipeline.map((s) => (
          <li key={s.stage} className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-x-4 border-b border-rule py-3">
            <span className="label pt-1">{s.stage}</span>
            <span>
              <span className="block text-ink">{s.nodes.join(', ')}</span>
              {s.note && <span className="block mt-0.5 text-sm text-ink-3">{s.note}</span>}
            </span>
          </li>
        ))}
      </ol>
      {project.pipelineNote && <p className="mt-3 text-sm text-ink-3">{project.pipelineNote}</p>}
    </div>
  );
}

export default function CaseStudy({ project, trigger }) {
  const [tab, setTab] = useState('overview');
  const [open, setOpen] = useHashDialog(`#${project.slug}-case-study`);
  const hasLongform = Array.isArray(project.longform) && project.longform.length > 0;
  const [lede, ...rest] = hasLongform ? project.longform : [];

  useEffect(() => {
    if (open) posthog.capture('case_study_opened', { project_title: project.title, has_longform: hasLongform });
  }, [open, project.title, hasLongform]);

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (next) setTab('overview');
        setOpen(next);
      }}
    >
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent label={hasLongform ? 'Case study' : 'Project'}>
        <DialogHeader>
          <DialogTitle>{project.title}</DialogTitle>
          <DialogDescription>{project.tagline}</DialogDescription>
        </DialogHeader>

        <div className="px-6 pb-10 md:px-10">
          {hasLongform ? (
            <Tabs
              value={tab}
              onValueChange={(next) => {
                setTab(next);
                posthog.capture('case_study_tab_changed', { project_title: project.title, tab_name: next });
              }}
            >
              <SegmentedTabsList items={TABS} value={tab} aria-label={`${project.title} case study sections`} />

              <TabsContent value="overview" className="space-y-8">
                <p className="text-ink-2 leading-relaxed">{project.description}</p>
                {project.highlights && <Highlights items={project.highlights} columns={2} />}
                <Media project={project} />
                {project.gallery && <Gallery gallery={project.gallery} />}
                {project.report && <Report report={project.report} />}
                <ExternalLinks project={project} />
              </TabsContent>

              <TabsContent value="log">
                <p className="text-ink-2 leading-relaxed">{lede}</p>
                {project.pullQuote && (
                  <blockquote className="my-9 border-l border-rule-2 pl-5 text-xl md:text-2xl font-medium leading-snug tracking-[-0.01em] text-ink max-w-[34ch] pretty">
                    {project.pullQuote}
                  </blockquote>
                )}
                <div className="space-y-5">
                  {rest.map((para, idx) => (
                    <p key={idx} className="text-ink-2 leading-relaxed">{para}</p>
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="stack" className="space-y-8">
                {project.pipeline && <Pipeline project={project} />}
                <p className="label">Everything this build runs on</p>
                <ul className="border-t border-rule" aria-label={`${project.title} tech stack`}>
                  {project.tech.map((t) => (
                    <li key={t} className="border-b border-rule py-3 text-ink">{t}</li>
                  ))}
                </ul>
                <ExternalLinks project={project} />
              </TabsContent>
            </Tabs>
          ) : (
            <div className="space-y-8">
              <Media project={project} />
              <p className="text-ink-2 leading-relaxed">{project.description}</p>
              {project.highlights && <Highlights items={project.highlights} columns={2} />}
              {project.gallery && <Gallery gallery={project.gallery} />}
              <TechLine tech={project.tech} title={project.title} />
              <ExternalLinks project={project} />
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
