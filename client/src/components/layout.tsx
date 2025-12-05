import { Link, useLocation } from "wouter";
import { useGuardian } from "@/lib/guardian-context";
import { LayoutDashboard, UserPlus, ScanFace, Bell, LogOut, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";

export default function Layout({ children }: { children: React.ReactNode }) {
  const { userRole, logout, alerts } = useGuardian();
  const [location] = useLocation();

  if (!userRole) {
    return <div className="min-h-screen bg-background">{children}</div>;
  }

  const isParent = userRole === "parent";

  const navItems = isParent
    ? [
        { href: "/add-child", icon: UserPlus, label: "Report Missing Child" },
      ]
    : [
        { href: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
        { href: "/add-child", icon: UserPlus, label: "Add Profile" },
        { href: "/live-scan", icon: ScanFace, label: "Live Scan" },
        { href: "/alerts", icon: Bell, label: "Alerts", badge: alerts.length > 0 ? alerts.length : null },
      ];

  return (
    <div className="min-h-screen bg-background flex flex-col md:flex-row font-sans">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-white border-r border-border flex-shrink-0 flex flex-col h-auto md:h-screen sticky top-0 z-50">
        <div className="p-6 flex items-center gap-3 border-b border-border/50">
          <div className="h-10 w-10 rounded-lg bg-primary flex items-center justify-center text-white shadow-lg shadow-primary/20">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <div>
            <h1 className="font-tech font-bold text-xl tracking-tight text-foreground">GuardiansEye</h1>
            <p className="text-xs text-muted-foreground">AI Safety System</p>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          {navItems.map((item) => {
            const isActive = location === item.href;
            return (
              <Link key={item.href} href={item.href}>
                <div
                  className={cn(
                    "flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 cursor-pointer group",
                    isActive
                      ? "bg-primary/10 text-primary shadow-sm border border-primary/20"
                      : "text-muted-foreground hover:bg-accent hover:text-foreground"
                  )}
                >
                  <item.icon className={cn("h-5 w-5", isActive ? "text-primary" : "text-muted-foreground group-hover:text-foreground")} />
                  <span>{item.label}</span>
                  {item.badge && (
                    <span className="ml-auto bg-destructive text-destructive-foreground text-[10px] font-bold px-2 py-0.5 rounded-full animate-pulse">
                      {item.badge}
                    </span>
                  )}
                </div>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-border/50">
          <button
            onClick={logout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium text-muted-foreground hover:bg-red-50 hover:text-red-600 transition-colors"
          >
            <LogOut className="h-5 w-5" />
            <span>Sign Out</span>
          </button>
          
          <div className="mt-4 px-2 py-3 bg-slate-50 rounded-lg border border-border/50">
             <div className="text-xs text-muted-foreground font-medium uppercase tracking-wider mb-1">Current User</div>
             <div className="text-sm font-bold capitalize text-foreground flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
                {userRole}
             </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto bg-slate-50/50 relative">
        {children}
      </main>
    </div>
  );
}
