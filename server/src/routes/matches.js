import { Router } from "express";
import Ball from "../models/Ball.js";
import { inningsState } from "../scorecard.js";

const router = Router();

router.get("/", async (req, res) => {
  const last = await Ball.findOne({ matchId: "demo" }).sort({ seq: -1 }).lean();
  const balls = last
    ? await Ball.find({ matchId: "demo", game: last.game, innings: last.innings }).sort({ seq: 1 }).lean()
    : [];
  const { runs, wickets, overs, runRate } = inningsState(balls);
  res.json({
    matches: [{ id: "demo", name: "Kanpur vs Mumbai", status: "live",
      innings: last?.innings ?? 1, runs, wickets, overs, runRate }],
  });
});

router.get("/:id/balls", async (req, res) => {
  const since = Number(req.query.since) || 0;
  const balls = await Ball.find({ matchId: req.params.id, seq: { $gt: since } })
    .sort({ seq: 1 })
    .lean();
  res.json({ balls });
});

export default router;