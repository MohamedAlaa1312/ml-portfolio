import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { AuthServerService } from '@/services/auth.server';
import { AdminService } from '@/services/admin.service';
import type { ProjectsContent, Section } from '@/lib/supabase/types';

export const dynamic = 'force-dynamic';

const HEX = /^#[0-9a-f]{6}$/i;

/**
 * POST /api/admin/projects/folder-colors
 *
 * Saves the folder colour a project uses on the Monochrome projects shelf.
 *
 * The colour lives in the Projects section's content, keyed by project id, so
 * no project row is touched and nothing has to be added to the database. An
 * empty colour removes the entry, which puts that project back on the theme's
 * own cycling palette, exactly as every project looks today.
 */
export async function POST(request: Request) {
  const isAuthorized = await AuthServerService.isAdmin();
  if (!isAuthorized) {
    return NextResponse.json(
      { error: 'Unauthorized. Administrator privileges required.' },
      { status: 403 }
    );
  }

  try {
    const body = await request.json().catch(() => ({}));
    const projectId = typeof body.projectId === 'string' ? body.projectId.trim() : '';
    const rawColor = typeof body.color === 'string' ? body.color.trim() : '';

    if (!projectId) {
      return NextResponse.json({ error: 'A project id is required.' }, { status: 400 });
    }
    if (rawColor && !HEX.test(rawColor)) {
      return NextResponse.json(
        { error: 'Colour must be a hex value such as #20948A.' },
        { status: 400 }
      );
    }

    const sections = await AdminService.getAllSections();
    const projectsSection = (sections || []).find(
      (section: Section) => section.type === 'projects' || section.slug === 'projects'
    );

    if (!projectsSection) {
      return NextResponse.json({ error: 'Projects section not found.' }, { status: 404 });
    }

    const content: ProjectsContent = { ...(projectsSection.content as ProjectsContent) };
    const folderColors: Record<string, string> = { ...(content.folderColors || {}) };

    if (rawColor) {
      folderColors[projectId] = rawColor.toUpperCase();
    } else {
      delete folderColors[projectId];
    }

    const nextContent: ProjectsContent = { ...content, folderColors };

    const updated = await AdminService.updateSection(projectsSection.id, { content: nextContent });
    if (!updated) {
      return NextResponse.json({ error: 'Could not save the folder colour.' }, { status: 500 });
    }

    try {
      revalidatePath('/', 'layout');
      revalidatePath('/admin/projects');
    } catch {
      // non-blocking
    }

    return NextResponse.json({ success: true, folderColors });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    console.error('[POST /api/admin/projects/folder-colors]', message);
    return NextResponse.json({ error: 'Could not save the folder colour.' }, { status: 500 });
  }
}
