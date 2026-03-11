import mineflayer, { Bot } from "mineflayer";

export interface BotLog {
  timestamp: string;
  type: "chat" | "system" | "error" | "info";
  message: string;
  username?: string;
}

export interface BotStatus {
  connected: boolean;
  username?: string;
  host?: string;
  port?: number;
  health?: number;
  food?: number;
  position?: { x: number; y: number; z: number };
  gameMode?: string;
  autoReconnect?: boolean;
  reconnectAttempt?: number;
}

const MAX_LOGS = 500;
const RECONNECT_DELAYS = [3000, 5000, 10000, 15000, 30000]; // ms, capped at last value

let bot: Bot | null = null;
let lastOptions: { host: string; port: number; username: string; version?: string } | null = null;
let manualDisconnect = false;
let autoReconnectEnabled = true;
let reconnectAttempt = 0;
let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
let logs: BotLog[] = [];

function addLog(type: BotLog["type"], message: string, username?: string) {
  logs.push({
    timestamp: new Date().toISOString(),
    type,
    message,
    username,
  });
  if (logs.length > MAX_LOGS) {
    logs = logs.slice(logs.length - MAX_LOGS);
  }
}

export function getLogs(limit = 100): BotLog[] {
  return logs.slice(-limit);
}

export function getStatus(): BotStatus {
  const base: BotStatus = {
    connected: false,
    autoReconnect: autoReconnectEnabled,
    reconnectAttempt,
  };

  if (lastOptions) {
    base.host = lastOptions.host;
    base.port = lastOptions.port;
    base.username = lastOptions.username;
  }

  if (!bot) return base;

  try {
    const pos = bot.entity?.position;
    const gameModeMap: Record<number, string> = {
      0: "survival",
      1: "creative",
      2: "adventure",
      3: "spectator",
    };

    return {
      ...base,
      connected: true,
      username: bot.username,
      health: bot.health ?? undefined,
      food: bot.food ?? undefined,
      position: pos
        ? {
            x: Math.round(pos.x * 10) / 10,
            y: Math.round(pos.y * 10) / 10,
            z: Math.round(pos.z * 10) / 10,
          }
        : undefined,
      gameMode: gameModeMap[bot.game?.gameMode ?? -1] ?? "unknown",
    };
  } catch {
    return base;
  }
}

export function getPlayers() {
  if (!bot) return [];
  return Object.values(bot.players ?? {}).map((p) => ({
    username: p.username,
    ping: p.ping ?? 0,
  }));
}

export function getInventory() {
  if (!bot) return [];
  const items = bot.inventory?.items() ?? [];
  return items.map((item) => ({
    name: item.name,
    count: item.count,
    slot: item.slot,
  }));
}

export function sendChat(message: string): boolean {
  if (!bot) return false;
  try {
    bot.chat(message);
    addLog("chat", message, bot.username);
    return true;
  } catch {
    return false;
  }
}

export function setAutoReconnect(enabled: boolean): void {
  autoReconnectEnabled = enabled;
  if (!enabled && reconnectTimer) {
    clearTimeout(reconnectTimer);
    reconnectTimer = null;
    addLog("system", "Auto-reconnect disabled");
  } else if (enabled) {
    addLog("system", "Auto-reconnect enabled");
  }
}

function scheduleReconnect(): void {
  if (!autoReconnectEnabled || !lastOptions || manualDisconnect) return;

  const delay = RECONNECT_DELAYS[Math.min(reconnectAttempt, RECONNECT_DELAYS.length - 1)];
  reconnectAttempt++;
  addLog("system", `Reconnecting in ${delay / 1000}s... (attempt ${reconnectAttempt})`);

  reconnectTimer = setTimeout(() => {
    reconnectTimer = null;
    if (!autoReconnectEnabled || !lastOptions || manualDisconnect) return;
    addLog("info", `Attempting reconnect #${reconnectAttempt}...`);
    spawnBot(lastOptions);
  }, delay);
}

function spawnBot(options: { host: string; port: number; username: string; version?: string }): void {
  if (bot) {
    try { bot.quit("Reconnecting"); } catch { /* ignore */ }
    bot = null;
  }

  addLog("info", `Connecting to ${options.host}:${options.port} as ${options.username}...`);

  try {
    bot = mineflayer.createBot({
      host: options.host,
      port: options.port,
      username: options.username,
      version: options.version || false,
      auth: "offline",
    });
  } catch (err: any) {
    addLog("error", `Failed to create bot: ${err.message}`);
    scheduleReconnect();
    return;
  }

  bot.on("login", () => {
    reconnectAttempt = 0;
    addLog("system", `Logged in as ${bot?.username}`);
  });

  bot.on("chat", (username, message) => {
    addLog("chat", message, username);
  });

  bot.on("message", (jsonMsg) => {
    const text = jsonMsg.toString();
    if (text) addLog("info", text);
  });

  bot.on("error", (err) => {
    addLog("error", `Error: ${err.message}`);
  });

  bot.on("end", (reason) => {
    addLog("system", `Disconnected: ${reason ?? "unknown reason"}`);
    bot = null;
    if (!manualDisconnect) {
      scheduleReconnect();
    }
  });

  bot.on("kicked", (reason) => {
    addLog("error", `Kicked: ${reason}`);
  });

  bot.on("death", () => {
    addLog("system", "Bot died");
  });

  bot.on("health", () => {
    if (bot && (bot.health ?? 20) <= 5) {
      addLog("system", `Low health: ${bot.health?.toFixed(1)}`);
    }
  });

  bot.on("playerJoined", (player) => {
    addLog("system", `${player.username} joined`);
  });

  bot.on("playerLeft", (player) => {
    addLog("system", `${player.username} left`);
  });
}

export function connectBot(options: {
  host: string;
  port?: number;
  username: string;
  version?: string;
}): void {
  // Cancel any pending reconnect
  if (reconnectTimer) {
    clearTimeout(reconnectTimer);
    reconnectTimer = null;
  }

  manualDisconnect = false;
  reconnectAttempt = 0;

  lastOptions = {
    host: options.host,
    port: options.port ?? 25565,
    username: options.username,
    version: options.version,
  };

  spawnBot(lastOptions);
}

export function disconnectBot(): void {
  manualDisconnect = true;

  if (reconnectTimer) {
    clearTimeout(reconnectTimer);
    reconnectTimer = null;
  }

  if (bot) {
    try { bot.quit("Disconnecting"); } catch { /* ignore */ }
    bot = null;
  }

  addLog("system", "Bot disconnected manually");
}

export function isConnected(): boolean {
  return bot !== null;
}
