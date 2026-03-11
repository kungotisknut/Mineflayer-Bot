import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useGetBotInventory, useGetBotStatus } from "@workspace/api-client-react";
import { Package, ShieldAlert, Layers } from "lucide-react";
import { motion } from "framer-motion";

export default function Inventory() {
  const { data: status } = useGetBotStatus({ query: { refetchInterval: 2000 } });
  const isConnected = status?.connected;
  
  const { data: inventoryData } = useGetBotInventory({
    query: { refetchInterval: isConnected ? 2000 : false }
  });

  // Create a 36-slot grid (standard minecraft inventory 9x4)
  const slots = Array.from({ length: 36 }).map((_, i) => {
    // Offset by 9 if we want hotbar at bottom, but for simplicity we'll just map raw slots
    // Actually, mineflayer raw slot IDs are weird, but let's just render what we get 
    // or place them in a generic grid.
    return inventoryData?.items.find(item => item.slot === i + 9) || null; // Standard main inv starts at 9
  });

  const hotbar = Array.from({ length: 9 }).map((_, i) => {
    return inventoryData?.items.find(item => item.slot === i + 36) || null; // Hotbar starts at 36
  });

  return (
    <AppLayout>
      <div className="space-y-6 pb-10">
        <div>
          <h2 className="text-3xl font-bold text-foreground flex items-center gap-3">
            Asset Manifest
          </h2>
          <p className="text-muted-foreground font-mono mt-1">Bot payload and inventory tracking</p>
        </div>

        <Card className="border-border/50 bg-card/50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-6 border-b border-border/50">
            <CardTitle className="text-lg font-mono flex items-center gap-2">
              <Layers className="w-5 h-5 text-primary" />
              Cargo Hold
            </CardTitle>
            <div className="px-3 py-1 bg-primary/10 border border-primary/20 rounded font-mono text-xs text-primary">
              {inventoryData?.items.length || 0} ITEMS ACTIVE
            </div>
          </CardHeader>
          
          <CardContent className="pt-8">
            {!isConnected ? (
              <div className="text-center py-16 text-muted-foreground flex flex-col items-center">
                <ShieldAlert className="w-12 h-12 mb-4 opacity-20" />
                <p className="font-mono">NO CONNECTION FOUND</p>
              </div>
            ) : (
              <div className="max-w-2xl mx-auto space-y-8">
                
                {/* Main Inventory */}
                <div className="bg-[#1c1c1c] p-4 rounded-xl border-4 border-[#333] shadow-2xl mx-auto w-max">
                  <div className="grid grid-cols-9 gap-1">
                    {slots.map((item, i) => (
                      <InventorySlot key={`inv-${i}`} item={item} />
                    ))}
                  </div>
                </div>

                {/* Hotbar */}
                <div className="bg-[#1c1c1c] p-4 rounded-xl border-4 border-[#333] shadow-2xl mx-auto w-max relative">
                  <div className="absolute -top-6 left-0 text-xs font-mono text-muted-foreground uppercase">Hotbar Equipment</div>
                  <div className="grid grid-cols-9 gap-1">
                    {hotbar.map((item, i) => (
                      <InventorySlot key={`hot-${i}`} item={item} />
                    ))}
                  </div>
                </div>

                {/* List View fallback/detail */}
                <div className="mt-12">
                   <h3 className="text-sm font-mono text-muted-foreground uppercase mb-4 flex items-center gap-2">
                     <Package className="w-4 h-4" /> Item Log
                   </h3>
                   <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                     {inventoryData?.items.map((item, i) => (
                       <div key={i} className="bg-secondary/30 border border-border p-2 rounded flex justify-between items-center text-sm font-mono">
                         <span className="text-foreground truncate">{item.name.replace(/_/g, ' ')}</span>
                         <span className="text-primary bg-primary/10 px-2 py-0.5 rounded">x{item.count}</span>
                       </div>
                     ))}
                     {inventoryData?.items.length === 0 && (
                       <div className="col-span-full text-center text-muted-foreground italic p-4">Inventory is empty</div>
                     )}
                   </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}

function InventorySlot({ item }: { item: any }) {
  return (
    <div className="w-12 h-12 bg-[#8b8b8b] border-2 border-t-[#373737] border-l-[#373737] border-b-[#ffffff] border-r-[#ffffff] relative flex items-center justify-center hover:bg-[#a0a0a0] transition-colors cursor-pointer group">
      {item && (
        <>
          {/* Minecraft item sprites are hard to get dynamically without a big atlas, using text/icons for tech aesthetic */}
          <Package className="w-6 h-6 text-[#222] opacity-80" />
          <div className="absolute bottom-0 right-0.5 font-mono text-xs font-bold text-white drop-shadow-[1px_1px_0_rgba(0,0,0,1)]">
            {item.count > 1 ? item.count : ''}
          </div>
          
          {/* Tooltip */}
          <div className="absolute z-50 invisible group-hover:visible bottom-full left-1/2 -translate-x-1/2 mb-2 w-max bg-black/90 border-2 border-[#551a8b] p-1.5 rounded text-white font-mono text-xs shadow-xl pointer-events-none">
            {item.name.replace(/_/g, ' ')}
            <div className="text-gray-400 mt-1">Count: {item.count}</div>
          </div>
        </>
      )}
    </div>
  );
}
