import { Link, useLocation } from "wouter";
import { LayoutDashboard, Briefcase, BookOpen, Activity, User } from "lucide-react";
import { cn } from "@/lib/utils";
import { Music } from "lucide-react";

export function AppLayout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  const navItems = [
    { href: "/",         label: "Home",     icon: LayoutDashboard },
    { href: "/gigs",     label: "Jobs",     icon: Briefcase },
    { href: "/songs",    label: "Library",  icon: BookOpen },
    { href: "/activity", label: "Activity", icon: Activity },
    { href: "/profile",  label: "Profile",  icon: User },
  ];

  return (
    <div className="flex h-[100dvh] flex-col bg-background text-foreground overflow-hidden md:flex-row">

      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col fixed inset-y-0 left-0 w-20 border-r border-border bg-card items-center py-6 z-50">
        <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center mb-8 shadow-[0_0_15px_rgba(245,158,11,0.5)]">
          <Music className="w-5 h-5 text-primary-foreground" />
        </div>
        <nav className="flex flex-col gap-6 items-center flex-1">
          {navItems.map((item) => {
            const isActive =
              location === item.href ||
              (item.href !== "/" && location.startsWith(item.href));
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "p-3 rounded-xl transition-all duration-200 group flex flex-col items-center gap-1",
                  isActive
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                <Icon
                  className={cn(
                    "w-6 h-6",
                    isActive && "drop-shadow-[0_0_8px_rgba(245,158,11,0.8)]"
                  )}
                />
                <span className="text-[10px] font-medium sr-only group-hover:not-sr-only absolute left-16 bg-popover px-2 py-1 rounded border border-border whitespace-nowrap">
                  {item.label}
                </span>
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* Main content */}
      <main className="flex-1 flex flex-col w-full md:pl-20 overflow-hidden">
        {children}
      </main>

      {/* Mobile Bottom Nav — fixed, 5 tabs */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 h-16 border-t border-border bg-card/90 backdrop-blur-xl z-50 flex items-center justify-around px-1">
        {navItems.map((item) => {
          const isActive =
            location === item.href ||
            (item.href !== "/" && location.startsWith(item.href));
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="flex flex-col items-center justify-center flex-1 h-full gap-1 py-2"
            >
              <Icon
                className={cn(
                  "w-5 h-5 transition-colors",
                  isActive
                    ? "text-primary drop-shadow-[0_0_8px_rgba(245,158,11,0.8)]"
                    : "text-muted-foreground"
                )}
              />
              <span
                className={cn(
                  "text-[10px] font-medium transition-colors leading-none",
                  isActive ? "text-primary" : "text-muted-foreground"
                )}
              >
                {item.label}
              </span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
