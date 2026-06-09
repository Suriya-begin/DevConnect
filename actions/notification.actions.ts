'use server';

import { db } from '@/lib/db';
import { notifications } from '@/drizzle/schema';
import { desc, eq, sql, and } from 'drizzle-orm';
import { auth } from '@clerk/nextjs/server';
import { revalidatePath } from 'next/cache';

export async function getMyNotifications(limit = 50) {
  const { userId } = await auth();
  if (!userId) return { success: false, error: 'Unauthorized' };

  try {
    const list = await db
      .select()
      .from(notifications)
      .where(eq(notifications.userId, userId))
      .orderBy(desc(notifications.createdAt))
      .limit(limit);

    const [{ count: unreadCount }] = await db
      .select({ count: sql<number>`count(*)`.mapWith(Number) })
      .from(notifications)
      .where(and(eq(notifications.userId, userId), sql`${notifications.readAt} is null`));

    return { success: true, notifications: list, unreadCount };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}

export async function markNotificationRead(id: string) {
  const { userId } = await auth();
  if (!userId) return { success: false };

  await db
    .update(notifications)
    .set({ readAt: new Date() })
    .where(eq(notifications.id, id));

  revalidatePath('/notifications');
  return { success: true };
}

export async function markAllNotificationsRead() {
  const { userId } = await auth();
  if (!userId) return { success: false };

  await db
    .update(notifications)
    .set({ readAt: new Date() })
    .where(and(eq(notifications.userId, userId), sql`${notifications.readAt} is null`));

  revalidatePath('/notifications');
  return { success: true };
}

export async function createNotification(userId: string, data: { type: string; title: string; body?: string; href?: string }) {
  await db.insert(notifications).values({
    userId,
    ...data,
  });
}

