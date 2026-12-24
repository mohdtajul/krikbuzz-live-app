import mongoose from "mongoose";

const predictionSchema = new mongoose.Schema({
  matchId: String,
  game: Number,      // demo match ka kaunsa loop
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  innings: Number,
  over: Number,
  bucket: { type: String, enum: ["0-5", "6-10", "11+"], required: true },
  points: { type: Number, default: null }, // null = abhi score nahi hua
});

// ek fan, ek over, ek prediction
predictionSchema.index(
  { matchId: 1, game: 1, userId: 1, innings: 1, over: 1 },
  { unique: true }
);

export default mongoose.model("Prediction", predictionSchema);