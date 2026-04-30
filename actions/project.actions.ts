'use server';

import { db }                   from '@/lib/db';
import { projects }             from '@/drizzle/schema';
import { createProjectSchema }  from '@/lib/validations/project';
import { eq, desc }             from 'drizzle-orm';
import { revalidatePath }       from 'next/cache';

// ── CREATE ──────────────────────────────────────
export async function createProject(
  ownerId: string,
  formData: unknown
) {
  const parsed = createProjectSchema.safeParse(formData);
  if (!parsed.success) {
    return { success: false, error: parsed.error.flatten().fieldErrors };
  }
  try {
    const [project] = await db
      .insert(projects)
      .values({ ...parsed.data, ownerId })
      .returning();

    revalidatePath('/projects');
    return { success: true, project };
  } catch (err) {
    return { success: false, error: 'Database error. Try again.' };
  }
}

// ── GET ALL ──────────────────────────────────────
export async function getProjects(
  visibility: 'public' | 'all' = 'public'
) {
  return await db
    .select()
    .from(projects)
    .where(visibility === 'public'
      ? eq(projects.visibility, 'public')
      : undefined
    )
    .orderBy(desc(projects.createdAt));
}

// ── GET BY ID ─────────────────────────────────────
export async function getProjectById(id: string) {
  const [project] = await db
    .select()
    .from(projects)
    .where(eq(projects.id, id))
    .limit(1);
  return project ?? null;
}

// ── UPDATE STATUS ─────────────────────────────────
export async function updateProjectStatus(
  id: string,
  status: 'active' | 'archived' | 'recruiting'
) {
  await db
    .update(projects)
    .set({ status, updatedAt: new Date() })
    .where(eq(projects.id, id));
  revalidatePath('/projects');
}