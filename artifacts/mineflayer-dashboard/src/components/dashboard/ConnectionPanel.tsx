import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import * as z from "zod";
import { Server, Unplug, Zap, RefreshCw } from "lucide-react";
import { useConnectBot, useDisconnectBot, useGetBotStatus } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

const connectSchema = z.object({
  host: z.string().min(1, "Host is required"),
  port: z.coerce.number().min(1).max(65535).default(25565),
  username: z.string().min(3, "Username must be at least 3 chars"),
  version: z.string().optional(),
});

type ConnectValues = z.infer<typeof connectSchema>;

export function ConnectionPanel() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { data: status } = useGetBotStatus({ query: { refetchInterval: 2000 } });
  const connectMutation = useConnectBot();
  const disconnectMutation = useDisconnectBot();

  const isConnected = status?.connected;
  const autoReconnect = (status as any)?.autoReconnect ?? true;
  const reconnectAttempt = (status as any)?.reconnectAttempt ?? 0;

  const [autoReconnectLocal, setAutoReconnectLocal] = useState(true);

  const [formData, setFormData] = useState<ConnectValues>({
    host: "localhost",
    port: 25565,
    username: "BotPlayer",
    version: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleConnect = () => {
    try {
      const validData = connectSchema.parse(formData);
      connectMutation.mutate({ data: validData }, {
        onSuccess: () => {
          toast({
            title: "Connection Initiated",
            description: `Connecting to ${validData.host}...`,
          });
          queryClient.invalidateQueries({ queryKey: ["/api/bot/status"] });
        },
        onError: (err: any) => {
          toast({
            variant: "destructive",
            title: "Connection Failed",
            description: err.error || "Failed to connect to server.",
          });
        }
      });
    } catch (err) {
      if (err instanceof z.ZodError) {
        toast({
          variant: "destructive",
          title: "Validation Error",
          description: err.errors[0].message,
        });
      }
    }
  };

  const handleDisconnect = () => {
    disconnectMutation.mutate(undefined, {
      onSuccess: () => {
        toast({ title: "Disconnected", description: "Bot has left the server." });
        queryClient.invalidateQueries({ queryKey: ["/api/bot/status"] });
      }
    });
  };

  const toggleAutoReconnect = async () => {
    const newVal = !autoReconnectLocal;
    setAutoReconnectLocal(newVal);
    try {
      await fetch("/api/bot/auto-reconnect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enabled: newVal }),
      });
      toast({
        title: newVal ? "Auto-reconnect enabled" : "Auto-reconnect disabled",
      });
    } catch {
      toast({ variant: "destructive", title: "Failed to toggle auto-reconnect" });
    }
  };

  return (
    <Card className={isConnected ? "border-primary/30" : "border-border/50"}>
      <CardHeader>
        <CardTitle className={isConnected ? "text-primary" : "text-foreground"}>
          <Server className="w-5 h-5" />
          Server Connection
        </CardTitle>
        <CardDescription>Configure and manage bot connection to a Minecraft server.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-xs font-mono text-muted-foreground uppercase">Host IP</label>
            <Input
              name="host"
              value={formData.host}
              onChange={handleChange}
              placeholder="play.server.com"
              disabled={isConnected || connectMutation.isPending}
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-mono text-muted-foreground uppercase">Port</label>
            <Input
              name="port"
              type="number"
              value={formData.port}
              onChange={handleChange}
              placeholder="25565"
              disabled={isConnected || connectMutation.isPending}
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-mono text-muted-foreground uppercase">Bot Username</label>
            <Input
              name="username"
              value={formData.username}
              onChange={handleChange}
              placeholder="ReplitBot"
              disabled={isConnected || connectMutation.isPending}
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-mono text-muted-foreground uppercase">Version (Auto)</label>
            <Input
              name="version"
              value={formData.version}
              onChange={handleChange}
              placeholder="Leave empty for auto"
              disabled={isConnected || connectMutation.isPending}
            />
          </div>
        </div>

        <div className="pt-2 space-y-3">
          {isConnected ? (
            <Button
              variant="destructive"
              className="w-full"
              onClick={handleDisconnect}
              disabled={disconnectMutation.isPending}
            >
              <Unplug className="w-4 h-4 mr-2" />
              Disconnect Bot
            </Button>
          ) : (
            <Button
              className="w-full"
              onClick={handleConnect}
              disabled={connectMutation.isPending}
            >
              <Zap className="w-4 h-4 mr-2" />
              {connectMutation.isPending ? "Connecting..." : "Connect Bot"}
            </Button>
          )}

          <button
            onClick={toggleAutoReconnect}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-lg border text-sm font-mono transition-colors ${
              autoReconnectLocal
                ? "border-primary/40 bg-primary/10 text-primary"
                : "border-border/40 bg-muted/20 text-muted-foreground"
            }`}
          >
            <span className="flex items-center gap-2">
              <RefreshCw className={`w-4 h-4 ${autoReconnectLocal ? "animate-spin [animation-duration:3s]" : ""}`} />
              Auto-Reconnect
            </span>
            <span className={`px-2 py-0.5 rounded text-xs font-bold ${autoReconnectLocal ? "bg-primary/20 text-primary" : "bg-muted text-muted-foreground"}`}>
              {autoReconnectLocal ? "ON" : "OFF"}
            </span>
          </button>

          {!isConnected && reconnectAttempt > 0 && autoReconnectLocal && (
            <div className="text-xs font-mono text-amber-500/80 text-center animate-pulse">
              Reconnect attempt #{reconnectAttempt}...
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
