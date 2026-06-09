import { getProjectById } from "@/actions/project.actions";
import { getMyJoinState } from "@/actions/join.actions";
import { notFound } from "next/navigation";
import Link from "next/link";
import JoinCta from "./join-cta";
import { ArrowLeft, Users, Code, MessageSquare, Folder, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function ProjectDetailPage({ params }: Props) {
  const { id } = await params;
  const project = await getProjectById(id);
  if (!project) notFound();
  const joinState = await getMyJoinState(id);

  return (
    <div className="mx-auto max-w-7xl p-6 lg:p-10 space-y-10 animate-in">
      <div className="flex items-center justify-between gap-4">
        <Link className="dc-btn-ghost bg-muted/50" href="/projects">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to discovery
        </Link>

        <div className="flex items-center gap-2">
          <span className={cn(
            "dc-badge gap-1.5 py-1",
            project.visibility === 'public' ? "bg-dc-accent/10 text-dc-accent border-dc-accent/20" : "bg-muted text-muted-foreground"
          )}>
            <div className={cn("h-1.5 w-1.5 rounded-full", project.visibility === 'public' ? "bg-dc-accent shadow-[0_0_8px_var(--dc-accent)]" : "bg-muted-foreground")} />
            {project.visibility}
          </span>
          <span className="dc-badge bg-primary/10 text-primary border-primary/20 py-1">
            {project.status || "Recruiting"}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 space-y-10">
          <section className="space-y-6">
            <h1 className="text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight">
              {project.title}
            </h1>
            <div className="rounded-[2rem] border border-border bg-card/50 p-8 text-muted-foreground leading-relaxed text-lg shadow-inner shadow-black/[0.02]">
              {project.description || "No description provided yet."}
            </div>
          </section>

          <section className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
              <Code className="h-4 w-4" />
              Technology Stack
            </h3>
            <div className="flex flex-wrap gap-3">
              {(project.techStack ?? []).map((t) => (
                <span key={t} className="px-4 py-2 rounded-xl bg-muted border border-border text-sm font-bold transition-all hover:border-primary/20 hover:-translate-y-0.5">
                  {t}
                </span>
              ))}
              {(project.techStack?.length ?? 0) === 0 && (
                <span className="text-sm text-muted-foreground italic">No tags defined</span>
              )}
            </div>
          </section>
        </div>

        <aside className="space-y-6">
          <div className="dc-card sticky top-24 space-y-8 bg-muted/20 border-border/50">
            <div className="flex items-center gap-2 font-bold">
              <Users className="h-5 w-5 text-dc-accent" />
              Team Intelligence
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-2xl border border-border bg-card p-4 space-y-1">
                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Capacity</p>
                <p className="text-2xl font-black text-dc-accent">{project.maxMembers ?? 5}</p>
              </div>
              <div className="rounded-2xl border border-border bg-card p-4 space-y-1">
                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Repository</p>
                <p className={cn(
                  "text-sm font-bold truncate",
                  project.repositoryUrl ? "text-dc-blue" : "text-muted-foreground"
                )}>
                  {project.repositoryUrl ? "External ✓" : "Not Linked"}
                </p>
              </div>
            </div>

            <div className="space-y-3">
              {project.repositoryUrl && (
                <a
                  href={project.repositoryUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="dc-btn-primary w-full gap-2 py-6 text-base"
                >
                  <Code className="h-5 w-5" />
                  View Codebase
                </a>
              )}
              
              <Link
                href={`/projects/${id}/chat`}
                className="dc-btn-ghost bg-dc-accent/10 text-dc-accent border-dc-accent/20 hover:bg-dc-accent hover:text-zinc-950 w-full gap-2 py-6 text-base"
              >
                <MessageSquare className="h-5 w-5" />
                Team Channel
              </Link>

              <Link
                href={`/projects/${id}/repo`}
                className="dc-btn-ghost bg-dc-blue/10 text-dc-blue border-dc-blue/20 hover:bg-dc-blue hover:text-white w-full gap-2 py-6 text-base"
              >
                <Folder className="h-5 w-5" />
                Internal Repo
              </Link>
            </div>

            <div className="h-px bg-border/50" />

            <JoinCta
              projectId={id}
              signedIn={joinState.signedIn}
              isOwner={joinState.signedIn ? joinState.isOwner : false}
              isMember={joinState.signedIn ? joinState.isMember : false}
              hasPendingRequest={joinState.signedIn ? joinState.hasPendingRequest : false}
            />
          </div>
        </aside>
      </div>
    </div>
  );
}

export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  const project = await getProjectById(id);
  return { title: `${project?.title ?? "Project"} | DevConnect` };
}
