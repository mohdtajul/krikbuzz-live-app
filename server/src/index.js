import "dotenv/config";
import { createServer } from "node:http";
import app from "./app.js";
import { connectDB } from "./db.js";

const PORT = process.env.PORT || 4000;

try {
  await connectDB();   // pehle database, phir server
  const server = createServer(app);
  server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
} catch (err) {
  console.error("Startup failed:", err.message);
  process.exit(1);
}