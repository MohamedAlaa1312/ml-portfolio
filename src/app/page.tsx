import React from 'react';
import type { Metadata } from 'next';
import { CmsService } from '@/services/cms.service';
import { ThemeService, ThemedSectionRenderer } from '@/themes';
import { buildSiteMetadata } from '@/lib/site-metadata';
import { PortfolioIntro } from '@/components/experience/PortfolioIntro';
import { MonoIntro } from '@/themes/monochrome/components/MonoIntro';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function generateMetadata(): Promise<Metadata> {
  const settings = await CmsService.getSiteSettings().catch(() => null);
  return buildSiteMetadata(settings, { includeCanonical: true });
}

interface HomePageProps {
  searchParams?: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function HomePage(props: HomePageProps) {
  const resolvedParams = props.searchParams ? await props.searchParams : undefined;
  const requestedTheme =
    typeof resolvedParams?.theme === 'string'
      ? resolvedParams.theme
      : typeof resolvedParams?.preview_theme === 'string'
      ? resolvedParams.preview_theme
      : undefined;

  // Fetch all published CMS data in parallel with resilient error handling
  let siteSettings = null;
  let sections: Awaited<ReturnType<typeof CmsService.getPublishedSections>> = [];
  let projects: Awaited<ReturnType<typeof CmsService.getPublishedProjects>> = [];
  let skills: Awaited<ReturnType<typeof CmsService.getEnabledSkills>> = [];
  let experience: Awaited<ReturnType<typeof CmsService.getPublishedExperience>> = [];
  let certifications: Awaited<ReturnType<typeof CmsService.getPublishedCertifications>> = [];

  try {
    const results = await Promise.all([
      CmsService.getSiteSettings().catch(() => null),
      CmsService.getPublishedSections().catch(() => []),
      CmsService.getPublishedProjects().catch(() => []),
      CmsService.getEnabledSkills().catch(() => []),
      CmsService.getPublishedExperience().catch(() => []),
      CmsService.getPublishedCertifications().catch(() => []),
    ]);

    siteSettings = results[0];
    sections = results[1] || [];
    projects = results[2] || [];
    skills = results[3] || [];
    experience = results[4] || [];
    certifications = results[5] || [];
  } catch {
    // Gracefully proceed with safe default fallbacks
  }

  // Resolve Authoritative Active Theme (Phase 18, 19, 20)
  const activeTheme = await ThemeService.getActiveTheme(
    requestedTheme ? { previewThemeId: requestedTheme } : undefined
  );
  const { renderers } = activeTheme;

  const visibleSections = sections.filter((s) => s.enabled && s.status === 'published');
  const hasDynamicSections = visibleSections.length > 0;

  const themeContainerClass =
    activeTheme.containerClass ??
    "min-h-screen bg-[linear-gradient(180deg,#2A0A0D_0%,#1A0709_38%,#0C0507_72%,#080506_100%)] text-[#F6EFEF] flex flex-col font-sans selection:bg-[#FF2E4D]/30 selection:text-[#FFD9DE] overflow-x-hidden w-full";

  return (
    <div
      data-theme={activeTheme.id}
      className={themeContainerClass}
    >
      {/* Decides before paint whether the hero starts hidden for the intro. */}
      <script
        dangerouslySetInnerHTML={{
          __html:
            "try{if(!matchMedia('(prefers-reduced-motion: reduce)').matches){document.documentElement.dataset.intro='playing'}}catch(e){}",
        }}
      />
      {activeTheme.id.toLowerCase() === 'monochrome' ? <MonoIntro /> : <PortfolioIntro />}
      {/* 1. Header Navigation via Active Theme */}
      <renderers.NavigationRenderer
        name={siteSettings?.name || 'Mohamed Alaa'}
        role={siteSettings?.professional_title || 'Machine Learning Engineer'}
        resumeUrl={siteSettings?.resume_url || null}
        logoUrl={siteSettings?.logo_url || siteSettings?.logo || null}
        siteName={siteSettings?.site_name || siteSettings?.name}
        sections={visibleSections}
      />

      {/* 2. Main Content Pipeline via Active Theme */}
      <main className="flex-1">
        {hasDynamicSections ? (
          // CMS-Driven Dynamic Section Sequence rendered through Active Theme
          <div className="space-y-0">
            {visibleSections.map((section, idx) => (
              <ThemedSectionRenderer
                key={section.id}
                section={section}
                theme={activeTheme}
                index={idx}
                settings={siteSettings}
                projects={projects}
                skills={skills}
                experience={experience}
                certifications={certifications}
              />
            ))}
          </div>
        ) : (
          // Default Complete Section Pipeline (Seed Persona Data) rendered through Active Theme
          <div className="space-y-0">
            <renderers.HeroRenderer settings={siteSettings} />
            <renderers.AboutRenderer settings={siteSettings} />
            <renderers.ExperienceRenderer experienceList={experience} />
            <renderers.SkillsRenderer skillsList={skills} />
            <renderers.ProjectsRenderer projectsList={projects} />
            <renderers.CertificationsRenderer certificationsList={certifications} />
            <renderers.ContactRenderer settings={siteSettings} />
          </div>
        )}
      </main>

      {/* 3. Footer via Active Theme */}
      <renderers.FooterRenderer
        name={siteSettings?.name || 'Mohamed Alaa'}
        role={siteSettings?.professional_title || 'Machine Learning Engineer'}
        sections={visibleSections}
      />
    </div>
  );
}
