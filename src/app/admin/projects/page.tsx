import React from 'react';
import { redirect } from 'next/navigation';
import { AuthServerService } from '@/services/auth.server';
import { AdminService } from '@/services/admin.service';
import { createClient } from '@/lib/supabase/server';
import { AdminLayout } from '@/components/admin';
import { ProjectsManager } from '@/components/admin/projects/ProjectsManager';
import type { Project, ProjectsContent, Section, Skill } from '@/lib/supabase/types';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function AdminProjectsPage() {
  // 1. Server-Side Defense-in-Depth Authorization Check
  const isAuthorized = await AuthServerService.isAdmin();
  if (!isAuthorized) {
    redirect('/admin/login?error=unauthorized');
  }

  // 2. Load Session Info for Admin Layout
  let adminEmail = 'mohamed@example.com';
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user?.email) {
      adminEmail = user.email;
    }
  } catch {
    // Fallback email
  }

  // 3. Load Projects and Skills for Technology Selection
  const [projects, skills, sections] = await Promise.all([
    AdminService.getAllProjects().catch(() => [] as Project[]),
    AdminService.getAllSkills().catch(() => [] as Skill[]),
    AdminService.getAllSections().catch(() => [] as Section[]),
  ]);

  // Folder colours live on the Projects section, keyed by project id.
  const projectsSection = (sections || []).find(
    (section) => section.type === 'projects' || section.slug === 'projects'
  );
  const folderColors =
    ((projectsSection?.content as ProjectsContent | undefined)?.folderColors as
      | Record<string, string>
      | undefined) || {};

  return (
    <AdminLayout adminEmail={adminEmail} title="Projects CMS">
      <ProjectsManager
        initialProjects={projects}
        availableSkills={skills}
        initialFolderColors={folderColors}
      />
    </AdminLayout>
  );
}
