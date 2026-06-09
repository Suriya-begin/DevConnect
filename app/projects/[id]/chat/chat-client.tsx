'use client';

import { useEffect, useMemo, useState, useRef } from "react";
import Pusher from "pusher-js";
import { toast } from "sonner";

import { listMessages, sendMessageToProject } from "@/actions/chat.actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Msg = {
  id: string;
  senderId: string;
  body: string;
  createdAt: string | Date;
};

export default function ChatClient({
  projectId,
  initialMessages,
  me,
}: {
  projectId: string;
  initialMessages: Msg[];
  me: string;
}) {
  const [messages, setMessages] = useState<Msg[]>(initialMessages);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom on new message
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const realtimeEnabled = useMemo(() => {
    return Boolean(
      process.env.NEXT_PUBLIC_PUSHER_KEY && process.env.NEXT_PUBLIC_PUSHER_CLUSTER,
    );
  }, []);

  useEffect(() => {
    if (!realtimeEnabled) {
      const id = setInterval(async () => {
        const res = await listMessages(projectId, 50);
        if (res.success) setMessages(res.messages as unknown as Msg[]);
      }, 10_000);
      return () => clearInterval(id);
    }

    const key = process.env.NEXT_PUBLIC_PUSHER_KEY!;
    const cluster = process.env.NEXT_PUBLIC_PUSHER_CLUSTER!;

    const pusher = new Pusher(key, { cluster });
    const channel = pusher.subscribe(`project-${projectId}`);
    channel.bind("new-message", (msg: Msg) => {
      setMessages((prev) => [...prev, msg]);
    });

    return () => {
      channel.unbind_all();
      channel.unsubscribe();
      pusher.disconnect();
    };
  }, [projectId, realtimeEnabled]);

  async function onSend() {
    const value = text.trim();
    if (!value) return;
    setSending(true);
    const res = await sendMessageToProject(projectId, value);
    setSending(false);

    if (!res.success || !res.message) {
      toast.error("Message not sent", { description: res.error || "Unknown error" });
      return;
    }

    setText("");
    // If realtime is disabled, update locally for better UX
    if (!realtimeEnabled) {
      setMessages((prev) => [
        ...prev,
        {
          id: res.message.id,
          senderId: res.message.senderId,
          body: res.message.body,
          createdAt: res.message.createdAt,
        },
      ]);
    }
  }

  return (
    <div className="flex h-[75vh] flex-col overflow-hidden rounded-3xl border border-black/5 bg-white/40 shadow-xl backdrop-blur-md">
      {/* Header Area */}
      <div className="border-b border-black/5 bg-white/60 p-4 shadow-sm backdrop-blur-md">
        <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
          <span className="relative flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
          </span>
          Team Communication
        </h3>
        {!realtimeEnabled && (
          <p className="text-xs text-amber-600 mt-1 font-medium">Real-time disabled (polling every 10s)</p>
        )}
      </div>

      {/* Messages Area */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6 scroll-smooth"
      >
        {messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center text-slate-400">
            <svg className="w-12 h-12 mb-3 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
            <p className="text-sm">No messages yet. Say hello!</p>
          </div>
        ) : (
          messages.map((m, index) => {
            const mine = m.senderId === me;
            const prevMsg = index > 0 ? messages[index - 1] : null;
            const showSender = !mine && (!prevMsg || prevMsg.senderId !== m.senderId);

            return (
              <div
                key={m.id}
                className={`flex flex-col ${mine ? "items-end" : "items-start"}`}
              >
                {showSender && (
                  <span className="mb-1 ml-2 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    {m.senderId}
                  </span>
                )}
                <div
                  className={`relative max-w-[85%] sm:max-w-[70%] px-5 py-3 text-sm shadow-md transition-all ${
                    mine
                      ? "rounded-2xl rounded-tr-sm bg-gradient-to-br from-indigo-600 to-fuchsia-600 text-white"
                      : "rounded-2xl rounded-tl-sm bg-white text-slate-800 border border-black/5"
                  }`}
                >
                  <div className="whitespace-pre-wrap leading-relaxed">{m.body}</div>
                  <div className={`mt-1.5 text-[10px] ${mine ? 'text-indigo-200' : 'text-slate-400'} flex justify-end`}>
                    {new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Input Area */}
      <div className="border-t border-black/5 bg-white/80 p-4 backdrop-blur-md">
        <div className="flex items-end gap-3 rounded-2xl bg-slate-50 p-2 shadow-inner border border-black/5 transition-all focus-within:ring-2 focus-within:ring-indigo-500/30">
          <Input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Type a message..."
            className="border-none bg-transparent shadow-none focus-visible:ring-0 px-3 py-3"
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                onSend();
              }
            }}
          />
          <Button 
            onClick={onSend} 
            disabled={sending || !text.trim()} 
            className="rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white px-6 transition-all shrink-0 h-10 shadow-md shadow-indigo-500/20"
          >
            {sending ? (
              <div className="flex items-center gap-2">
                <span className="h-4 w-4 rounded-full border-2 border-white/20 border-t-white animate-spin"></span>
              </div>
            ) : (
              <svg className="w-5 h-5 -mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}

