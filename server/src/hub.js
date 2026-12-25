import { WebSocketServer, WebSocket } from "ws";
import Ball from "./models/Ball.js";

const rooms = new Map(); // matchId -> Set of clients

// purani ya duplicate ball dobara nahi bhejta
function deliver(ws, { _id, __v, ...ball }) {
    if (ws.readyState !== WebSocket.OPEN || ball.seq <= ws.lastSeq) return;
    ws.lastSeq = ball.seq;
    ws.send(JSON.stringify({ type: "ball", ...ball }));
}

export function broadcast(matchId, ball) {
    for (const ws of rooms.get(matchId) ?? []) {
        if (ws.queue) ws.queue.push(ball); // replay chal raha hai, line mein lagao
        else deliver(ws, ball);
    }
}

export function sendToRoom(matchId, message) {
    for (const ws of rooms.get(matchId) ?? []) {
        if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(message));
    }
}

export function initHub(server) {
    const wss = new WebSocketServer({ server, path: "/ws" });

    wss.on("connection", async (ws, req) => {
        const params = new URL(req.url, "http://localhost").searchParams;
        const matchId = params.get("matchId");
        const since = params.get("since");
        if (!matchId) return ws.close(1008, "matchId required");

        ws.isAlive = true;
        ws.lastSeq = Number(since) || 0;
        ws.queue = since === null ? null : [];
        ws.on("pong", () => (ws.isAlive = true));
        ws.on("error", (err) => console.error("WS:", err.message));
        ws.on("close", () => rooms.get(matchId)?.delete(ws));

        if (!rooms.has(matchId)) rooms.set(matchId, new Set());
        rooms.get(matchId).add(ws);
        if (!ws.queue) return;

        try {
            const missed = await Ball.find({ matchId, seq: { $gt: ws.lastSeq } }).sort({ seq: 1 }).lean();
            [...missed, ...ws.queue].forEach((b) => deliver(ws, b));
            ws.queue = null;
        } catch {
            ws.close(1011, "Replay failed");
        }
    });

    // har 30 sec: jo client jawab nahi deta, use hatao
    setInterval(() => {
        for (const ws of wss.clients) {
            if (!ws.isAlive) { ws.terminate(); continue; }
            ws.isAlive = false;
            ws.ping();
        }
    }, 30000);
}

export const viewerCount = (matchId) => rooms.get(matchId)?.size ?? 0;