import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Heart, Drumstick, MapPin, Gamepad2, ActivitySquare } from "lucide-react";
import { useGetBotStatus } from "@workspace/api-client-react";
import { motion } from "framer-motion";

export function StatusCard() {
  const { data: status } = useGetBotStatus({ query: { refetchInterval: 2000 } });
  const isConnected = status?.connected;

  if (!isConnected) {
    return (
      <Card className="h-full flex flex-col justify-center items-center p-8 border-dashed border-2 opacity-50">
        <ActivitySquare className="w-12 h-12 text-muted-foreground mb-4 opacity-50" />
        <p className="font-mono text-muted-foreground text-center">Bot is offline.<br/>Connect to view status.</p>
      </Card>
    );
  }

  const health = status.health ?? 20;
  const food = status.food ?? 20;
  const pos = status.position ?? { x: 0, y: 0, z: 0 };

  // Calculate percentages for bars
  const healthPct = Math.max(0, Math.min(100, (health / 20) * 100));
  const foodPct = Math.max(0, Math.min(100, (food / 20) * 100));

  return (
    <Card className="h-full border-primary/20 bg-card/80 backdrop-blur-md relative overflow-hidden">
      <div className="absolute top-0 right-0 p-32 bg-primary/5 rounded-full blur-3xl pointer-events-none" />
      
      <CardHeader className="pb-2">
        <CardTitle className="text-primary flex items-center justify-between">
          <span className="flex items-center gap-2">
            <ActivitySquare className="w-5 h-5" />
            Vitals & telemetry
          </span>
          <span className="text-xs px-2 py-1 bg-primary/20 text-primary rounded border border-primary/30">
            {status.username}
          </span>
        </CardTitle>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {/* Health */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm font-mono">
            <span className="text-red-400 flex items-center gap-1"><Heart className="w-4 h-4" /> Health</span>
            <span className="text-muted-foreground">{health.toFixed(1)} / 20</span>
          </div>
          <div className="h-3 w-full bg-secondary rounded-full overflow-hidden border border-border/50">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${healthPct}%` }}
              className="h-full bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.5)]"
            />
          </div>
        </div>

        {/* Food */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm font-mono">
            <span className="text-amber-500 flex items-center gap-1"><Drumstick className="w-4 h-4" /> Hunger</span>
            <span className="text-muted-foreground">{food.toFixed(1)} / 20</span>
          </div>
          <div className="h-3 w-full bg-secondary rounded-full overflow-hidden border border-border/50">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${foodPct}%` }}
              className="h-full bg-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.5)]"
            />
          </div>
        </div>

        {/* Info Grid */}
        <div className="grid grid-cols-2 gap-4 pt-2">
          <div className="bg-secondary/40 p-3 rounded-lg border border-border/50">
            <div className="text-xs text-muted-foreground font-mono uppercase mb-1 flex items-center gap-1">
              <MapPin className="w-3 h-3" /> Position
            </div>
            <div className="font-mono text-sm tracking-tight text-foreground">
              X: {pos.x.toFixed(1)} <br/>
              Y: {pos.y.toFixed(1)} <br/>
              Z: {pos.z.toFixed(1)}
            </div>
          </div>
          <div className="bg-secondary/40 p-3 rounded-lg border border-border/50">
            <div className="text-xs text-muted-foreground font-mono uppercase mb-1 flex items-center gap-1">
              <Gamepad2 className="w-3 h-3" /> Gamemode
            </div>
            <div className="font-mono text-sm font-bold text-primary uppercase">
              {status.gameMode || "Survival"}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
