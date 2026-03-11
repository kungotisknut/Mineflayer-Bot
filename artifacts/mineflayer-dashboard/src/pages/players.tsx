import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useGetBotPlayers, useGetBotStatus } from "@workspace/api-client-react";
import { Users, Wifi, Search, ShieldAlert } from "lucide-react";
import { motion } from "framer-motion";
import { useState } from "react";
import { Input } from "@/components/ui/input";

export default function Players() {
  const { data: status } = useGetBotStatus({ query: { refetchInterval: 2000 } });
  const isConnected = status?.connected;
  
  const { data: playersData } = useGetBotPlayers({
    query: { refetchInterval: isConnected ? 2000 : false }
  });

  const [search, setSearch] = useState("");

  const filteredPlayers = playersData?.players.filter(p => 
    p.username.toLowerCase().includes(search.toLowerCase())
  ) || [];

  return (
    <AppLayout>
      <div className="space-y-6 pb-10">
        <div>
          <h2 className="text-3xl font-bold text-foreground flex items-center gap-3">
            Network Target Search
          </h2>
          <p className="text-muted-foreground font-mono mt-1">Online entities tracking</p>
        </div>

        <Card className="border-border/50 bg-card/50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-6 border-b border-border/50">
            <CardTitle className="text-lg font-mono flex items-center gap-2">
              <Users className="w-5 h-5 text-primary" />
              Active Roster ({filteredPlayers.length})
            </CardTitle>
            <div className="relative w-64">
              <Search className="w-4 h-4 absolute left-3 top-3 text-muted-foreground" />
              <Input 
                placeholder="Search entities..." 
                className="pl-9 bg-background/50"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </CardHeader>
          <CardContent className="pt-6">
            {!isConnected ? (
              <div className="text-center py-12 text-muted-foreground flex flex-col items-center">
                <ShieldAlert className="w-12 h-12 mb-4 opacity-20" />
                <p className="font-mono">NO CONNECTION FOUND</p>
              </div>
            ) : filteredPlayers.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <p className="font-mono">NO ENTITIES MATCHING CRITERIA</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredPlayers.map((player, idx) => (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    key={player.username}
                    className="flex items-center justify-between p-4 rounded-lg bg-secondary/30 border border-border/50 hover:bg-secondary/50 hover:border-primary/30 transition-all group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded bg-background border border-border overflow-hidden shrink-0">
                        {/* Minecraft avatar skin rendering from standard URL */}
                        <img 
                          src={`https://minotar.net/helm/${player.username}/40.png`} 
                          alt={player.username}
                          className="w-full h-full object-cover rendering-pixelated"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII="; // transparent fallback
                          }}
                        />
                      </div>
                      <span className="font-mono font-bold text-foreground group-hover:text-primary transition-colors">
                        {player.username}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 text-xs font-mono text-muted-foreground">
                      <Wifi className="w-3 h-3 text-success" />
                      {player.ping !== undefined ? `${player.ping}ms` : '???'}
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
