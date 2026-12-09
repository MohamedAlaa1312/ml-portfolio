import React from 'react';
import type { Metadata } from 'next';
import { CmsService } from '@/services/cms.service';
import { ThemeService, ThemedSectionRenderer } from '@/themes';
import { buildSiteMetadata } from '@/lib/site-metadata';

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

  let themeContainerClass = "min-h-screen bg-[#080B11] text-slate-100 flex flex-col font-sans selection:bg-amber-500/30 selection:text-amber-200 overflow-x-hidden w-full";
  if (activeTheme.id === 'modern-editorial') {
    themeContainerClass = "min-h-screen bg-[#0C0D0E] text-[#EDEDEC] flex flex-col font-sans selection:bg-[#C25E34]/30 selection:text-[#EDEDEC] overflow-x-hidden w-full";
  } else if (activeTheme.id === 'precision-dark') {
    themeContainerClass = "min-h-screen bg-[#08090B] text-[#F1F5F9] flex flex-col font-sans selection:bg-amber-500/25 selection:text-amber-200 overflow-x-hidden w-full";
  } else if (activeTheme.id === 'structured-monochrome') {
    themeContainerClass = "min-h-screen bg-[#050505] text-[#FFFFFF] flex flex-col font-sans selection:bg-white selection:text-black overflow-x-hidden w-full";
  } else if (activeTheme.id === 'aurora-blue') {
    themeContainerClass = "min-h-screen bg-[#050510] text-[#F0F0FF] flex flex-col font-sans selection:bg-[#2C67ED]/40 selection:text-white overflow-x-hidden w-full";
  }

  return (
    <div
      data-theme={activeTheme.id}
      className={themeContainerClass}
    >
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
