"use client";

import Link from "next/link";
import { Search, Bell, MessageSquare, Plus } from "lucide-react";
import AuthControls from "./auth-controls";
import { OnlineCount } from "./online-count";
import { ThemeToggle } from "./theme-toggle";
import { useRouter } from "next/navigation";

export default function AppHeader() {
  const router = useRouter();

  return (
    <header className="sticky top-0 z-50 flex h-16 w-full items-center justify-between border-b border-border bg-background/80 px-6 backdrop-blur-xl">
      {/* Search */}
      <div className="flex flex-1 items-center gap-4">
        <form
          className="relative group w-full max-w-sm"
          onSubmit={(e) => {
            e.preventDefault();
            const q = (e.currentTarget.elements.namedItem("search") as HTMLInputElement).value.trim();
            if (q) router.push(`/projects?search=${encodeURIComponent(q)}`);
          }}
        >
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground transition-colors group-focus-within:text-foreground" />
          <input
            name="search"
            type="text"
            placeholder="Search projects or developers..."
            className="h-10 w-full rounded-xl border border-border bg-muted/50 pl-10 pr-4 text-sm outline-none transition-all focus:bg-background focus:ring-1 focus:ring-primary/20"
          />
        </form>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-3">
        {/* Real-time visitor count */}
        <OnlineCount />

        {/* Theme Toggle */}
        <ThemeToggle />

        {/* New Project */}
        <Link
          href="/projects/create"
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-muted/50 text-muted-foreground transition-all hover:bg-muted hover:text-foreground"
          title="Create Project"
        >
          <Plus className="h-5 w-5" />
        </Link>

        {/* Notifications */}
        <Link
          href="/notifications"
          className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-muted/50 text-muted-foreground transition-all hover:bg-muted hover:text-foreground"
          title="Notifications"
        >
          <Bell className="h-5 w-5" />
        </Link>

        {/* Messages */}
        <Link
          href="/messages"
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-muted/50 text-muted-foreground transition-all hover:bg-muted hover:text-foreground"
          title="Messages"
        >
          <MessageSquare className="h-5 w-5" />
        </Link>

        <div className="h-8 w-px bg-border mx-1" />
        <AuthControls />
      </div>
    </header>
  );
}
