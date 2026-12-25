import mongoose from "mongoose";

const ballSchema = new mongoose.Schema({
  matchId: String,
  seq: Number,      // hamesha badhta hai, kabhi reset nahi
  game: Number,     // demo match ka kaunsa loop
  innings: Number,
  score: Object,
  over: Number,     // 1 se 20
  ball: Number,     // over mein legal ball number
  batter: String,
  bowler: String,
  runs: Number,     // extra run bhi isi mein
  commentary: String,
  extra: { type: String, enum: ["wide", "noball", null], default: null },
  legal: Boolean,
  wicket: Boolean,
});

ballSchema.index({ matchId: 1, seq: 1 }, { unique: true });

export default mongoose.model("Ball", ballSchema);