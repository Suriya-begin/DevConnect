'use server';

import { auth } from "@clerk/nextjs/server";
import { and, desc, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

import { db } from "@/lib/db";
import { ensureDbUser } from "@/lib/ensure-db-user";
import { projectFiles, projectMembers, projects } from "@/drizzle/schema";

// Helper to check if user has access to view or upload to a project
async function checkProjectAccess(projectId: string, userId: string) {
  const [project] = await db.select().from(projects).where(eq(projects.id, projectId)).limit(1);
  if (!project) return { ok: false as const, error: "Project not found" as const };

  if (project.ownerId === userId) return { ok: true as const, project };

  if (project.visibility === 'public') {
    // Anyone can view public projects, but only members can upload
    return { ok: true as const, project, readonly: true };
  }

  // Check if they are a member
  const member = await db.select().from(projectMembers).where(
    and(eq(projectMembers.projectId, projectId), eq(projectMembers.userId, userId))
  ).limit(1);

  if (member.length) return { ok: true as const, project };

  return { ok: false as const, error: "Access denied" as const };
}

export async function listProjectFiles(projectId: string, path: string = '/') {
  const { userId } = await auth();
  if (!userId) return { success: false as const, error: "You must be signed in." as const };

  const access = await checkProjectAccess(projectId, userId);
  if (!access.ok) return { success: false as const, error: access.error };

  const files = await db.select()
    .from(projectFiles)
    .where(and(
      eq(projectFiles.projectId, projectId),
      eq(projectFiles.path, path)
    ))
    .orderBy(desc(projectFiles.updatedAt));

  return { success: true as const, files };
}

export async function getProjectFile(fileId: string) {
  const { userId } = await auth();
  if (!userId) return { success: false as const, error: "You must be signed in." as const };

  const [file] = await db.select().from(projectFiles).where(eq(projectFiles.id, fileId)).limit(1);
  if (!file) return { success: false as const, error: "File not found." as const };

  const access = await checkProjectAccess(file.projectId, userId);
  if (!access.ok) return { success: false as const, error: access.error };

  return { success: true as const, file };
}

export async function uploadProjectFile(projectId: string, name: string, content: string, path: string = '/') {
  const { userId } = await auth();
  if (!userId) return { success: false as const, error: "You must be signed in." as const };
  await ensureDbUser();

  const access = await checkProjectAccess(projectId, userId);
  if (!access.ok || access.readonly) return { success: false as const, error: "You do not have permission to upload files." as const };

  const trimmedName = name.trim();
  if (!trimmedName) return { success: false as const, error: "File name is required." as const };

  // Check if file exists in the same path
  const existing = await db.select()
    .from(projectFiles)
    .where(and(
      eq(projectFiles.projectId, projectId),
      eq(projectFiles.name, trimmedName),
      eq(projectFiles.path, path)
    )).limit(1);

  let result;
  if (existing.length) {
    // Update
    const [updated] = await db.update(projectFiles).set({
      content,
      size: content.length,
      updatedAt: new Date()
    }).where(eq(projectFiles.id, existing[0].id)).returning();
    result = updated;
  } else {
    // Insert
    const [inserted] = await db.insert(projectFiles).values({
      projectId,
      uploaderId: userId,
      name: trimmedName,
      path,
      content,
      size: content.length,
    }).returning();
    result = inserted;
  }

  revalidatePath(`/projects/${projectId}/repo`);
  return { success: true as const, file: result };
}

export async function deleteProjectFile(fileId: string) {
  const { userId } = await auth();
  if (!userId) return { success: false as const, error: "You must be signed in." as const };

  const [file] = await db.select().from(projectFiles).where(eq(projectFiles.id, fileId)).limit(1);
  if (!file) return { success: false as const, error: "File not found." as const };

  const access = await checkProjectAccess(file.projectId, userId);
  if (!access.ok || access.readonly) return { success: false as const, error: "You do not have permission to delete files." as const };

  await db.delete(projectFiles).where(eq(projectFiles.id, fileId));

  revalidatePath(`/projects/${file.projectId}/repo`);
  return { success: true as const };
}
