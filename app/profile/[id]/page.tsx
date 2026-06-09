import { db } from "@/lib/db";
import { users, projectMembers, projects } from "@/drizzle/schema";
import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { Mail, GitBranch, Box, Shield, ArrowLeft } from "lucide-react";
import Link from "next/link";

export default async function PublicProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  
  const [user] = await db.select().from(users).where(eq(users.id, id)).limit(1);
  if (!user) notFound();

  const userProjects = await db
    .select({ id: projects.id, title: projects.title, status: projects.status })
    .from(projects)
    .innerJoin(projectMembers, eq(projects.id, projectMembers.projectId))
    .where(eq(projectMembers.userId, id))
    .limit(5);

  const name = user.name || "Developer";
  const initial = name.charAt(0).toUpperCase();

  return (
    <div className="mx-auto max-w-5xl p-6 lg:p-10 space-y-10 animate-in">
      <header className="flex flex-col lg:flex-row items-center gap-8 bg-card p-8 rounded-[2.5rem] border border-border">
        <div className="h-28 w-28 rounded-3xl bg-dc-blue/10 flex items-center justify-center text-4xl font-black text-dc-blue shrink-0">
          {initial}
        </div>
        <div className="flex-1 text-center lg:text-left space-y-2">
          <div className="flex items-center justify-center lg:justify-start gap-3">
             <Link href="/teammates" className="text-muted-foreground hover:text-foreground">
               <ArrowLeft className="h-5 w-5" />
             </Link>
             <h1 className="text-4xl font-extrabold tracking-tight">{name}</h1>
          </div>
          <div className="flex flex-wrap justify-center lg:justify-start gap-4 text-muted-foreground text-sm">
            <span className="flex items-center gap-1.5">
              <Mail className="h-4 w-4" />
              {user.email}
            </span>
            <span className="flex items-center gap-1.5 text-dc-accent font-medium">
              <Shield className="h-4 w-4" />
              Verified Engineer
            </span>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <div className="dc-card space-y-4">
            <h3 className="font-bold flex items-center gap-2 text-lg">
              <GitBranch className="h-5 w-5 text-dc-accent" />
              Contributions
            </h3>
            {userProjects.length === 0 ? (
              <p className="text-sm text-muted-foreground py-4">No public project history yet.</p>
            ) : (
              <div className="space-y-3">
                {userProjects.map((p) => (
                  <Link
                    key={p.id}
                    href={`/projects/${p.id}`}
                    className="flex items-center justify-between p-4 rounded-xl border border-border hover:bg-muted/50 transition-colors"
                  >
                    <span className="text-sm font-bold">{p.title}</span>
                    <span className="dc-badge text-[10px] uppercase">{p.status}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
        
        <aside className="space-y-6">
          <div className="dc-card bg-dc-accent/5 border-dc-accent/20 space-y-4">
            <p className="text-sm font-bold">Network Reputation</p>
            <p className="text-xs text-muted-foreground">
              This developer has a verified identity and is actively contributing to the DevConnect ecosystem.
            </p>
            <button className="dc-btn-accent w-full py-2">
              Send Message
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
