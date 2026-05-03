import { Link, useLocation } from "wouter";
import { Show, useUser, useClerk } from "@clerk/react";
import { Dumbbell, LayoutDashboard, Calendar, Settings, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { signOut } = useClerk();
  
  const navItems = [
    { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
    { href: "/workout-days", label: "Workouts", icon: Calendar },
    { href: "/settings", label: "Settings", icon: Settings },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-background md:flex-row">
      {/* Mobile Header */}
      <header className="sticky top-0 z-50 flex h-14 items-center justify-between border-b bg-background px-4 md:hidden">
        <Link href="/dashboard" className="flex items-center gap-2 font-bold text-primary">
          <Dumbbell className="h-5 w-5" />
          <span>IronLog</span>
        </Link>
      </header>

      {/* Sidebar (Desktop) / Bottom Nav (Mobile) */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 flex h-16 border-t bg-card px-2 pb-safe md:sticky md:top-0 md:h-screen md:w-64 md:flex-col md:border-r md:border-t-0 md:px-4 md:py-6">
        <div className="hidden items-center gap-2 px-2 pb-8 font-bold text-primary md:flex text-xl">
          <Dumbbell className="h-6 w-6" />
          <span>IronLog</span>
        </div>
        
        <div className="flex w-full items-center justify-around md:flex-col md:items-stretch md:justify-start md:gap-2">
          {navItems.map((item) => {
            const isActive = location === item.href || location.startsWith(item.href + "/");
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center justify-center gap-1 rounded-md px-3 py-2 text-xs font-medium transition-colors md:flex-row md:justify-start md:gap-3 md:text-sm ${
                  isActive 
                    ? "bg-primary text-primary-foreground md:bg-primary/10 md:text-primary" 
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                <item.icon className={`h-5 w-5 md:h-4 md:w-4 ${isActive && "md:text-primary"}`} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
        
        <div className="mt-auto hidden md:block">
           <Button variant="ghost" className="w-full justify-start gap-3 text-muted-foreground hover:text-foreground" onClick={() => signOut()}>
             <LogOut className="h-4 w-4" />
             Sign Out
           </Button>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 pb-16 md:pb-0">
        <div className="container mx-auto max-w-4xl p-4 md:p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
