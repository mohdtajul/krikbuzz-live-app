import express from "express";
import cors from "cors";

import authRoutes from "./routes/auth.js";
import matchRoutes from "./routes/matches.js";


const app = express();

app.use(cors());          // dusre origin (React dev server) se requests allow
app.use(express.json());  // JSON body ko req.body mein laata hai

app.use("/api/auth", authRoutes);
app.use("/api/matches", matchRoutes);   // auth route ke neeche

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

export default app;