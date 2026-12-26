import WebSocket from "ws";

const BASE = process.argv[2] || "ws://localhost:4000";
const CLIENTS = 50;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const times = new Map(); // seq -> har client ko kab mili
let maxSeq = 0;

function connect(onBall, since) {
  const query = since === undefined ? "" : `&since=${since}`;
  const ws = new WebSocket(`${BASE}/ws?matchId=demo${query}`);
  ws.on("message", (data) => {
    const msg = JSON.parse(data);
    if (msg.type === "ball") onBall(msg.seq);
  });
  return new Promise((resolve, reject) => {
    ws.on("open", () => resolve(ws));
    ws.on("error", reject);
  });
}

// Test 1: 50 clients ko har ball
const sockets = await Promise.all(
  Array.from({ length: CLIENTS }, () =>
    connect((seq) => {
      maxSeq = Math.max(maxSeq, seq);
      if (!times.has(seq)) times.set(seq, []);
      times.get(seq).push(Date.now());
    })
  )
);
console.log(`${CLIENTS} clients connected, 30 sec wait...`);
await sleep(3000);
const start = maxSeq;
await sleep(30000);
const end = maxSeq;
await sleep(2000);
sockets.forEach((s) => s.close());

let missed = 0, worst = 0;
for (let seq = start + 1; seq <= end; seq++) {
  const t = times.get(seq) ?? [];
  missed += CLIENTS - t.length;
  if (t.length) worst = Math.max(worst, Math.max(...t) - Math.min(...t));
}
console.log(`Balls: ${end - start}, missed: ${missed}, worst spread: ${worst} ms`);

// Test 2: reconnect par missed balls
const got = [];
const first = await connect((seq) => got.push(seq));
await sleep(6000);
first.close();
await sleep(8000);
const second = await connect((seq) => got.push(seq), got.at(-1));
await sleep(5000);
second.close();

const inOrder = got.every((seq, i) => i === 0 || seq === got[i - 1] + 1);
console.log(`Reconnect: ${got.length} balls, no gap or duplicate: ${inOrder}`);
process.exit(0);