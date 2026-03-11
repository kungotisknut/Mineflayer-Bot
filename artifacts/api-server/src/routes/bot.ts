import { Router, type IRouter } from "express";
import {
  connectBot,
  disconnectBot,
  getStatus,
  getLogs,
  getPlayers,
  getInventory,
  sendChat,
  isConnected,
  setAutoReconnect,
} from "../lib/botManager.js";

const router: IRouter = Router();

router.get("/bot/status", (_req, res) => {
  res.json(getStatus());
});

router.post("/bot/connect", (req, res) => {
  const { host, port, username, version } = req.body;

  if (!host || !username) {
    res.status(400).json({ error: "host and username are required" });
    return;
  }

  try {
    connectBot({ host, port: port ? Number(port) : undefined, username, version });
    res.json(getStatus());
  } catch (err: any) {
    res.status(400).json({ error: err.message ?? "Failed to connect" });
  }
});

router.post("/bot/disconnect", (_req, res) => {
  disconnectBot();
  res.json(getStatus());
});

router.post("/bot/chat", (req, res) => {
  const { message } = req.body;

  if (!message) {
    res.status(400).json({ error: "message is required" });
    return;
  }

  if (!isConnected()) {
    res.status(400).json({ error: "Bot is not connected" });
    return;
  }

  const success = sendChat(message);
  if (success) {
    res.json({ success: true, message: "Message sent" });
  } else {
    res.status(400).json({ error: "Failed to send message" });
  }
});

router.get("/bot/logs", (req, res) => {
  const limit = req.query.limit ? Number(req.query.limit) : 100;
  res.json({ logs: getLogs(limit) });
});

router.get("/bot/players", (_req, res) => {
  res.json({ players: getPlayers() });
});

router.get("/bot/inventory", (_req, res) => {
  res.json({ items: getInventory() });
});

router.post("/bot/auto-reconnect", (req, res) => {
  const { enabled } = req.body;
  if (typeof enabled !== "boolean") {
    res.status(400).json({ error: "enabled (boolean) is required" });
    return;
  }
  setAutoReconnect(enabled);
  res.json({ success: true, autoReconnect: enabled });
});

export default router;
