// actions/createUser.ts
"use server";

import { db } from "@/lib/db";
import { users } from "@/drizzle/schema";
import { auth, currentUser } from "@clerk/nextjs/server";

export async function createUser(formData: FormData) {
  const { userId } = await auth();
  if (!userId) {
    throw new Error("You must be signed in.");
  }

  const user = await currentUser();
  const email =
    user?.emailAddresses?.find((e) => e.id === user.primaryEmailAddressId)
      ?.emailAddress ?? user?.emailAddresses?.[0]?.emailAddress;
  if (!email) {
    throw new Error("No email found on Clerk user.");
  }

  const name =
    (formData.get("name") as string | null) ??
    user?.fullName ??
    user?.firstName ??
    "";

  await db.insert(users).values({
    id: userId,
    email,
    name: name || null,
  }).onConflictDoUpdate({
    target: users.id,
    set: { email, name: name || null },
  });
}