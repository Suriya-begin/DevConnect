import { getUserConversations } from "@/actions/chat.actions";
import { MessagesClient } from "./messages-client";

export default async function MessagesPage() {
  const conversations = await getUserConversations();

  return (
    <div className="mx-auto max-w-7xl p-6 lg:p-8 space-y-6 animate-in">
      <header>
        <h1 className="text-3xl font-extrabold tracking-tight">Messages</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Secure project-based communication channels.
        </p>
      </header>

      <MessagesClient initialConversations={conversations} />
    </div>
  );
}
