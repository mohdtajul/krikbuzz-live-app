import Ball from "./models/Ball.js";
import { askLLM } from "./llm.js";
import { sendToRoom, viewerCount } from "./hub.js";

let batch = [];

const RULES =
  "You are a cricket commentator. For each ball write one short line using only its data. " +
  "Do not mention scores, totals or any number except that ball's runs. " +
  'Reply with only JSON like {"<seq>": "line"}.';

function fallback(b) {
  if (b.wicket) return `OUT! ${b.bowler} gets ${b.batter}.`;
  if (b.extra) return `${b.extra} from ${b.bowler}.`;
  return `${b.batter} takes ${b.runs} off ${b.bowler}.`;
}

// AI ne koi galat number to nahi likha?
function grounded(line, b) {
  if (typeof line !== "string") return false;
  const rest = line.replaceAll(b.batter, "").replaceAll(b.bowler, "");
  return (rest.match(/\d+/g) ?? []).every((n) => Number(n) === b.runs);
}

async function writeLines(balls) {
  let lines = {};
  if (viewerCount("demo") > 0) {
    try {
      const data = balls.map(({ seq, batter, bowler, runs, extra, wicket }) =>
        ({ seq, batter, bowler, runs, extra, wicket }));
      lines = JSON.parse(await askLLM(RULES, JSON.stringify(data), "openai/gpt-oss-120b"));
    } catch (err) {
      console.error("Commentary:", err.message);
    }
  }
  for (const b of balls) {
    const text = grounded(lines?.[b.seq], b) ? lines[b.seq] : fallback(b);
    await Ball.updateOne({ _id: b._id }, { commentary: text });
    sendToRoom(b.matchId, { type: "commentary", seq: b.seq, text });
  }
}

export function addCommentary(ball) {
  batch.push(ball);
  if (batch.length < 6) return;
  const balls = batch;
  batch = [];
  writeLines(balls).catch((err) => console.error("Commentary:", err.message));
}