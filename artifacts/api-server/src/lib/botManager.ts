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
}

const MAX_LOGS = 500;

let bot: Bot | null = null;
let currentHost: string | null = null;
let currentPort: number | null = null;
let currentUsername: string | null = null;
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
  if (!bot) {
    return { connected: false };
  }

  try {
    const pos = bot.entity?.position;
    const gameModeMap: Record<number, string> = {
      0: "survival",
      1: "creative",
      2: "adventure",
      3: "spectator",
    };

    return {
      connected: true,
      username: bot.username,
      host: currentHost ?? undefined,
      port: currentPort ?? undefined,
      health: bot.health ?? undefined,
      food: bot.food ?? undefined,
      position: pos ? { x: Math.round(pos.x * 10) / 10, y: Math.round(pos.y * 10) / 10, z: Math.round(pos.z * 10) / 10 } : undefined,
      gameMode: gameModeMap[bot.game?.gameMode ?? -1] ?? "unknown",
    };
  } catch {
    return { connected: false };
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

export function connectBot(options: {
  host: string;
  port?: number;
  username: string;
  version?: string;
}): void {
  if (bot) {
    disconnectBot();
  }

  currentHost = options.host;
  currentPort = options.port ?? 25565;
  currentUsername = options.username;

  addLog("info", `Connecting to ${options.host}:${currentPort} as ${options.username}...`);

  bot = mineflayer.createBot({
    host: options.host,
    port: options.port ?? 25565,
    username: options.username,
    version: options.version || false,
    auth: "offline",
  });

  bot.on("login", () => {
    addLog("system", `Logged in as ${bot?.username}`);
  });

  bot.on("chat", (username, message) => {
    addLog("chat", message, username);
  });

  bot.on("message", (jsonMsg) => {
    const text = jsonMsg.toString();
    if (text) {
      addLog("info", text);
    }
  });

  bot.on("error", (err) => {
    addLog("error", `Error: ${err.message}`);
  });

  bot.on("end", (reason) => {
    addLog("system", `Disconnected: ${reason ?? "unknown reason"}`);
    bot = null;
    currentHost = null;
    currentPort = null;
    currentUsername = null;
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

export function disconnectBot(): void {
  if (bot) {
    try {
      bot.quit("Disconnecting");
    } catch {
      // ignore
    }
    bot = null;
    currentHost = null;
    currentPort = null;
    currentUsername = null;
    addLog("system", "Bot disconnected");
  }
}

export function isConnected(): boolean {
  return bot !== null;
}
