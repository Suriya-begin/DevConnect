import { auth, currentUser } from "@clerk/nextjs/server";

import { db } from "@/lib/db";
import { users } from "@/drizzle/schema";

export async function ensureDbUser() {
  const { userId } = await auth();
  if (!userId) return null;

  const user = await currentUser();
  if (!user) return null;

  const email =
    user.emailAddresses?.find((e) => e.id === user.primaryEmailAddressId)
      ?.emailAddress ?? user.emailAddresses?.[0]?.emailAddress;
  if (!email) return null;

  const name = user.fullName ?? user.firstName ?? "";

  await db
    .insert(users)
    .values({
      id: userId,
      email,
      name: name || null,
    })
    .onConflictDoUpdate({
      target: users.id,
      set: { email, name: name || null },
    });

  return { userId, email, name };
}

