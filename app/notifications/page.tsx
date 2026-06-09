import { getMyNotifications } from "@/actions/notification.actions";
import { Bell, CheckCircle, Clock, Info, AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";

function relativeTime(date: Date): string {
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

const typeIcon: Record<string, typeof Bell> = {
  success: CheckCircle,
  warning: AlertTriangle,
  info: Info,
  default: Bell,
};

export default async function NotificationsPage() {
  const { notifications = [] } = await getMyNotifications();

  return (
    <div className="mx-auto max-w-4xl p-6 lg:p-10 space-y-8 animate-in">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Intelligence Feed</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Real-time alerts, join requests, and system updates.
          </p>
        </div>
        <div className="h-10 w-10 rounded-xl bg-dc-accent/10 flex items-center justify-center text-dc-accent">
          <Bell className="h-5 w-5" />
        </div>
      </header>

      <div className="space-y-3">
        {notifications.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-32 border-2 border-dashed border-border rounded-[2.5rem] bg-muted/10">
            <Bell className="h-12 w-12 text-muted-foreground/20 mb-4" />
            <h3 className="text-lg font-bold">No notifications yet</h3>
            <p className="text-sm text-muted-foreground mt-1">
              You are fully caught up. Alerts will surface here automatically.
            </p>
          </div>
        ) : (
          notifications.map((n) => {
            const Icon = typeIcon[n.type] ?? Bell;
            return (
              <div
                key={n.id}
                className={cn(
                  "dc-card group relative flex items-start gap-4 transition-all hover:bg-muted/50",
                  !n.readAt && "border-dc-accent/30 bg-dc-accent/5 shadow-[0_0_15px_rgba(99,102,241,0.06)]"
                )}
              >
                {!n.readAt && (
                  <div className="absolute right-5 top-5 h-2 w-2 rounded-full bg-dc-accent" />
                )}
                <div
                  className={cn(
                    "h-10 w-10 rounded-xl flex items-center justify-center shrink-0",
                    !n.readAt
                      ? "bg-dc-accent/20 text-dc-accent"
                      : "bg-muted text-muted-foreground"
                  )}
                >
                  <Icon className="h-5 w-5" />
                </div>

                <div className="flex-1 space-y-1 min-w-0">
                  <div className="flex items-center justify-between gap-4">
                    <h4 className="font-bold text-sm">{n.title}</h4>
                    <span className="text-[10px] font-medium text-muted-foreground flex items-center gap-1 shrink-0">
                      <Clock className="h-3 w-3" />
                      {relativeTime(new Date(n.createdAt))}
                    </span>
                  </div>
                  {n.body && (
                    <p className="text-sm text-muted-foreground leading-relaxed">{n.body}</p>
                  )}
                  {n.href && (
                    <a
                      href={n.href}
                      className="inline-block text-xs font-bold text-dc-accent hover:underline mt-1"
                    >
                      Review Details →
                    </a>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
