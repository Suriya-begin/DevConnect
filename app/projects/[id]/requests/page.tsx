import Link from "next/link";
import { notFound } from "next/navigation";

import { listJoinRequestsForProject, respondToJoinRequest } from "@/actions/join.actions";
import { getProjectById } from "@/actions/project.actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

async function accept(joinRequestId: string) {
  "use server";
  await respondToJoinRequest(joinRequestId, "accepted");
}

async function reject(joinRequestId: string) {
  "use server";
  await respondToJoinRequest(joinRequestId, "rejected");
}

export default async function JoinRequestsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const project = await getProjectById(id);
  if (!project) notFound();

  const res = await listJoinRequestsForProject(id);
  if (!res.success) {
    return (
      <main className="dc-container py-10">
        <Card>
          <CardHeader>
            <div className="text-xl font-bold text-slate-900">Join Requests</div>
            <div className="text-sm text-slate-600">{res.error}</div>
          </CardHeader>
          <CardContent>
            <Button asChild variant="secondary" className="mt-4">
              <Link href={`/projects/${id}`}>Back to project</Link>
            </Button>
          </CardContent>
        </Card>
      </main>
    );
  }

  return (
    <main className="dc-container py-10">
      <div className="mb-8 flex items-center justify-between gap-4 bg-white/60 p-4 rounded-2xl border border-black/5 shadow-sm backdrop-blur-md">
        <Button asChild variant="secondary" className="shrink-0 transition-transform hover:-translate-x-1">
          <Link href={`/projects/${id}`}>← Back to Project</Link>
        </Button>
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-slate-500">Project:</span>
          <Badge variant="info" className="bg-indigo-50 text-indigo-700 border-indigo-200 px-3 py-1 text-sm">{project.title}</Badge>
        </div>
      </div>

      <div className="dc-card p-6 sm:p-8">
        <div className="mb-6 border-b border-black/5 pb-6">
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
            Join Requests
          </h1>
          <p className="mt-2 text-base text-slate-600">
            Review and decide who gets to collaborate on your project. Choose wisely!
          </p>
        </div>
        <div>
          {res.joinRequests.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-3xl border-2 border-dashed border-black/10 bg-white/40 py-16 text-center transition-all hover:bg-white/60">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 text-slate-400 mb-4">
                <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              </div>
              <div className="text-xl font-bold text-slate-900">No pending requests</div>
              <p className="mt-2 max-w-sm text-sm text-slate-500">
                When developers find your project interesting, their requests to join will appear here.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {res.joinRequests.map((jr) => (
                <div
                  key={jr.id}
                  className="group relative flex flex-col justify-between gap-4 rounded-3xl border border-black/5 bg-white/70 p-6 shadow-sm backdrop-blur-md transition-all hover:-translate-y-1 hover:shadow-lg hover:bg-white/90"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-fuchsia-500 text-white font-bold shadow-inner">
                        {jr.requesterId.substring(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Requester</div>
                        <div className="text-base font-bold text-slate-900 truncate">
                          {jr.requesterId}
                        </div>
                      </div>
                    </div>
                    <div className="rounded-2xl bg-slate-50 p-4 border border-slate-100">
                      <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Message</div>
                      <p className="text-sm text-slate-700 italic leading-relaxed">
                        &quot;{jr.message || "I would love to contribute to this project."}&quot;
                      </p>
                    </div>
                  </div>

                  <div className="mt-2 flex items-center gap-3 pt-4 border-t border-black/5">
                    <form action={reject.bind(null, jr.id)} className="flex-1">
                      <Button type="submit" variant="destructive" className="w-full rounded-xl bg-rose-50 text-rose-700 hover:bg-rose-100 hover:text-rose-800 border-none">
                        Reject
                      </Button>
                    </form>
                    <form action={accept.bind(null, jr.id)} className="flex-1">
                      <Button type="submit" className="w-full rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white shadow-md shadow-emerald-600/20">
                        Accept
                      </Button>
                    </form>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

