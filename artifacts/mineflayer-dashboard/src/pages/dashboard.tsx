import { AppLayout } from "@/components/layout/AppLayout";
import { ConnectionPanel } from "@/components/dashboard/ConnectionPanel";
import { StatusCard } from "@/components/dashboard/StatusCard";
import { TerminalPanel } from "@/components/dashboard/TerminalPanel";
import { motion } from "framer-motion";

export default function Dashboard() {
  return (
    <AppLayout>
      <div className="space-y-6 pb-10">
        <div>
          <h2 className="text-3xl font-bold text-foreground flex items-center gap-3">
            System Overview
          </h2>
          <p className="text-muted-foreground font-mono mt-1">Main control interface and telemetry</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 flex flex-col gap-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <ConnectionPanel />
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="flex-1"
            >
              <StatusCard />
            </motion.div>
          </div>
          
          <div className="lg:col-span-8">
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3 }}
              className="h-full"
            >
              <TerminalPanel />
            </motion.div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
