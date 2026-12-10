import React from 'react';
import type { ThemeDefinition } from '../types';
import { auroraBlueTokens } from './tokens';
import { AuroraNavbar } from './components/AuroraNavbar';
import { AuroraHero } from './components/AuroraHero';
import { AuroraAbout } from './components/AuroraAbout';
import { AuroraTimeline } from './components/AuroraTimeline';
import { AuroraSkills } from './components/AuroraSkills';
import { AuroraProjects } from './components/AuroraProjects';
import { AuroraCertifications } from './components/AuroraCertifications';
import { AuroraContact } from './components/AuroraContact';
import { AuroraFooter } from './components/AuroraFooter';

/**
 * Theme: Aurora Blue
 *
 * A dark blue portfolio with an oversized display type hero, a floating glass
 * navigation pill, twin timelines and a light projects carousel. Every string and
 * image comes from the CMS through the standard renderer props.
 */
export const auroraBlueTheme: ThemeDefinition = {
  id: 'aurora-blue',
  name: 'Neon Ember',
  description:
    'Near-black portfolio with dark red surfaces and one restrained neon accent: oversized display typography with a cut-out portrait, a floating glass navigation pill, twin education and experience timelines, certificate image cards and a light projects carousel.',
  version: '1.0.0',
  previewMetadata: {
    aestheticCategory: 'technical',
    accentColorPreview: '#B01227',
    tags: ['Dark', 'Red', 'Neon', 'Display Type', 'Carousel', 'Glass Navigation'],
    author: 'Portfolio Core Architecture',
  },
  containerClass:
    'ember-root min-h-screen flex flex-col font-sans selection:bg-[#FF2E4D]/30 selection:text-[#FFD9DE] overflow-x-hidden w-full',
  tokens: auroraBlueTokens,
  layout: {
    containerMaxWidth: 'max-w-6xl',
    navPosition: 'floating',
    sectionPadding: 'py-24 sm:py-32',
    gridGap: 'gap-8',
  },
  renderers: {
    NavigationRenderer: (props) => <AuroraNavbar {...props} />,
    HeroRenderer: (props) => <AuroraHero content={props.content} settings={props.settings} />,
    AboutRenderer: (props) => <AuroraAbout content={props.content} settings={props.settings} />,
    ExperienceRenderer: (props) => (
      <AuroraTimeline content={props.content} experienceList={props.experienceList} />
    ),
    SkillsRenderer: (props) => <AuroraSkills content={props.content} skillsList={props.skillsList} />,
    ProjectsRenderer: (props) => (
      <AuroraProjects content={props.content} projectsList={props.projectsList} />
    ),
    CertificationsRenderer: (props) => (
      <AuroraCertifications content={props.content} certificationsList={props.certificationsList} />
    ),
    ContactRenderer: (props) => <AuroraContact content={props.content} settings={props.settings} />,
    FooterRenderer: (props) => <AuroraFooter {...props} />,
    CustomSectionRenderer: ({ section }) => (
      <section id={section.slug} className="px-4 py-20 sm:px-6">
        <div className="mx-auto max-w-6xl rounded-3xl border border-[var(--a-line)] bg-[var(--a-card)] p-8">
          <p className="text-[11px] uppercase tracking-[0.18em] text-[var(--a-accent-2)]">{section.type}</p>
          <h3 className="mt-2 font-display text-2xl font-bold text-[var(--a-ink)]">{section.title}</h3>
        </div>
      </section>
    ),
  },
};

export default auroraBlueTheme;
