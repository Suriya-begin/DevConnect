// actions/createUser.ts
"use server";

import { db } from "@/lib/db";
import { users } from "@/drizzle/schema";

export async function createUser(formData: FormData) {
  const email = formData.get("email") as string;
  const name = formData.get("name") as string;

  await db.insert(users).values({
    id: crypto.randomUUID(),
    email,
    name,
  });
}