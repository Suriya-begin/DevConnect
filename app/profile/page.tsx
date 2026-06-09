import { auth, currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Mail, Shield, GitBranch, Box, Users } from "lucide-react";
import { db } from "@/lib/db";
import { projectMembers, projects, messages } from "@/drizzle/schema";
import { eq, count, sql } from "drizzle-orm";

export default async function ProfilePage() {
  const { userId } = await auth();
  const user = await currentUser();

  if (!userId || !user) redirect("/");

  // Real data from DB — parallelized for performance
  const [[projectCount], userProjects] = await Promise.all([
    db.select({ count: count() }).from(projectMembers).where(eq(projectMembers.userId, userId)),
    db.select({ id: projects.id, title: projects.title, status: projects.status, techStack: projects.techStack })
      .from(projects)
      .innerJoin(projectMembers, eq(projects.id, projectMembers.projectId))
      .where(eq(projectMembers.userId, userId))
      .limit(6)
  ]);

  // Collect all unique tech tags from user's real projects
  const allTags = Array.from(
    new Set(userProjects.flatMap((p) => p.techStack ?? []))
  );

  const displayName =
    [user.firstName, user.lastName].filter(Boolean).join(" ") ||
    user.emailAddresses[0]?.emailAddress.split("@")[0] ||
    "Developer";

  const initial = displayName.charAt(0).toUpperCase();

  return (
    <div className="mx-auto max-w-5xl p-6 lg:p-10 space-y-10 animate-in">
      {/* Profile Header — no fake badges */}
      <header className="flex flex-col lg:flex-row items-center gap-8 bg-card p-8 rounded-[2.5rem] border border-border">
        <div className="h-28 w-28 rounded-3xl bg-gradient-to-br from-dc-accent to-dc-blue flex items-center justify-center text-4xl font-black text-white shrink-0">
          {initial}
        </div>
        <div className="flex-1 text-center lg:text-left space-y-2">
          <h1 className="text-4xl font-extrabold tracking-tight">{displayName}</h1>
          <div className="flex flex-wrap justify-center lg:justify-start gap-4 text-muted-foreground text-sm">
            <span className="flex items-center gap-1.5">
              <Mail className="h-4 w-4" />
              {user.emailAddresses[0]?.emailAddress}
            </span>
            <span className="flex items-center gap-1.5 text-dc-accent font-medium">
              <Shield className="h-4 w-4" />
              Verified Account
            </span>
          </div>
        </div>
        <Link
          href="/profile/edit"
          className="dc-btn-accent px-6 py-2.5 shrink-0"
        >
          Edit Profile
        </Link>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left column */}
        <div className="lg:col-span-2 space-y-8">
          {/* Real stats */}
          <div className="grid grid-cols-2 gap-6">
            <div className="dc-card bg-muted/20 border-transparent space-y-2">
              <Box className="h-5 w-5 text-dc-accent" />
              <p className="text-3xl font-black">{projectCount.count}</p>
              <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">
                Projects Joined
              </p>
            </div>
            <div className="dc-card bg-muted/20 border-transparent space-y-2">
              <Users className="h-5 w-5 text-dc-blue" />
              <p className="text-3xl font-black">{userProjects.length}</p>
              <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">
                Active Initiatives
              </p>
            </div>
          </div>

          {/* Project list — real data only */}
          <div className="dc-card space-y-4">
            <h3 className="font-bold flex items-center gap-2">
              <GitBranch className="h-5 w-5 text-dc-accent" />
              Your Projects
            </h3>
            {userProjects.length === 0 ? (
              <div className="py-8 text-center border-2 border-dashed border-border rounded-2xl">
                <p className="text-sm text-muted-foreground">
                  You have not joined any projects yet.{" "}
                  <a href="/projects" className="text-dc-accent font-bold hover:underline">
                    Discover projects →
                  </a>
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {userProjects.map((p) => (
                  <a
                    key={p.id}
                    href={`/projects/${p.id}`}
                    className="flex items-center justify-between p-4 rounded-xl border border-border hover:bg-muted/50 transition-colors group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-lg bg-dc-accent/10 flex items-center justify-center text-dc-accent text-xs font-bold">
                        {p.title.charAt(0)}
                      </div>
                      <div>
                        <p className="text-sm font-bold group-hover:text-dc-accent transition-colors">
                          {p.title}
                        </p>
                        <p className="text-[10px] text-muted-foreground">
                          {p.techStack?.slice(0, 3).join(" · ") || "No stack listed"}
                        </p>
                      </div>
                    </div>
                    <span className="text-[10px] font-bold uppercase text-muted-foreground border border-border px-2 py-0.5 rounded-md">
                      {p.status}
                    </span>
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right column */}
        <aside className="space-y-6">
          {/* Tech stack — derived from real projects only */}
          <div className="dc-card space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
              Tech Stack
            </h3>
            {allTags.length === 0 ? (
              <p className="text-xs text-muted-foreground">
                No technologies listed yet. Add a tech stack to your projects.
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {allTags.map((tag) => (
                  <span
                    key={tag}
                    className="dc-badge bg-muted text-[11px] font-bold border-border"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="dc-card bg-dc-accent/5 border-dc-accent/20 space-y-3">
            <p className="text-sm font-bold">Account Visibility</p>
            <p className="text-xs text-muted-foreground">
              Your profile is visible to all members of your projects. Public
              discovery is controlled per-project.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
