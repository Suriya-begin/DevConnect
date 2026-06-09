"use client";

import { useUser } from "@clerk/nextjs";
import Link from "next/link";

export function SidebarUserFooter() {
  const { isLoaded, isSignedIn, user } = useUser();

  if (!isLoaded || !isSignedIn) {
    return (
      <div className="flex items-center gap-3 p-2 rounded-xl border border-border animate-pulse">
        <div className="h-9 w-9 rounded-lg bg-muted" />
        <div className="flex-1 space-y-2">
          <div className="h-3 w-20 bg-muted rounded" />
          <div className="h-2 w-12 bg-muted rounded" />
        </div>
      </div>
    );
  }

  const name = user.fullName || user.username || user.primaryEmailAddress?.emailAddress.split("@")[0] || "Developer";
  const initial = name.charAt(0).toUpperCase();

  return (
    <Link href="/profile" className="flex items-center gap-3 p-2 rounded-xl border border-border hover:bg-muted cursor-pointer transition-colors group">
      <div className="h-9 w-9 rounded-lg bg-gradient-to-br from-dc-accent to-dc-blue flex items-center justify-center font-bold text-zinc-950">
        {initial}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-bold truncate group-hover:text-dc-accent transition-colors">{name}</p>
        <p className="text-[10px] text-dc-accent font-medium">Verified Engineer</p>
      </div>
      <div className="h-2 w-2 rounded-full bg-dc-accent shadow-[0_0_8px_var(--dc-accent)]" />
    </Link>
  );
}
