'use server';

import { db } from '@/lib/db';
import { conversations, messages, projectMembers, projects, users } from '@/drizzle/schema';
import { and, asc, desc, eq, inArray } from 'drizzle-orm';
import { auth } from '@clerk/nextjs/server';
import { revalidatePath } from 'next/cache';

/** All conversations the signed-in user can access (via project membership). */
export async function getUserConversations() {
  const { userId } = await auth();
  if (!userId) return [];

  const memberships = await db
    .select({ projectId: projectMembers.projectId })
    .from(projectMembers)
    .where(eq(projectMembers.userId, userId));

  if (memberships.length === 0) return [];

  const projectIds = memberships.map((m) => m.projectId);

  const rows = await db
    .select({
      id: conversations.id,
      projectId: conversations.projectId,
      projectTitle: projects.title,
      createdAt: conversations.createdAt,
    })
    .from(conversations)
    .innerJoin(projects, eq(conversations.projectId, projects.id))
    .where(inArray(conversations.projectId, projectIds))
    .orderBy(desc(conversations.createdAt));

  return rows;
}

/** Get or create the single conversation for a project. */
export async function getProjectConversation(projectId: string) {
  const { userId } = await auth();
  if (!userId) throw new Error('Unauthorized');

  const member = await db
    .select()
    .from(projectMembers)
    .where(and(eq(projectMembers.projectId, projectId), eq(projectMembers.userId, userId)))
    .limit(1);

  if (member.length === 0) throw new Error('Forbidden');

  let [conv] = await db
    .select()
    .from(conversations)
    .where(eq(conversations.projectId, projectId))
    .limit(1);

  if (!conv) {
    [conv] = await db.insert(conversations).values({ projectId }).returning();
  }

  return conv;
}

/** Messages for a conversation, oldest first, with sender name. */
export async function getConversationMessages(conversationId: string) {
  const { userId } = await auth();
  if (!userId) return [];

  return db
    .select({
      id: messages.id,
      body: messages.body,
      senderId: messages.senderId,
      senderName: users.name,
      createdAt: messages.createdAt,
    })
    .from(messages)
    .leftJoin(users, eq(messages.senderId, users.id))
    .where(eq(messages.conversationId, conversationId))
    .orderBy(asc(messages.createdAt))
    .limit(100);
}

/** List messages for a project chat (used by Project Chat UI). */
export async function listMessages(projectId: string, limit = 50) {
  const { userId } = await auth();
  if (!userId) return { success: false, error: 'Unauthorized' };

  try {
    const conv = await getProjectConversation(projectId);
    const msgs = await db
      .select({
        id: messages.id,
        body: messages.body,
        senderId: messages.senderId,
        createdAt: messages.createdAt,
      })
      .from(messages)
      .where(eq(messages.conversationId, conv.id))
      .orderBy(asc(messages.createdAt))
      .limit(limit);

    return { success: true, messages: msgs };
  } catch (err: any) {
    return { success: false, error: err.message || 'Failed to list messages' };
  }
}

/** Send a message to a conversation (by ID). */
export async function sendMessage(conversationId: string, body: string) {
  const { userId } = await auth();
  if (!userId) return { success: false, error: 'Unauthorized' };

  try {
    const [msg] = await db
      .insert(messages)
      .values({
        conversationId,
        senderId: userId,
        body: body.trim(),
      })
      .returning();

    revalidatePath('/messages');
    return { success: true, message: msg };
  } catch (err: any) {
    return { success: false, error: err.message || 'Failed to send message' };
  }
}

/** Send a message to a project chat (used by Project Chat UI). */
export async function sendMessageToProject(projectId: string, body: string) {
  const { userId } = await auth();
  if (!userId) return { success: false, error: 'Unauthorized' };

  try {
    const conv = await getProjectConversation(projectId);
    return sendMessage(conv.id, body);
  } catch (err: any) {
    return { success: false, error: err.message || 'Failed to send message' };
  }
}

