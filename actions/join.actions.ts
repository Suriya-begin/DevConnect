'use server';

import { auth } from '@clerk/nextjs/server';
import { and, eq, inArray } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';

import { db } from '@/lib/db';
import { joinRequests, projectMembers, projects } from '@/drizzle/schema';
import { ensureDbUser } from '@/lib/ensure-db-user';
import { createNotification } from '@/actions/notification.actions';

type JoinRequestStatus = 'pending' | 'accepted' | 'rejected' | 'cancelled';

export async function getMyJoinState(projectId: string) {
  const { userId } = await auth();
  if (!userId) return { signedIn: false as const };

  const [project] = await db
    .select()
    .from(projects)
    .where(eq(projects.id, projectId))
    .limit(1);
  if (!project)
    return {
      signedIn: true as const,
      isOwner: false,
      isMember: false,
      hasPendingRequest: false,
    };

  const isOwner = project.ownerId === userId;

  const member = await db
    .select()
    .from(projectMembers)
    .where(and(eq(projectMembers.projectId, projectId), eq(projectMembers.userId, userId)))
    .limit(1);

  const pending = await db
    .select()
    .from(joinRequests)
    .where(
      and(
        eq(joinRequests.projectId, projectId),
        eq(joinRequests.requesterId, userId),
        eq(joinRequests.status, 'pending'),
      ),
    )
    .limit(1);

  return {
    signedIn: true as const,
    isOwner,
    isMember: member.length > 0,
    hasPendingRequest: pending.length > 0,
  };
}

export async function requestToJoin(projectId: string, message?: string) {
  const { userId } = await auth();
  if (!userId) return { success: false, error: 'You must be signed in.' };
  await ensureDbUser();

  const [project] = await db
    .select()
    .from(projects)
    .where(eq(projects.id, projectId))
    .limit(1);
  if (!project) return { success: false, error: 'Project not found.' };
  if (project.ownerId === userId) return { success: false, error: 'You already own this project.' };

  const existingMember = await db
    .select()
    .from(projectMembers)
    .where(and(eq(projectMembers.projectId, projectId), eq(projectMembers.userId, userId)))
    .limit(1);
  if (existingMember.length) return { success: false, error: 'You are already a member.' };

  const existingPending = await db
    .select()
    .from(joinRequests)
    .where(
      and(
        eq(joinRequests.projectId, projectId),
        eq(joinRequests.requesterId, userId),
        eq(joinRequests.status, 'pending'),
      ),
    )
    .limit(1);
  if (existingPending.length) return { success: true, joinRequest: existingPending[0] };

  const [created] = await db
    .insert(joinRequests)
    .values({
      projectId,
      requesterId: userId,
      message: message?.trim() || null,
      status: 'pending',
    })
    .returning();

  await createNotification(project.ownerId, {
    type: 'join_request',
    title: 'New join request',
    body: `Someone requested to join “${project.title}”.`,
    href: `/projects/${projectId}/requests`,
  });

  revalidatePath(`/projects/${projectId}`);
  return { success: true, joinRequest: created };
}

export async function cancelJoinRequest(projectId: string) {
  const { userId } = await auth();
  if (!userId) return { success: false, error: 'You must be signed in.' };

  const [updated] = await db
    .update(joinRequests)
    .set({ status: 'cancelled' satisfies JoinRequestStatus, updatedAt: new Date() })
    .where(
      and(
        eq(joinRequests.projectId, projectId),
        eq(joinRequests.requesterId, userId),
        eq(joinRequests.status, 'pending'),
      ),
    )
    .returning();

  revalidatePath(`/projects/${projectId}`);
  return { success: true, joinRequest: updated ?? null };
}

export async function listJoinRequestsForProject(projectId: string) {
  const { userId } = await auth();
  if (!userId) return { success: false as const, error: 'You must be signed in.' as const };

  const [project] = await db
    .select()
    .from(projects)
    .where(eq(projects.id, projectId))
    .limit(1);
  if (!project) return { success: false as const, error: 'Project not found.' as const };
  if (project.ownerId !== userId) return { success: false as const, error: 'Forbidden.' as const };

  const rows = await db
    .select()
    .from(joinRequests)
    .where(and(eq(joinRequests.projectId, projectId), eq(joinRequests.status, 'pending')));

  return { success: true as const, joinRequests: rows };
}

export async function respondToJoinRequest(
  joinRequestId: string,
  decision: 'accepted' | 'rejected',
) {
  const { userId } = await auth();
  if (!userId) return { success: false as const, error: 'You must be signed in.' as const };
  await ensureDbUser();

  const [jr] = await db
    .select()
    .from(joinRequests)
    .where(eq(joinRequests.id, joinRequestId))
    .limit(1);
  if (!jr) return { success: false as const, error: 'Join request not found.' as const };

  const [project] = await db
    .select()
    .from(projects)
    .where(eq(projects.id, jr.projectId))
    .limit(1);
  if (!project) return { success: false as const, error: 'Project not found.' as const };
  if (project.ownerId !== userId) return { success: false as const, error: 'Forbidden.' as const };

  if (jr.status !== 'pending') return { success: true as const };

  await db.transaction(async (tx) => {
    await tx
      .update(joinRequests)
      .set({ status: decision satisfies JoinRequestStatus, updatedAt: new Date() })
      .where(eq(joinRequests.id, joinRequestId));

    if (decision === 'accepted') {
      await tx.insert(projectMembers).values({
        projectId: jr.projectId,
        userId: jr.requesterId,
        role: 'member',
      });
    }
  });

  await createNotification(jr.requesterId, {
    type: 'join_request_result',
    title: decision === 'accepted' ? 'Join request accepted' : 'Join request rejected',
    body: `Your request to join “${project.title}” was ${decision}.`,
    href: `/projects/${jr.projectId}`,
  });

  revalidatePath(`/projects/${jr.projectId}`);
  revalidatePath(`/projects/${jr.projectId}/requests`);
  return { success: true as const };
}

