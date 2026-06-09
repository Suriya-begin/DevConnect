"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@clerk/nextjs";

export function OnlineCount() {
  const { userId } = useAuth();
  const [online, setOnline] = useState<number | null>(null);

  useEffect(() => {
    // Stable visitor ID — Clerk userId when signed in, else anonymous localStorage id
    const visitorId =
      userId ??
      (() => {
        const stored = localStorage.getItem("dc-anon-id");
        if (stored) return stored;
        const fresh = crypto.randomUUID();
        localStorage.setItem("dc-anon-id", fresh);
        return fresh;
      })();

    const beat = async () => {
      try {
        const res = await fetch("/api/heartbeat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: visitorId }),
        });
        const data = await res.json();
        setOnline(data.online);
      } catch {}
    };

    beat();
    const interval = setInterval(beat, 30_000);
    return () => clearInterval(interval);
  }, [userId]);

  if (online === null) return null;

  return (
    <div className="hidden items-center gap-2 rounded-full border border-border bg-muted/30 px-3 py-1.5 lg:flex">
      <div className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
      <span className="text-[11px] font-bold tracking-tight text-muted-foreground">
        {online} ONLINE
      </span>
    </div>
  );
}
