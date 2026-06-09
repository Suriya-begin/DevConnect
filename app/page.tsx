import Link from "next/link";
import { Rocket, Users, Box, Trophy, ArrowRight, Zap, TrendingUp, Star } from "lucide-react";
import { getProjectMetrics, getProjects } from "@/actions/project.actions";
import { auth } from "@clerk/nextjs/server";
import { JoinButton } from "@/components/app/join-button";
import { db } from "@/lib/db";
import { messages, joinRequests } from "@/drizzle/schema";
import { sql } from "drizzle-orm";

export default async function HomePage() {
  const { userId } = await auth();
  const [
    metrics,
    { projects: featuredProjects, total: totalProjects },
    [{ msgCount }],
    [{ reqCount }]
  ] = await Promise.all([
    getProjectMetrics(),
    getProjects({ limit: 4, visibility: "public" }),
    db.select({ msgCount: sql<number>`count(*)`.mapWith(Number) }).from(messages),
    db.select({ reqCount: sql<number>`count(*)`.mapWith(Number) }).from(joinRequests),
  ]);

  const stats = [
    {
      label: "Registered Developers",
      value: metrics.totalDevelopers,
      icon: Users,
      color: "text-dc-blue",
      bg: "bg-dc-blue/10",
      trend: "Verified Accounts",
    },
    {
      label: "Open Initiatives",
      value: totalProjects,
      icon: Rocket,
      color: "text-dc-accent",
      bg: "bg-dc-accent/10",
      trend: "Recruiting Now",
    },
    {
      label: "Join Requests",
      value: reqCount,
      icon: Box,
      color: "text-dc-violet",
      bg: "bg-dc-violet/10",
      trend: "Pending Review",
    },
    {
      label: "Messages Sent",
      value: msgCount,
      icon: Trophy,
      color: "text-amber-500",
      bg: "bg-amber-500/10",
      trend: "Network Activity",
    },
  ];

  return (
    <div className="mx-auto max-w-7xl p-6 lg:p-10 space-y-10">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-[2.5rem] bg-zinc-950 p-8 lg:p-12 text-white shadow-2xl">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_0%_0%,rgba(99,102,241,0.15),transparent_50%),radial-gradient(circle_at_100%_100%,rgba(59,130,246,0.1),transparent_50%)]" />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-10">
          <div className="max-w-2xl space-y-6">
            <h1 className="text-4xl lg:text-6xl font-extrabold tracking-tight leading-[1.1]">
              Engineered for<br />
              <span className="text-dc-accent">Excellence.</span>
            </h1>
            <p className="text-zinc-400 text-lg max-w-lg leading-relaxed">
              The unified platform for developer collaboration, real-time project discovery, and high-impact team formation.
            </p>
            <div className="flex flex-wrap gap-4 pt-4">
              <Link href="/projects" className="dc-btn-accent px-8 py-3 text-base">
                <Rocket className="mr-2 h-5 w-5" />
                Launch Discovery
              </Link>
              {!userId && <JoinButton />}
            </div>
          </div>

          <div className="lg:w-80">
            {userId ? (
              <div className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl space-y-6">
                <div className="flex items-center justify-between">
                  <span className="text-zinc-400 text-sm">Account Status</span>
                  <span className="text-dc-accent font-bold flex items-center gap-1.5 text-sm">
                    <div className="h-1.5 w-1.5 rounded-full bg-dc-accent animate-pulse" />
                    Operational
                  </span>
                </div>
                <div className="h-px bg-white/10" />
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <p className="text-[10px] uppercase font-bold text-zinc-500">Your Projects</p>
                    <p className="text-2xl font-extrabold mt-1">{metrics.yourProjects}</p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase font-bold text-zinc-500">Open Roles</p>
                    <p className="text-2xl font-extrabold mt-1 text-dc-accent">{metrics.openRoles}</p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="rounded-3xl border border-white/10 bg-white/5 p-8 backdrop-blur-xl text-center space-y-4">
                <div className="h-12 w-12 bg-dc-accent/20 rounded-2xl flex items-center justify-center mx-auto">
                  <Star className="text-dc-accent h-6 w-6" />
                </div>
                <p className="text-sm font-bold text-zinc-300">
                  Sign in to track your projects, reputation, and join requests.
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Real-time Stats — all values sourced from DB */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <div key={i} className="dc-card group relative overflow-hidden">
            <div className={`absolute top-0 left-0 h-0.5 w-full ${stat.bg}`} />
            <div className={`mb-4 flex h-10 w-10 items-center justify-center rounded-xl ${stat.bg}`}>
              <stat.icon className={`h-5 w-5 ${stat.color}`} />
            </div>
            <p className="text-3xl font-extrabold tracking-tight">{stat.value}</p>
            <p className="text-sm font-medium text-muted-foreground mt-1">{stat.label}</p>
            <div className="mt-4 flex items-center gap-1.5 text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
              <TrendingUp className="h-3 w-3" />
              {stat.trend}
            </div>
          </div>
        ))}
      </section>

      {/* Featured Projects + Network Feed */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-dc-accent" />
              Global Initiatives
            </h2>
            <Link href="/projects" className="text-sm font-bold text-dc-accent hover:underline flex items-center gap-1">
              Browse All <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {featuredProjects.map((p) => (
              <Link
                key={p.id}
                href={`/projects/${p.id}`}
                className="dc-card group cursor-pointer border-transparent bg-muted/30 hover:bg-muted/50 hover:border-primary/10"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="h-10 w-10 rounded-xl bg-dc-accent/10 flex items-center justify-center text-dc-accent">
                    <Box className="h-5 w-5" />
                  </div>
                  <span className="dc-badge bg-muted text-muted-foreground border-border uppercase tracking-tighter text-[10px]">
                    {p.status}
                  </span>
                </div>
                <h3 className="text-base font-bold group-hover:text-dc-accent transition-colors">{p.title}</h3>
                <p className="text-sm text-muted-foreground mt-1.5 line-clamp-2">{p.description}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {p.techStack?.slice(0, 3).map((t) => (
                    <span key={t} className="text-[10px] font-bold text-muted-foreground border border-border px-2 py-0.5 rounded-md">
                      {t}
                    </span>
                  ))}
                </div>
              </Link>
            ))}
            {featuredProjects.length === 0 && (
              <div className="col-span-2 py-16 text-center border-2 border-dashed border-border rounded-3xl">
                <p className="text-sm text-muted-foreground font-medium">
                  No public initiatives yet.{" "}
                  <Link href="/projects/create" className="text-dc-accent font-bold hover:underline">
                    Launch the first one.
                  </Link>
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Network Feed — driven by real projects */}
        <div className="space-y-6">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Zap className="h-5 w-5 text-dc-accent" />
            Network Feed
          </h2>
          <div className="space-y-3">
            {featuredProjects.slice(0, 4).map((p, i) => (
              <Link
                key={p.id}
                href={`/projects/${p.id}`}
                className="flex gap-3 p-4 rounded-2xl border border-border bg-card/50 transition-colors hover:bg-muted/50"
              >
                <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-dc-accent/30 to-dc-blue/30 flex-shrink-0 flex items-center justify-center text-dc-accent font-bold text-xs">
                  {p.title.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold truncate">{p.title}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {p.status === "recruiting" ? "Actively recruiting contributors" : "In active development"}
                  </p>
                </div>
              </Link>
            ))}
            {featuredProjects.length === 0 && (
              <div className="py-16 text-center text-muted-foreground text-xs font-bold uppercase tracking-widest border-2 border-dashed border-border rounded-3xl">
                No network activity yet.
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}