import React from 'react';
import type { ThemeDefinition } from '../types';
import { monochromeTokens } from './tokens';
import { MonoNavbar } from './components/MonoNavbar';
import { MonoHero } from './components/MonoHero';
import { MonoAbout } from './components/MonoAbout';
import { MonoTimeline } from './components/MonoTimeline';
import { MonoSkills } from './components/MonoSkills';
import { MonoProjects } from './components/MonoProjects';
import { MonoCertifications } from './components/MonoCertifications';
import { MonoContact } from './components/MonoContact';
import { MonoFooter } from './components/MonoFooter';

/**
 * Theme: Monochrome
 *
 * The second skin the owner asked for: the same sections, the same CMS content
 * and the same intro as Neon Ember, with every colour removed. White is the only
 * highlight, grey carries secondary copy, and the surfaces are neutral charcoal
 * instead of dark red. It is a peer of the live theme, never a replacement.
 */
export const monochromeTheme: ThemeDefinition = {
  id: 'monochrome',
  name: 'Monochrome',
  description:
    'Black, white and grey only. The same oversized display hero, floating navigation pill, numbered timelines, certificate cards and projects carousel as Neon Ember, with the colour stripped out and white used as the single highlight.',
  version: '1.0.0',
  previewMetadata: {
    aestheticCategory: 'minimal',
    accentColorPreview: '#FAFAFA',
    tags: ['Dark', 'Monochrome', 'Minimal', 'Display Type', 'Carousel', 'Glass Navigation'],
    author: 'Portfolio Core Architecture',
  },
  tokens: monochromeTokens,
  layout: {
    containerMaxWidth: 'max-w-6xl',
    navPosition: 'floating',
    sectionPadding: 'py-24 sm:py-32',
    gridGap: 'gap-8',
  },
  containerClass:
    'min-h-screen bg-[linear-gradient(180deg,#111114_0%,#0B0B0D_38%,#070708_72%,#050506_100%)] text-[#FAFAFA] flex flex-col font-sans selection:bg-white/20 selection:text-white overflow-x-hidden w-full',
  renderers: {
    NavigationRenderer: (props) => <MonoNavbar {...props} />,
    HeroRenderer: (props) => <MonoHero content={props.content} settings={props.settings} />,
    AboutRenderer: (props) => <MonoAbout content={props.content} settings={props.settings} />,
    ExperienceRenderer: (props) => (
      <MonoTimeline content={props.content} experienceList={props.experienceList} />
    ),
    SkillsRenderer: (props) => <MonoSkills content={props.content} skillsList={props.skillsList} />,
    ProjectsRenderer: (props) => (
      <MonoProjects content={props.content} projectsList={props.projectsList} />
    ),
    CertificationsRenderer: (props) => (
      <MonoCertifications content={props.content} certificationsList={props.certificationsList} />
    ),
    ContactRenderer: (props) => <MonoContact content={props.content} settings={props.settings} />,
    FooterRenderer: (props) => <MonoFooter {...props} />,
    CustomSectionRenderer: ({ section }) => (
      <section id={section.slug} className="px-4 py-20 sm:px-6">
        <div className="mx-auto max-w-6xl rounded-3xl border border-white/10 bg-white/[0.03] p-8">
          <p className="text-[11px] uppercase tracking-[0.18em] text-[#FAFAFA]">{section.type}</p>
          <h3 className="mt-2 font-display text-2xl font-bold text-[#FAFAFA]">{section.title}</h3>
        </div>
      </section>
    ),
  },
};

export default monochromeTheme;
