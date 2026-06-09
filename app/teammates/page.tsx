import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { Users, Search, Filter, Mail, Shield, MessageSquare, ArrowRight } from "lucide-react";
import { db } from "@/lib/db";
import { users } from "@/drizzle/schema";
import { ne, desc } from "drizzle-orm";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function TeammatesPage() {
  const { userId } = await auth();
  if (!userId) redirect("/");

  // Fetch all other users
  const collaborators = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
    })
    .from(users)
    .where(ne(users.id, userId))
    .orderBy(desc(users.createdAt))
    .limit(50);

  return (
    <div className="mx-auto max-w-7xl p-6 lg:p-10 space-y-10 animate-in">
      <header className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-1">
          <h1 className="text-3xl lg:text-4xl font-extrabold tracking-tight">Find Teammates</h1>
          <p className="text-muted-foreground text-sm max-w-xl">
            Discover talented engineers and potential collaborators across the network.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative w-72">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input 
              type="text" 
              placeholder="Search by name, tech, or role..." 
              className="h-11 w-full rounded-xl border border-border bg-muted/50 pl-10 pr-4 text-sm outline-none focus:ring-1 focus:ring-dc-accent/30 transition-all"
            />
          </div>
          <button className="dc-btn-ghost bg-muted/50 h-11 w-11 flex items-center justify-center p-0">
            <Filter className="h-4 w-4" />
          </button>
        </div>
      </header>

      {collaborators.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 border-2 border-dashed border-border rounded-[2.5rem] bg-muted/10 text-center space-y-4">
          <Users className="h-16 w-16 text-muted-foreground/10" />
          <div className="space-y-1">
            <h3 className="text-xl font-bold">The network is growing</h3>
            <p className="text-sm text-muted-foreground max-w-xs">
              As more developers join DevConnect, they will appear here for potential collaboration.
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {collaborators.map((user) => (
            <div key={user.id} className="dc-card group relative overflow-hidden p-0 flex flex-col">
              <div className="h-2 bg-gradient-to-r from-dc-accent to-dc-blue" />
              <div className="p-6 space-y-6 flex-1">
                <div className="flex items-start justify-between">
                  <div className="h-14 w-14 rounded-2xl bg-muted flex items-center justify-center text-xl font-black text-foreground">
                    {(user.name || user.email || "?").charAt(0).toUpperCase()}
                  </div>
                  <span className="dc-badge bg-emerald-500/10 text-emerald-500 border-emerald-500/20 text-[10px] font-bold">
                    AVAILABLE
                  </span>
                </div>

                <div className="space-y-1">
                  <h3 className="text-lg font-extrabold tracking-tight group-hover:text-dc-accent transition-colors">
                    {user.name || "Anonymous Engineer"}
                  </h3>
                  <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                    <Mail className="h-3 w-3" />
                    {user.email}
                  </p>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  <span className="dc-badge bg-muted text-[9px] font-bold py-0.5">FULLSTACK</span>
                  <span className="dc-badge bg-muted text-[9px] font-bold py-0.5">OPEN SOURCE</span>
                </div>
              </div>

              <div className="px-6 py-4 border-t border-border bg-muted/20 flex items-center justify-between">
                <button className="flex items-center gap-1.5 text-[11px] font-bold text-muted-foreground hover:text-dc-accent transition-colors">
                  <MessageSquare className="h-3.5 w-3.5" />
                  MESSAGE
                </button>
                <Link 
                  href={`/profile/${user.id}`}
                  className="flex items-center gap-1 text-[11px] font-bold text-dc-accent hover:underline"
                >
                  VIEW PROFILE <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
