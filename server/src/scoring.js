import Ball from "./models/Ball.js";
import Prediction from "./models/Prediction.js";

const BUCKETS = ["0-5", "6-10", "11+"];
const bucketOf = (runs) => (runs <= 5 ? 0 : runs <= 10 ? 1 : 2);

export function pointsFor(guess, runs) {
  const gap = Math.abs(BUCKETS.indexOf(guess) - bucketOf(runs));
  return gap === 0 ? 10 : gap === 1 ? 3 : 0;
}

// kya ye prediction wala over khatam ho chuka hai?
function isOver(p, b) {
  if (p.game !== b.game) return p.game < b.game;
  if (p.innings !== b.innings) return p.innings < b.innings;
  if (p.over !== b.over) return p.over < b.over;
  return b.legal && b.ball === 6;
}

export async function scorePredictions(ball) {
  const pending = await Prediction.find({ matchId: ball.matchId, points: null });

  for (const p of pending.filter((x) => isOver(x, ball))) {
    const { matchId, game, innings, over } = p;
    const balls = await Ball.find({ matchId, game, innings, over }).lean();
    const runs = balls.reduce((sum, b) => sum + b.runs, 0);
    p.points = balls.length ? pointsFor(p.bucket, runs) : 0; // over khela hi nahi
    await p.save();
  }
}