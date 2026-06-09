import { db } from "@/lib/db";
import { users, projectMembers } from "@/drizzle/schema";
import Link from "next/link";
import { Trophy, Search, Users } from "lucide-react";
import { count, eq, desc } from "drizzle-orm";

export const dynamic = "force-dynamic";

export default async function LeaderboardPage() {
  // Real: users with their project count as a proxy for engagement
  const ranked = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      projectCount: count(projectMembers.projectId),
    })
    .from(users)
    .leftJoin(projectMembers, eq(projectMembers.userId, users.id))
    .groupBy(users.id, users.name, users.email)
    .orderBy(desc(count(projectMembers.projectId)))
    .limit(20);

  const totalUsers = ranked.length;

  return (
    <div className="mx-auto max-w-5xl p-6 lg:p-10 space-y-10 animate-in">
      <header className="space-y-2">
        <h1 className="text-3xl lg:text-4xl font-extrabold tracking-tight">Leaderboard</h1>
        <p className="text-muted-foreground text-sm max-w-xl">
          Rankings based on real project contributions. Updated automatically as members join and contribute.
        </p>
      </header>

      {/* Real summary stats only */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="dc-card bg-muted/20 border-transparent flex flex-col items-center justify-center p-8 space-y-2">
          <Users className="h-6 w-6 text-dc-blue mb-2" />
          <p className="text-3xl font-black">{totalUsers}</p>
          <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">
            Registered Members
          </p>
        </div>
        <div className="dc-card bg-muted/20 border-transparent flex flex-col items-center justify-center p-8 space-y-2">
          <Trophy className="h-6 w-6 text-amber-500 mb-2" />
          <p className="text-3xl font-black">
            {ranked.reduce((a, u) => a + (u.projectCount ?? 0), 0)}
          </p>
          <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">
            Total Project Memberships
          </p>
        </div>
      </div>

      {/* Rankings table */}
      <div className="dc-card bg-card overflow-hidden p-0">
        <div className="p-6 border-b border-border bg-muted/30 flex items-center justify-between">
          <h3 className="font-bold">Global Rankings</h3>
          <div className="relative w-56">
            <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search members..."
              className="h-9 w-full rounded-lg border border-border bg-background pl-9 pr-3 text-xs outline-none"
            />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-border text-[10px] uppercase font-bold text-muted-foreground tracking-widest">
                <th className="px-6 py-4">Rank</th>
                <th className="px-6 py-4">Member</th>
                <th className="px-6 py-4">Projects</th>
                <th className="px-6 py-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {ranked.map((user, i) => (
                <tr key={user.id} className="hover:bg-muted/30 transition-colors group">
                  <td className="px-6 py-4">
                    <span
                      className={`flex h-6 w-6 items-center justify-center rounded-md font-black text-[10px] ${
                        i === 0
                          ? "bg-amber-500 text-black"
                          : i === 1
                          ? "bg-zinc-400 text-black"
                          : i === 2
                          ? "bg-amber-700 text-white"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {i + 1}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-lg bg-dc-accent/10 flex items-center justify-center font-bold text-dc-accent text-xs">
                        {(user.name ?? user.email ?? "?").charAt(0).toUpperCase()}
                      </div>
                      <div>
                      <Link href={`/profile/${user.id}`} className="block">
                        <p className="text-sm font-bold group-hover:text-dc-accent transition-colors">
                          {user.name ?? "Anonymous"}
                        </p>
                        <p className="text-[10px] text-muted-foreground truncate max-w-[160px]">
                          {user.email}
                        </p>
                      </Link>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 font-bold text-sm">
                    {user.projectCount ?? 0}
                  </td>
                  <td className="px-6 py-4">
                    <span className="dc-badge bg-dc-blue/10 text-dc-blue border-dc-blue/20 text-[10px]">
                      Active
                    </span>
                  </td>
                </tr>
              ))}
              {ranked.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-6 py-20 text-center text-muted-foreground text-sm font-medium">
                    No members yet. Be the first to join.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
