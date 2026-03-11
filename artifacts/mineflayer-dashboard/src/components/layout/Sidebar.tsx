import { Link, useLocation } from "wouter";
import { Terminal, Users, Package, Bot, Signal, Activity } from "lucide-react";
import { cn } from "@/lib/utils";
import { useGetBotStatus } from "@workspace/api-client-react";

const NAV_ITEMS = [
  { name: "Terminal", path: "/", icon: Terminal },
  { name: "Players", path: "/players", icon: Users },
  { name: "Inventory", path: "/inventory", icon: Package },
];

export function Sidebar() {
  const [location] = useLocation();
  const { data: status } = useGetBotStatus({ query: { refetchInterval: 2000 } });
  
  const isConnected = status?.connected;

  return (
    <div className="w-64 border-r border-border/50 bg-card/30 backdrop-blur-xl h-screen flex flex-col fixed left-0 top-0 z-40">
      <div className="p-6 border-b border-border/50 flex items-center gap-3">
        <div className="relative">
          <Bot className="w-8 h-8 text-primary" />
          <div className={cn(
            "absolute -bottom-1 -right-1 w-3 h-3 rounded-full border-2 border-background",
            isConnected ? "bg-primary shadow-[0_0_8px_rgba(34,197,94,0.8)]" : "bg-destructive"
          )} />
        </div>
        <div>
          <h1 className="font-mono font-bold text-lg leading-tight tracking-tight">MINEFLAYER</h1>
          <p className="text-xs text-muted-foreground font-mono uppercase tracking-wider">Control Panel</p>
        </div>
      </div>

      <div className="flex-1 py-6 px-4 space-y-2">
        {NAV_ITEMS.map((item) => {
          const isActive = location === item.path;
          const Icon = item.icon;
          
          return (
            <Link key={item.path} href={item.path} className={cn(
              "flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-mono font-medium transition-all group relative overflow-hidden",
              isActive 
                ? "text-primary bg-primary/10 border border-primary/20 shadow-[inset_0_0_20px_rgba(34,197,94,0.05)]" 
                : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
            )}>
              {isActive && (
                <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary shadow-[0_0_10px_rgba(34,197,94,1)]" />
              )}
              <Icon className={cn("w-5 h-5", isActive ? "text-primary" : "text-muted-foreground group-hover:text-foreground")} />
              {item.name}
            </Link>
          );
        })}
      </div>

      <div className="p-4 border-t border-border/50 mt-auto">
        <div className="rounded-lg bg-secondary/30 p-4 border border-border/50">
          <h4 className="text-xs font-mono font-bold text-muted-foreground uppercase mb-3 flex items-center gap-2">
            <Activity className="w-3 h-3" />
            System Status
          </h4>
          <div className="space-y-3">
            <div className="flex justify-between items-center text-sm">
              <span className="text-muted-foreground font-mono">Status</span>
              <span className={cn("font-mono font-bold text-xs px-2 py-1 rounded bg-background border", 
                isConnected ? "text-primary border-primary/30" : "text-destructive border-destructive/30"
              )}>
                {isConnected ? "ONLINE" : "OFFLINE"}
              </span>
            </div>
            {isConnected && status?.host && (
              <div className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground font-mono">Server</span>
                <span className="font-mono text-xs text-foreground truncate max-w-[100px]" title={`${status.host}:${status.port}`}>
                  {status.host}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
