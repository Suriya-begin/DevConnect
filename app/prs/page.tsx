import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { GitPullRequest, Search, Plus, Filter, Clock } from "lucide-react";
import { db } from "@/lib/db";
import { pullRequests, projects } from "@/drizzle/schema";
import { eq, desc } from "drizzle-orm";
import { cn } from "@/lib/utils";

export default async function PRsPage() {
  const { userId } = await auth();
  if (!userId) redirect("/");

  // Fetch real PRs from projects the user owns or belongs to
  const prs = await db
    .select({
      id: pullRequests.id,
      title: pullRequests.title,
      status: pullRequests.status,
      branch: pullRequests.branch,
      createdAt: pullRequests.createdAt,
      projectTitle: projects.title,
    })
    .from(pullRequests)
    .innerJoin(projects, eq(pullRequests.projectId, projects.id))
    .where(eq(pullRequests.creatorId, userId))
    .orderBy(desc(pullRequests.createdAt));

  return (
    <div className="mx-auto max-w-7xl p-6 lg:p-10 space-y-8 animate-in">
      <header className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Pull Requests</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Manage your code contributions and review cycles across all projects.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button className="dc-btn-ghost bg-muted/50">
            <Filter className="mr-2 h-4 w-4" />
            Filter
          </button>
          <button className="dc-btn-accent px-6">
            <Plus className="mr-2 h-4 w-4" />
            New Pull Request
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-4">
        {prs.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 border-2 border-dashed border-border rounded-[2.5rem] bg-muted/10 text-center space-y-4">
            <GitPullRequest className="h-12 w-12 text-muted-foreground/20" />
            <div className="space-y-1">
              <h3 className="text-lg font-bold">No pull requests found</h3>
              <p className="text-sm text-muted-foreground max-w-xs">
                You haven&apos;t created any pull requests yet. When you do, they will appear here.
              </p>
            </div>
          </div>
        ) : (
          prs.map((pr) => (
            <div key={pr.id} className="dc-card hover:border-dc-accent/30 transition-all flex items-center justify-between p-6">
              <div className="flex items-center gap-4">
                <div className={cn(
                  "p-2.5 rounded-xl",
                  pr.status === "open" ? "bg-emerald-500/10 text-emerald-500" : "bg-dc-accent/10 text-dc-accent"
                )}>
                  <GitPullRequest className="h-5 w-5" />
                </div>
                <div className="space-y-1">
                  <h4 className="font-bold text-lg">{pr.title}</h4>
                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    <span className="font-medium text-dc-accent">{pr.projectTitle}</span>
                    <span className="w-1 h-1 rounded-full bg-border" />
                    <span>{pr.branch}</span>
                    <span className="w-1 h-1 rounded-full bg-border" />
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {new Date(pr.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <span className={cn(
                  "dc-badge uppercase tracking-widest text-[10px]",
                  pr.status === "open" ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20" : "bg-dc-accent/10 text-dc-accent border-dc-accent/20"
                )}>
                  {pr.status}
                </span>
                <button className="text-sm font-bold text-muted-foreground hover:text-foreground">View Details</button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
