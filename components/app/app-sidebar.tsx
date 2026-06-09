"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  LayoutDashboard, 
  Rocket, 
  MessageSquare, 
  User, 
  Bell, 
  Layers, 
  Target, 
  GitPullRequest, 
  ClipboardList, 
  Users, 
  Trophy, 
  Calendar, 
  Settings,
  Plus
} from "lucide-react";
import { cn } from "@/lib/utils";
import { SidebarUserFooter } from "./sidebar-user-footer";

interface NavItem {
  name: string;
  href: string;
  icon: any;
  count?: number | string;
  hasDot?: boolean;
}

const navigation: NavItem[] = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "Projects", href: "/projects", icon: Rocket },
  { name: "Messages", href: "/messages", icon: MessageSquare },
  { name: "Profile", href: "/profile", icon: User },
  { name: "Settings", href: "/profile/edit", icon: Settings },
  { name: "Notifications", href: "/notifications", icon: Bell },
];

const workspace: NavItem[] = [
  { name: "Repositories", href: "/repos", icon: Layers },
  { name: "Issues", href: "/issues", icon: Target },
  { name: "Pull Requests", href: "/prs", icon: GitPullRequest },
  { name: "Boards", href: "/boards", icon: ClipboardList },
];

const community: NavItem[] = [
  { name: "Find Teammates", href: "/teammates", icon: Users },
  { name: "Leaderboard", href: "/leaderboard", icon: Trophy },
  { name: "Events", href: "/events", icon: Calendar },
];


export default function AppSidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed left-0 top-0 hidden h-screen w-64 flex-col border-r border-border bg-card lg:flex">
      {/* Logo Section */}
      <div className="flex h-16 items-center gap-3 px-6">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-background font-bold">
          DC
        </div>
        <span className="text-lg font-bold tracking-tight">
          Dev<span className="text-dc-accent">Connect</span>
        </span>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-6 space-y-8">
        {/* Main Nav */}
        <div className="space-y-1">
          <p className="px-2 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Main</p>
          {navigation.map((item) => (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all hover:bg-muted",
                pathname === item.href ? "bg-muted text-foreground" : "text-muted-foreground"
              )}
            >
              <item.icon className={cn("h-4 w-4", pathname === item.href ? "text-primary" : "text-muted-foreground/70")} />
              <span className="flex-1">{item.name}</span>
              {item.count && (
                <span className="rounded-md bg-muted px-1.5 py-0.5 text-[10px] font-bold text-muted-foreground">
                  {item.count}
                </span>
              )}
              {item.hasDot && <div className="h-1.5 w-1.5 rounded-full bg-dc-accent" />}
            </Link>
          ))}
        </div>

        {/* Workspace */}
        <div className="space-y-1">
          <p className="px-2 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Workspace</p>
          {workspace.map((item) => (
            <Link
              key={item.name}
              href={item.href}
              className="group flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-muted-foreground transition-all hover:bg-muted hover:text-foreground"
            >
              <item.icon className="h-4 w-4 text-muted-foreground/70" />
              <span className="flex-1">{item.name}</span>
              {item.count && (
                <span className="rounded-md bg-muted px-1.5 py-0.5 text-[10px] font-bold text-muted-foreground">
                  {item.count}
                </span>
              )}
            </Link>
          ))}
        </div>

        {/* Community */}
        <div className="space-y-1">
          <p className="px-2 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Community</p>
          {community.map((item) => (
            <Link
              key={item.name}
              href={item.href}
              className="group flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-muted-foreground transition-all hover:bg-muted hover:text-foreground"
            >
              <item.icon className="h-4 w-4 text-muted-foreground/70" />
              <span className="flex-1">{item.name}</span>
            </Link>
          ))}
        </div>
      </div>

      {/* Footer */}
      <div className="p-4 mt-auto border-t border-border">
        <SidebarUserFooter />
      </div>
    </aside>
  );
}
