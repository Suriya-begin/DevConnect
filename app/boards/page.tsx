import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { ClipboardList, Plus, Search, MoreVertical, Clock, User as UserIcon } from "lucide-react";
import { db } from "@/lib/db";
import { tasks, projects } from "@/drizzle/schema";
import { eq, desc } from "drizzle-orm";
import { cn } from "@/lib/utils";

export default async function BoardsPage() {
  const { userId } = await auth();
  if (!userId) redirect("/");

  // Fetch real tasks
  const allTasks = await db
    .select({
      id: tasks.id,
      title: tasks.title,
      status: tasks.status,
      priority: tasks.priority,
      projectId: tasks.projectId,
      projectTitle: projects.title,
    })
    .from(tasks)
    .innerJoin(projects, eq(tasks.projectId, projects.id))
    .where(eq(tasks.creatorId, userId))
    .orderBy(desc(tasks.createdAt));

  const columns = [
    { id: "todo", title: "To Do", bg: "bg-zinc-500/5" },
    { id: "in-progress", title: "In Progress", bg: "bg-dc-accent/5" },
    { id: "done", title: "Completed", bg: "bg-emerald-500/5" },
  ];

  return (
    <div className="mx-auto max-w-[1600px] p-6 lg:p-10 space-y-8 animate-in h-[calc(100vh-64px)] overflow-hidden flex flex-col">
      <header className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between shrink-0">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Project Boards</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Visualise project progress and manage task lifecycles in real-time.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative hidden md:block">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input 
              type="text" 
              placeholder="Search tasks..." 
              className="h-10 w-64 rounded-xl border border-border bg-muted/50 pl-10 pr-4 text-sm outline-none focus:ring-1 focus:ring-dc-accent/30"
            />
          </div>
          <button className="dc-btn-accent px-6">
            <Plus className="mr-2 h-4 w-4" />
            Add Task
          </button>
        </div>
      </header>

      <div className="flex-1 overflow-x-auto overflow-y-hidden pb-4">
        <div className="flex gap-6 h-full min-w-[1000px]">
          {columns.map((column) => (
            <div key={column.id} className={cn("flex-1 flex flex-col rounded-[2rem] border border-border p-4 space-y-4", column.bg)}>
              <div className="flex items-center justify-between px-2 shrink-0">
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-sm tracking-tight">{column.title}</h3>
                  <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-bold text-muted-foreground">
                    {allTasks.filter(t => t.status === column.id).length}
                  </span>
                </div>
                <button className="text-muted-foreground hover:text-foreground">
                  <MoreVertical className="h-4 w-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto pr-1 space-y-4">
                {allTasks.filter(t => t.status === column.id).map((task) => (
                  <div key={task.id} className="dc-card p-4 space-y-4 hover:border-dc-accent/30 transition-all cursor-grab active:cursor-grabbing">
                    <div className="space-y-1">
                      <p className="text-[10px] font-bold text-dc-accent uppercase tracking-widest">{task.projectTitle}</p>
                      <h4 className="text-sm font-bold leading-snug">{task.title}</h4>
                    </div>
                    
                    <div className="flex items-center justify-between pt-2">
                      <div className="flex -space-x-2">
                        <div className="h-6 w-6 rounded-full border-2 border-card bg-muted flex items-center justify-center overflow-hidden">
                          <UserIcon className="h-3 w-3 text-muted-foreground" />
                        </div>
                      </div>
                      <div className="flex items-center gap-2 text-[10px] font-bold text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        Today
                      </div>
                    </div>
                  </div>
                ))}

                {allTasks.filter(t => t.status === column.id).length === 0 && (
                  <div className="py-10 text-center border-2 border-dashed border-border/50 rounded-2xl">
                    <p className="text-xs text-muted-foreground">Empty column</p>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
