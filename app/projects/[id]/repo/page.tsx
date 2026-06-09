import Link from "next/link";
import { notFound } from "next/navigation";
import { auth } from "@clerk/nextjs/server";

import { getProjectById } from "@/actions/project.actions";
import { listProjectFiles } from "@/actions/repository.actions";
import { getMyJoinState } from "@/actions/join.actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import RepoClientUI from "./client-ui";

export const dynamic = "force-dynamic";

export default async function RepositoryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const project = await getProjectById(id);
  if (!project) notFound();

  const { userId } = await auth();
  const joinState = await getMyJoinState(id);
  const isMemberOrOwner = joinState.signedIn && (joinState.isOwner || joinState.isMember);
  
  // Public projects can be viewed by anyone, private ones require membership
  const canView = project.visibility === "public" || isMemberOrOwner;
  if (!canView) {
    return (
      <main className="dc-container py-10 max-w-5xl mx-auto">
        <div className="rounded-3xl border border-black/5 bg-white/40 p-10 text-center shadow-lg backdrop-blur-xl">
          <div className="text-xl font-bold text-slate-900">Access Denied</div>
          <p className="mt-2 text-slate-600">This repository is private. You must be a member to view its files.</p>
          <Button asChild className="mt-6" variant="secondary">
            <Link href={`/projects/${id}`}>Back to Project</Link>
          </Button>
        </div>
      </main>
    );
  }

  const res = await listProjectFiles(id);
  
  return (
    <main className="dc-container py-10 max-w-5xl mx-auto">
      {/* Header */}
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white/60 p-5 rounded-3xl border border-black/5 shadow-sm backdrop-blur-md">
        <div className="flex items-center gap-4">
          <Button asChild variant="secondary" className="shrink-0 transition-transform hover:-translate-x-1">
            <Link href={`/projects/${id}`}>← Back</Link>
          </Button>
          <div>
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5 text-slate-500" fill="currentColor" viewBox="0 0 24 24">
                <path fillRule="evenodd" d="M3 3a2 2 0 012-2h9.982a2 2 0 011.414.586l4.018 4.018A2 2 0 0121 7.018V21a2 2 0 01-2 2H5a2 2 0 01-2-2V3zm2-.5a.5.5 0 00-.5.5v18a.5.5 0 00.5.5h14a.5.5 0 00.5-.5V7.5h-4a2 2 0 01-2-2v-4H5z" clipRule="evenodd" />
              </svg>
              <h1 className="text-xl font-bold text-slate-900">{project.title} <span className="text-slate-400 font-normal">/</span> repo</h1>
            </div>
            <div className="mt-1 text-sm text-slate-500 flex items-center gap-2">
              <Badge variant="info" className="bg-slate-100/50 text-slate-600">{project.visibility}</Badge>
              {isMemberOrOwner ? <Badge variant="info">Write Access</Badge> : <Badge variant="default" className="bg-slate-200 text-slate-700">Read Only</Badge>}
            </div>
          </div>
        </div>
      </div>

      {/* Main UI */}
      <RepoClientUI 
        projectId={id} 
        initialFiles={res.success ? res.files : []} 
        canUpload={isMemberOrOwner} 
      />
    </main>
  );
}
