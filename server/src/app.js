import express from "express";
import cors from "cors";

const app = express();

app.use(cors());          // dusre origin (React dev server) se requests allow
app.use(express.json());  // JSON body ko req.body mein laata hai

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

export default app;