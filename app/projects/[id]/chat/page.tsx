import Link from "next/link";
import { notFound } from "next/navigation";

import { auth } from "@clerk/nextjs/server";

import { getProjectById } from "@/actions/project.actions";
import { listMessages } from "@/actions/chat.actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import ChatClient from "./chat-client";

export const dynamic = "force-dynamic";

export default async function ProjectChatPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const project = await getProjectById(id);
  if (!project) notFound();

  const { userId } = await auth();
  if (!userId) {
    return (
      <main className="dc-container py-10">
        <Card>
          <CardHeader>
            <div className="text-xl font-bold text-slate-900">Project Chat</div>
            <div className="text-sm text-slate-600">Sign in to view this chat.</div>
          </CardHeader>
          <CardContent>
            <Button asChild variant="secondary">
              <Link href={`/projects/${id}`}>Back to project</Link>
            </Button>
          </CardContent>
        </Card>
      </main>
    );
  }

  const res = await listMessages(id, 50);
  if (!res.success) {
    return (
      <main className="dc-container py-10">
        <Card>
          <CardHeader>
            <div className="text-xl font-bold text-slate-900">Project Chat</div>
            <div className="text-sm text-slate-600">{res.error}</div>
          </CardHeader>
          <CardContent>
            <Button asChild variant="secondary">
              <Link href={`/projects/${id}`}>Back to project</Link>
            </Button>
          </CardContent>
        </Card>
      </main>
    );
  }

  return (
    <main className="dc-container py-10">
      <div className="mb-6 flex items-center justify-between gap-3">
        <Button asChild variant="secondary" className="shrink-0 transition-transform hover:-translate-x-1">
          <Link href={`/projects/${id}`}>← Back to Project</Link>
        </Button>
        <div className="flex items-center gap-2">
          <Badge variant="info">{project.title}</Badge>
          <Badge>Chat</Badge>
        </div>
      </div>

      <Card>
        <CardHeader>
          <div className="text-2xl font-bold tracking-tight text-slate-900">
            Collaborate in real time
          </div>
          <div className="text-sm text-slate-600">
            Messages are saved to the database. Realtime uses Pusher when configured.
          </div>
        </CardHeader>
        <CardContent>
          <ChatClient
            projectId={id}
            me={userId}
            initialMessages={res.messages as unknown as any[]}
          />
        </CardContent>
      </Card>
    </main>
  );
}

