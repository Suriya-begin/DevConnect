"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { MessageSquare, Send, Users, Info } from "lucide-react";
import {
  getUserConversations,
  getConversationMessages,
  sendMessage,
} from "@/actions/chat.actions";
import { cn } from "@/lib/utils";
import { useAuth } from "@clerk/nextjs";

type Conv = Awaited<ReturnType<typeof getUserConversations>>[0];
type Msg  = Awaited<ReturnType<typeof getConversationMessages>>[0];

function relTime(d: Date) {
  const s = Math.floor((Date.now() - d.getTime()) / 1000);
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return d.toLocaleDateString();
}

interface Props {
  initialConversations: Conv[];
}

export function MessagesClient({ initialConversations }: Props) {
  const { userId } = useAuth();
  const [conversations] = useState<Conv[]>(initialConversations);
  const [active, setActive] = useState<Conv | null>(
    initialConversations[0] ?? null
  );
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [pending, startTransition] = useTransition();
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  // Load messages when active conversation changes
  useEffect(() => {
    if (!active) return;
    setLoading(true);
    getConversationMessages(active.id).then((m) => {
      setMsgs(m);
      setLoading(false);
    });
  }, [active]);

  // Scroll to bottom on new messages
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [msgs]);

  const handleSend = () => {
    if (!active || !input.trim()) return;
    const text = input.trim();
    setInput("");

    // Optimistic message
    const optimistic: Msg = {
      id: "opt-" + Date.now(),
      body: text,
      senderId: userId ?? "me",
      senderName: "You",
      createdAt: new Date(),
    };
    setMsgs((prev) => [...prev, optimistic]);

    startTransition(async () => {
      await sendMessage(active.id, text);
      // Reload real messages
      const fresh = await getConversationMessages(active.id);
      setMsgs(fresh);
    });
  };

  // ─── Empty state ────────────────────────────────────────────────────────
  if (conversations.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-[70vh] text-center space-y-4 border-2 border-dashed border-border rounded-[2.5rem] bg-muted/10">
        <MessageSquare className="h-14 w-14 text-muted-foreground/20" />
        <div className="space-y-1.5">
          <h3 className="text-xl font-bold">No conversations yet</h3>
          <p className="text-sm text-muted-foreground max-w-xs">
            Messages are linked to projects you belong to. Join or create a
            project to start collaborating.
          </p>
        </div>
        <a
          href="/projects"
          className="dc-btn-accent px-8 py-3 mt-4 inline-flex items-center gap-2"
        >
          <Users className="h-4 w-4" /> Browse Projects
        </a>
      </div>
    );
  }

  // ─── Full chat UI ────────────────────────────────────────────────────────
  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-0 h-[calc(100vh-160px)] border border-border rounded-2xl overflow-hidden">
      {/* Sidebar */}
      <aside className="lg:col-span-1 border-r border-border overflow-y-auto bg-card">
        <div className="p-4 border-b border-border">
          <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
            Project Channels
          </p>
        </div>
        <div className="p-2 space-y-1">
          {conversations.map((c) => (
            <button
              key={c.id}
              onClick={() => setActive(c)}
              className={cn(
                "w-full text-left flex items-center gap-3 p-3 rounded-xl transition-all",
                active?.id === c.id
                  ? "bg-dc-accent/10 text-foreground"
                  : "hover:bg-muted/50 text-muted-foreground"
              )}
            >
              <div className="h-9 w-9 rounded-lg bg-gradient-to-br from-dc-accent/40 to-dc-blue/40 flex items-center justify-center font-bold text-xs text-white shrink-0">
                {c.projectTitle.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold truncate">{c.projectTitle}</p>
                <p className="text-[10px] text-muted-foreground truncate">Project channel</p>
              </div>
            </button>
          ))}
        </div>
      </aside>

      {/* Chat Panel */}
      <main className="lg:col-span-3 flex flex-col bg-background">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border bg-card/50">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-lg bg-dc-accent/10 flex items-center justify-center text-dc-accent font-bold text-sm">
              {active?.projectTitle.charAt(0).toUpperCase()}
            </div>
            <div>
              <h4 className="text-sm font-bold">{active?.projectTitle}</h4>
              <p className="text-[10px] text-muted-foreground">Project messaging channel</p>
            </div>
          </div>
          <a
            href={`/projects/${active?.projectId}`}
            className="flex items-center gap-1.5 text-xs font-bold text-dc-accent hover:underline"
          >
            <Info className="h-3.5 w-3.5" />
            View Project
          </a>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {loading && (
            <div className="flex justify-center py-8">
              <div className="h-5 w-5 rounded-full border-2 border-dc-accent border-t-transparent animate-spin" />
            </div>
          )}

          {!loading && msgs.length === 0 && (
            <div className="flex flex-col items-center justify-center h-full text-center space-y-3 opacity-60">
              <MessageSquare className="h-10 w-10 text-muted-foreground/30" />
              <p className="text-sm font-medium text-muted-foreground">
                No messages yet. Start the conversation.
              </p>
            </div>
          )}

          {msgs.map((m, i) => {
            const isMe = m.senderId === userId;
            return (
              <div
                key={m.id}
                className={cn("flex gap-3", isMe && "flex-row-reverse")}
              >
                <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-dc-accent/30 to-dc-blue/30 flex items-center justify-center text-xs font-bold text-white shrink-0">
                  {(m.senderName ?? "?").charAt(0).toUpperCase()}
                </div>
                <div
                  className={cn(
                    "max-w-[70%] space-y-1",
                    isMe && "items-end"
                  )}
                >
                  <div
                    className={cn(
                      "flex items-center gap-2 text-[10px] text-muted-foreground",
                      isMe && "flex-row-reverse"
                    )}
                  >
                    <span className="font-bold">
                      {isMe ? "You" : (m.senderName ?? "Unknown")}
                    </span>
                    <span>{relTime(new Date(m.createdAt))}</span>
                  </div>
                  <div
                    className={cn(
                      "rounded-2xl px-4 py-2.5 text-sm leading-relaxed",
                      isMe
                        ? "bg-dc-accent text-white rounded-tr-sm"
                        : "bg-muted text-foreground rounded-tl-sm"
                    )}
                  >
                    {m.body}
                  </div>
                </div>
              </div>
            );
          })}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div className="p-4 border-t border-border bg-card/50">
          <div className="flex gap-3 items-center">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleSend()}
              placeholder={`Message ${active?.projectTitle ?? ""}...`}
              className="h-11 flex-1 rounded-xl border border-border bg-muted/50 px-4 text-sm outline-none focus:ring-1 focus:ring-dc-accent/30 transition-all"
              disabled={pending}
            />
            <button
              onClick={handleSend}
              disabled={!input.trim() || pending}
              className="h-11 w-11 rounded-xl bg-dc-accent flex items-center justify-center text-white disabled:opacity-40 hover:bg-dc-accent/90 transition-all"
            >
              <Send className="h-4 w-4" />
            </button>
          </div>
          <p className="text-[10px] text-muted-foreground mt-2 ml-1">
            Press Enter to send
          </p>
        </div>
      </main>
    </div>
  );
}
