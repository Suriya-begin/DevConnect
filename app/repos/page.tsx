import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { Layers, Search, Plus, GitBranch, Shield, Globe, Lock } from "lucide-react";
import { db } from "@/lib/db";
import { projects } from "@/drizzle/schema";
import { eq, desc, and } from "drizzle-orm";
import { cn } from "@/lib/utils";

export default async function ReposPage() {
  const { userId } = await auth();
  if (!userId) redirect("/");

  // Fetch real project repositories
  const repos = await db
    .select({
      id: projects.id,
      title: projects.title,
      description: projects.description,
      visibility: projects.visibility,
      techStack: projects.techStack,
      updatedAt: projects.updatedAt,
    })
    .from(projects)
    .where(eq(projects.ownerId, userId))
    .orderBy(desc(projects.updatedAt));

  return (
    <div className="mx-auto max-w-7xl p-6 lg:p-10 space-y-8 animate-in">
      <header className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-1">
          <h1 className="text-3xl font-extrabold tracking-tight">Repositories</h1>
          <p className="text-muted-foreground text-sm">
            Access and manage codebases for all your engineering initiatives.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input 
              type="text" 
              placeholder="Search repositories..." 
              className="h-10 w-64 rounded-xl border border-border bg-muted/50 pl-10 pr-4 text-sm outline-none focus:ring-1 focus:ring-dc-accent/30 transition-all"
            />
          </div>
          <button className="dc-btn-accent px-6">
            <Plus className="mr-2 h-4 w-4" />
            Create Repository
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-4">
        {repos.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 border-2 border-dashed border-border rounded-[2.5rem] bg-muted/10 text-center space-y-4">
            <Layers className="h-12 w-12 text-muted-foreground/20" />
            <div className="space-y-1">
              <h3 className="text-lg font-bold">No repositories yet</h3>
              <p className="text-sm text-muted-foreground max-w-xs">
                You haven&apos;t created any projects with repositories yet. Start by creating a new project.
              </p>
            </div>
          </div>
        ) : (
          repos.map((repo) => (
            <div key={repo.id} className="dc-card hover:border-dc-accent/30 transition-all p-6 space-y-4">
              <div className="flex items-start justify-between">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-3">
                    <h3 className="text-xl font-bold tracking-tight group-hover:text-dc-accent transition-colors">
                      {repo.title}
                    </h3>
                    <span className="dc-badge bg-muted text-[10px] uppercase font-bold flex items-center gap-1">
                      {repo.visibility === "public" ? <Globe className="h-3 w-3" /> : <Lock className="h-3 w-3" />}
                      {repo.visibility}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground line-clamp-1 max-w-2xl">
                    {repo.description || "No description provided for this repository."}
                  </p>
                </div>
                <button className="text-sm font-bold text-dc-accent hover:underline">View Code</button>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-border">
                <div className="flex items-center gap-6">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-muted-foreground">
                    <div className="h-2 w-2 rounded-full bg-dc-accent" />
                    {repo.techStack?.[0] || "Universal"}
                  </div>
                  <div className="flex items-center gap-1.5 text-xs font-bold text-muted-foreground">
                    <GitBranch className="h-3.5 w-3.5" />
                    main
                  </div>
                </div>
                <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-widest">
                  Updated {new Date(repo.updatedAt).toLocaleDateString()}
                </p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
