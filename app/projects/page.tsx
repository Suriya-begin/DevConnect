import { getProjects, getProjectMetrics } from "@/actions/project.actions";
import Link from "next/link";
import { Search, Filter, Rocket, Users, Box, Trophy, ArrowRight, Zap, Star, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  searchParams: Promise<{ search?: string }>;
}

export default async function ProjectsPage({ searchParams }: Props) {
  const { search } = await searchParams;
  const [
    { projects, total },
    metrics
  ] = await Promise.all([
    getProjects({ search, visibility: 'public' }),
    getProjectMetrics()
  ]);

  return (
    <div className="mx-auto max-w-7xl p-6 lg:p-10 space-y-10 animate-in">
      <header className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-2">

          <h1 className="text-3xl lg:text-4xl font-extrabold tracking-tight">
            Discover Projects
          </h1>
          <p className="text-muted-foreground text-sm max-w-2xl leading-relaxed">
            Find teams to join, see what’s trending, and build with people who match your stack. {total} projects live.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link className="dc-btn-ghost bg-muted/50" href="/">
            Dashboard
          </Link>
          <Link className="dc-btn-accent px-6" href="/projects/create">
            <Plus className="mr-2 h-4 w-4" />
            New Project
          </Link>
        </div>
      </header>

      {/* Filter Bar */}
      <section className="flex flex-col md:flex-row gap-4 items-center justify-between border-y border-border py-6">
        <div className="flex flex-wrap gap-2">
          {["All", "Recruiting", "Active", "Open Source"].map((tag, i) => (
            <button key={tag} className={cn(
              "dc-badge px-4 py-1.5 transition-all hover:border-primary/20",
              i === 0 ? "bg-dc-accent text-white border-dc-accent" : "bg-card text-muted-foreground border-border"
            )}>
              {tag}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-4 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Filter className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <select className="h-10 w-full rounded-xl border border-border bg-card pl-10 pr-4 text-xs font-bold appearance-none outline-none focus:ring-1 focus:ring-primary/10">
              <option>Sort: Trending</option>
              <option>Sort: Newest</option>
              <option>Sort: Best Match</option>
            </select>
          </div>
        </div>
      </section>

      {/* Projects Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {projects.length === 0 ? (
          <div className="col-span-full flex flex-col items-center justify-center py-20 border-2 border-dashed border-border rounded-3xl bg-muted/20">
            <Box className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-bold">No projects found</h3>
            <p className="text-sm text-muted-foreground mt-1">Be the first to start a new collaboration!</p>
            <Link className="dc-btn-accent mt-6" href="/projects/create">
              Create a project
            </Link>
          </div>
        ) : (
          projects.map((p, i) => (
            <Link
              key={p.id}
              href={`/projects/${p.id}`}
              className="dc-card group relative flex flex-col hover:border-dc-accent/30"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="h-12 w-12 rounded-2xl bg-muted flex items-center justify-center text-dc-accent">
                  <Box className="h-6 w-6" />
                </div>
                <span className={cn(
                  "dc-badge text-[10px] uppercase tracking-tighter",
                  p.status === 'recruiting' ? "bg-dc-accent/10 text-dc-accent border-dc-accent/20" : "bg-muted text-muted-foreground"
                )}>
                  {p.status || "Active"}
                </span>
              </div>

              <div className="space-y-2">
                <h3 className="text-lg font-bold tracking-tight group-hover:text-dc-accent transition-colors">{p.title}</h3>
                <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed h-10">
                  {p.description || "No description provided yet."}
                </p>
              </div>

              <div className="mt-6 flex flex-wrap gap-2">
                {(p.techStack ?? []).slice(0, 3).map((tech) => (
                  <span key={tech} className="text-[10px] font-bold px-2 py-1 rounded-lg border border-border bg-muted/30 text-muted-foreground">
                    {tech}
                  </span>
                ))}
                {(p.techStack?.length ?? 0) > 3 && (
                  <span className="text-[10px] font-bold px-2 py-1 text-muted-foreground">
                    +{(p.techStack?.length ?? 0) - 3}
                  </span>
                )}
              </div>

              <div className="mt-auto pt-6 flex items-center justify-between border-t border-border mt-6">
                <div className="flex items-center gap-4 text-muted-foreground">
                  <div className="flex items-center gap-1 text-[11px] font-bold">
                    <Users className="h-3 w-3" /> {p.maxMembers ?? 5} Slots
                  </div>
                </div>
                <div className="text-xs font-bold text-dc-accent flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                  View <ArrowRight className="h-3.5 w-3.5" />
                </div>
              </div>
            </Link>
          ))
        )}
      </section>
    </div>
  );
}

