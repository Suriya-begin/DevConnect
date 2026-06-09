'use server';

import { db }                   from '@/lib/db';
import { projectMembers, projects, users }             from '@/drizzle/schema';
import { createProjectSchema }  from '@/lib/validations/project';
import { and, desc, eq, ilike, or, sql }             from 'drizzle-orm';
import { revalidatePath }       from 'next/cache';
import { auth }                from '@clerk/nextjs/server';
import { ensureDbUser } from '@/lib/ensure-db-user';

// ── CREATE ──────────────────────────────────────
export async function createProject(formData: unknown) {
  const { userId } = await auth();
  if (!userId) {
    return { success: false, error: 'You must be signed in.' };
  }

  await ensureDbUser();

  const parsed = createProjectSchema.safeParse(formData);
  if (!parsed.success) {
    return { success: false, error: parsed.error.flatten().fieldErrors };
  }
  try {
    const [project] = await db.transaction(async (tx) => {
      const [created] = await tx
        .insert(projects)
        .values({ ...parsed.data, ownerId: userId })
        .returning();

      await tx.insert(projectMembers).values({
        projectId: created.id,
        userId,
        role: 'owner',
      });

      return [created];
    });

    revalidatePath('/projects');
    return { success: true, project };
  } catch (err) {
    return { success: false, error: 'Database error. Try again.' };
  }
}

// ── GET ALL ──────────────────────────────────────
export type GetProjectsParams =
  | ('public' | 'all')
  | {
      visibility?: 'public' | 'all';
      limit?: number;
      offset?: number;
      search?: string;
    };

export async function getProjects(params: GetProjectsParams = 'public') {
  const normalized: {
    visibility: 'public' | 'all';
    limit: number;
    offset: number;
    search?: string;
  } =
    typeof params === 'string'
      ? { visibility: params, limit: 30, offset: 0 }
      : { visibility: 'public', limit: 30, offset: 0, ...params };

  const visibilityWhere =
    normalized.visibility === 'public'
      ? eq(projects.visibility, 'public')
      : undefined;

  const search = normalized.search?.trim();
  const searchWhere = search
    ? or(
        ilike(projects.title, `%${search}%`),
        ilike(projects.description, `%${search}%`),
      )
    : undefined;

  const where = and(visibilityWhere, searchWhere);

  const list = await db
    .select()
    .from(projects)
    .where(where)
    .orderBy(desc(projects.createdAt))
    .limit(normalized.limit ?? 30)
    .offset(normalized.offset ?? 0);

  const [{ count }] = await db
    .select({ count: sql<number>`count(*)`.mapWith(Number) })
    .from(projects)
    .where(where);

  return { projects: list, total: count };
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

export async function updateProject(
  projectId: string,
  formData: unknown,
) {
  const { userId } = await auth();
  if (!userId) return { success: false, error: 'You must be signed in.' };

  const parsed = createProjectSchema.safeParse(formData);
  if (!parsed.success) {
    return { success: false, error: parsed.error.flatten().fieldErrors };
  }

  const project = await getProjectById(projectId);
  if (!project) return { success: false, error: 'Project not found.' };
  if (project.ownerId !== userId) return { success: false, error: 'Forbidden.' };

  const [updated] = await db
    .update(projects)
    .set({ ...parsed.data, updatedAt: new Date() })
    .where(eq(projects.id, projectId))
    .returning();

  revalidatePath('/projects');
  revalidatePath(`/projects/${projectId}`);

  return { success: true, project: updated };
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

// ── METRICS ───────────────────────────────────────
export async function getProjectMetrics() {
  const { userId } = await auth();

  const [totalDevsRes, openRolesRes, yourProjectsRes] = await Promise.all([
    // Total Developers
    db.select({ count: sql<number>`count(*)`.mapWith(Number) }).from(users),
    // Open Roles
    db.select({ count: sql<number>`count(*)`.mapWith(Number) }).from(projects).where(eq(projects.status, 'recruiting')),
    // Your Projects
    userId 
      ? db.select({ count: sql<number>`count(distinct ${projectMembers.projectId})`.mapWith(Number) }).from(projectMembers).where(eq(projectMembers.userId, userId))
      : Promise.resolve([{ count: 0 }])
  ]);

  return { 
    totalDevelopers: totalDevsRes[0].count, 
    openRoles: openRolesRes[0].count, 
    yourProjects: yourProjectsRes[0].count 
  };
}