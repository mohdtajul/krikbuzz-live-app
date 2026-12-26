import { Router } from "express";
import Ball from "../models/Ball.js";
import { inningsState } from "../scorecard.js";
import Prediction from "../models/Prediction.js";
import { requireAuth } from "../middleware/auth.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { simulateBall } from "../simulator.js";

const router = Router();

router.get("/", async (req, res) => {
    const last = await Ball.findOne({ matchId: "demo" }).sort({ seq: -1 }).lean();
    const balls = last
        ? await Ball.find({ matchId: "demo", game: last.game, innings: last.innings }).sort({ seq: 1 }).lean()
        : [];
    const { runs, wickets, overs, runRate } = inningsState(balls);
    res.json({
        matches: [{
            id: "demo", name: "Kanpur vs Mumbai", status: "live", lastSeq: last?.seq ?? 0,
            innings: last?.innings ?? 1, runs, wickets, overs, runRate
        }],
    });
});

router.get("/:id/balls", async (req, res) => {
    const since = Number(req.query.since) || 0;
    const balls = await Ball.find({ matchId: req.params.id, seq: { $gt: since } })
        .sort({ seq: 1 })
        .lean();
    res.json({ balls });
});

router.post("/:id/predictions", requireAuth, async (req, res) => {
    const { innings, over, bucket } = req.body ?? {};
    const valid =
        [1, 2].includes(innings) &&
        Number.isInteger(over) && over >= 1 && over <= 20 &&
        ["0-5", "6-10", "11+"].includes(bucket);
    if (!valid) return res.status(400).json({ error: "Invalid innings, over or bucket" });

    const matchId = req.params.id;
    const last = await Ball.findOne({ matchId }).sort({ seq: -1 }).lean();
    if (!last) return res.status(404).json({ error: "Match not found" });

    const nextOver = innings === last.innings && over === last.over + 1;
    const secondInningsStart = last.innings === 1 && innings === 2 && over === 1;
    if (!nextOver && !secondInningsStart) {
        return res.status(409).json({
            error: "Predictions locked for this over",
            open: { innings: last.innings, over: last.over + 1 },
        });
    }

    try {
        await Prediction.create({
            matchId, game: last.game, userId: req.user.id, innings, over, bucket,
        });
        res.status(201).json({ innings, over, bucket });
    } catch (err) {
        if (err.code === 11000) return res.status(409).json({ error: "Already predicted" });
        throw err;
    }
});

router.get("/:id/leaderboard", async (req, res) => {
    const leaderboard = await Prediction.aggregate([
        { $match: { matchId: req.params.id, points: { $ne: null } } },
        { $group: { _id: "$userId", points: { $sum: "$points" } } }, // har user ka total
        { $sort: { points: -1, _id: 1 } },
        { $limit: 20 },
        { $lookup: { from: "users", localField: "_id", foreignField: "_id", as: "user" } },
        { $project: { _id: 0, name: { $first: "$user.name" }, points: 1 } },
    ]);
    res.json({ leaderboard });
});

router.post("/:id/simulate", requireAuth, requireRole("admin"), async (req, res) => {
    if (req.params.id !== "demo") return res.status(404).json({ error: "Match not found" });
    const ball = await simulateBall();
    if (!ball) return res.status(503).json({ error: "Simulator not ready" });
    res.json({ ball });
});

export default router;