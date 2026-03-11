import { useEffect, useRef, useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { TerminalSquare, Send } from "lucide-react";
import { useGetBotLogs, useSendBotChat, useGetBotStatus } from "@workspace/api-client-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

export function TerminalPanel() {
  const { data: status } = useGetBotStatus({ query: { refetchInterval: 2000 } });
  const isConnected = status?.connected;
  
  // Poll logs every 1s only if connected
  const { data: logData } = useGetBotLogs(
    { limit: 50 }, 
    { query: { refetchInterval: isConnected ? 1000 : false } }
  );
  
  const sendChatMutation = useSendBotChat();
  const [chatMessage, setChatMessage] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom on new logs
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logData?.logs]);

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatMessage.trim() || !isConnected) return;
    
    sendChatMutation.mutate({ data: { message: chatMessage } }, {
      onSuccess: () => setChatMessage("")
    });
  };

  return (
    <Card className="flex flex-col h-[600px] border-border/50 scanlines overflow-hidden">
      <CardHeader className="bg-secondary/50 py-3 border-b border-border/50">
        <CardTitle className="text-sm font-mono text-muted-foreground flex items-center justify-between">
          <span className="flex items-center gap-2">
            <TerminalSquare className="w-4 h-4" />
            terminal.exe
          </span>
          <div className="flex gap-2">
            <div className="w-3 h-3 rounded-full bg-destructive/80" />
            <div className="w-3 h-3 rounded-full bg-warning/80" />
            <div className="w-3 h-3 rounded-full bg-success/80" />
          </div>
        </CardTitle>
      </CardHeader>
      
      <CardContent className="flex-1 flex flex-col p-0 overflow-hidden bg-[#0A0A0C]">
        {/* Log Viewer */}
        <div 
          ref={scrollRef}
          className="flex-1 overflow-y-auto p-4 space-y-1 font-mono text-sm scrollbar-terminal"
        >
          {(!logData?.logs || logData.logs.length === 0) ? (
            <div className="text-muted-foreground opacity-50 italic">
              {isConnected ? "> Waiting for server events..." : "> System offline. Connect to server."}
            </div>
          ) : (
            logData.logs.map((log, i) => (
              <div key={i} className="flex gap-3 leading-tight hover:bg-white/[0.02] px-1 rounded">
                <span className="text-muted-foreground/50 shrink-0">
                  [{format(new Date(log.timestamp), "HH:mm:ss")}]
                </span>
                <span className={cn(
                  "shrink-0 w-16",
                  log.type === "chat" ? "text-yellow-400" :
                  log.type === "error" ? "text-red-500 font-bold" :
                  log.type === "info" ? "text-cyan-400" : "text-green-500"
                )}>
                  [{log.type.toUpperCase()}]
                </span>
                <span className={cn(
                  "break-all",
                  log.type === "error" ? "text-red-400" :
                  log.type === "chat" ? "text-foreground" : "text-primary/90"
                )}>
                  {log.username && <span className="font-bold text-muted-foreground mr-2">&lt;{log.username}&gt;</span>}
                  {log.message}
                </span>
              </div>
            ))
          )}
        </div>

        {/* Input Area */}
        <div className="p-3 border-t border-border/50 bg-secondary/30">
          <form onSubmit={handleSendChat} className="flex gap-2">
            <span className="text-primary font-mono font-bold self-center ml-2 mr-1">{">"}</span>
            <Input 
              value={chatMessage}
              onChange={(e) => setChatMessage(e.target.value)}
              placeholder={isConnected ? "Send message or command..." : "Offline..."}
              className="flex-1 bg-transparent border-none shadow-none focus-visible:ring-0 font-mono text-primary placeholder:text-primary/30"
              disabled={!isConnected || sendChatMutation.isPending}
            />
            <Button 
              type="submit" 
              size="icon" 
              variant="ghost" 
              className="text-primary hover:text-primary-foreground hover:bg-primary"
              disabled={!isConnected || !chatMessage.trim() || sendChatMutation.isPending}
            >
              <Send className="w-4 h-4" />
            </Button>
          </form>
        </div>
      </CardContent>
    </Card>
  );
}
