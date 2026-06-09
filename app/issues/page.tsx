import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { Target, Search, Plus, Filter, MessageSquare, Clock, AlertCircle } from "lucide-react";
import { db } from "@/lib/db";
import { tasks, projects } from "@/drizzle/schema";
import { eq, desc, and } from "drizzle-orm";
import { cn } from "@/lib/utils";

export default async function IssuesPage() {
  const { userId } = await auth();
  if (!userId) redirect("/");

  // Fetch real issues (tasks)
  const issues = await db
    .select({
      id: tasks.id,
      title: tasks.title,
      status: tasks.status,
      priority: tasks.priority,
      projectTitle: projects.title,
      createdAt: tasks.createdAt,
    })
    .from(tasks)
    .innerJoin(projects, eq(tasks.projectId, projects.id))
    .where(eq(tasks.creatorId, userId))
    .orderBy(desc(tasks.createdAt));

  return (
    <div className="mx-auto max-w-7xl p-6 lg:p-10 space-y-8 animate-in">
      <header className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-1">
          <h1 className="text-3xl font-extrabold tracking-tight">Issues</h1>
          <p className="text-muted-foreground text-sm">
            Track bugs, feature requests, and technical debt across your projects.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button className="dc-btn-ghost bg-muted/50 px-4">
            <Filter className="mr-2 h-4 w-4" />
            Filters
          </button>
          <button className="dc-btn-accent px-6">
            <Plus className="mr-2 h-4 w-4" />
            New Issue
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-4">
        {issues.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 border-2 border-dashed border-border rounded-[2.5rem] bg-muted/10 text-center space-y-4">
            <Target className="h-12 w-12 text-muted-foreground/20" />
            <div className="space-y-1">
              <h3 className="text-lg font-bold">No active issues</h3>
              <p className="text-sm text-muted-foreground max-w-xs">
                Your projects are currently issue-free. Great work!
              </p>
            </div>
          </div>
        ) : (
          issues.map((issue) => (
            <div key={issue.id} className="dc-card hover:border-dc-accent/30 transition-all p-6 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className={cn(
                  "p-2.5 rounded-xl",
                  issue.priority === "high" ? "bg-red-500/10 text-red-500" : "bg-dc-accent/10 text-dc-accent"
                )}>
                  <AlertCircle className="h-5 w-5" />
                </div>
                <div className="space-y-1">
                  <h4 className="font-bold text-lg leading-tight">{issue.title}</h4>
                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    <span className="font-medium text-dc-accent">{issue.projectTitle}</span>
                    <span className="w-1 h-1 rounded-full bg-border" />
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {new Date(issue.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-6">
                <div className="flex items-center gap-4">
                  <span className={cn(
                    "dc-badge uppercase tracking-widest text-[9px] font-black",
                    issue.status === "todo" ? "bg-zinc-500/10 text-zinc-500 border-zinc-500/20" : 
                    issue.status === "in-progress" ? "bg-dc-accent/10 text-dc-accent border-dc-accent/20" :
                    "bg-emerald-500/10 text-emerald-500 border-emerald-500/20"
                  )}>
                    {issue.status}
                  </span>
                  <span className={cn(
                    "dc-badge uppercase tracking-widest text-[9px] font-black",
                    issue.priority === "high" ? "bg-red-500/10 text-red-500 border-red-500/20" : "bg-muted text-muted-foreground border-border"
                  )}>
                    {issue.priority}
                  </span>
                </div>
                <button className="text-sm font-bold text-muted-foreground hover:text-foreground transition-colors">
                  <MessageSquare className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
