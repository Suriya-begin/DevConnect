"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { getMyNotifications, markAllNotificationsRead, markNotificationRead } from "@/actions/notification.actions";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";

type NotificationRow = {
  id: string;
  title: string;
  body: string | null;
  href: string | null;
  readAt: Date | null;
  createdAt: Date;
};

export function NotificationsBell() {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [unread, setUnread] = useState<number>(0);
  const [items, setItems] = useState<NotificationRow[]>([]);

  async function refresh() {
    setLoading(true);
    const res = await getMyNotifications(10);
    setLoading(false);
    if (!res.success) return;
    setUnread(res.unreadCount ?? 0);
    setItems((res.notifications ?? []) as unknown as NotificationRow[]);
  }

  useEffect(() => {
    refresh();
    // lightweight polling (can be replaced by realtime later)
    const id = setInterval(refresh, 20_000);
    return () => clearInterval(id);
  }, []);

  async function onOpenChange(next: boolean) {
    setOpen(next);
    if (next) await refresh();
  }

  async function onMarkAll() {
    await markAllNotificationsRead();
    await refresh();
  }

  async function onClickItem(n: NotificationRow) {
    if (!n.readAt) {
      await markNotificationRead(n.id);
      await refresh();
    }
    setOpen(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <button
          className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl border border-black/10 bg-white/55 text-slate-900 hover:bg-white/75"
          aria-label="Notifications"
        >
          <span className="text-lg">🔔</span>
          {unread > 0 ? (
            <span className="absolute -right-1 -top-1 rounded-full bg-rose-600 px-2 py-0.5 text-[11px] font-bold text-white">
              {unread}
            </span>
          ) : null}
        </button>
      </DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>Notifications</DialogTitle>
          <div className="mt-1 text-sm text-slate-600">
            Your latest updates across projects.
          </div>
        </DialogHeader>

        <div className="flex items-center justify-between gap-2">
          <Button variant="secondary" onClick={refresh} disabled={loading}>
            {loading ? "Refreshing…" : "Refresh"}
          </Button>
          <div className="flex items-center gap-2">
            <Button variant="secondary" onClick={onMarkAll}>
              Mark all read
            </Button>
            <Button asChild>
              <Link href="/notifications">View all</Link>
            </Button>
          </div>
        </div>

        <div className="mt-4 space-y-2">
          {items.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-black/10 bg-white/40 p-8 text-center text-sm text-slate-600">
              No notifications yet.
            </div>
          ) : (
            items.map((n) => (
              <Link
                key={n.id}
                href={n.href || "/notifications"}
                onClick={() => onClickItem(n)}
                className="block rounded-2xl border border-black/10 bg-white/55 p-4 hover:bg-white/75"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-900">{n.title}</div>
                    {n.body ? <div className="mt-1 text-sm text-slate-600">{n.body}</div> : null}
                  </div>
                  {!n.readAt ? <Badge variant="danger">New</Badge> : <Badge>Read</Badge>}
                </div>
              </Link>
            ))
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

