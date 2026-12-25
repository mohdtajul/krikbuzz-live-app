import "dotenv/config";
import { createServer } from "node:http";
import app from "./app.js";
import { connectDB } from "./db.js";

import { startSimulator } from "./simulator.js";
import { initHub, broadcast } from "./hub.js";
import { scorePredictions } from "./scoring.js";
import { addCommentary } from "./commentary.js";


const PORT = process.env.PORT || 4000;

try {
    await connectDB();   // pehle database, phir server
    const server = createServer(app);
    server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
    initHub(server);
    await startSimulator((ball) => {
        addCommentary(ball);
        broadcast("demo", ball);
        scorePredictions(ball).catch((err) => console.error("Scoring:", err.message));
    });
} catch (err) {
    console.error("Startup failed:", err.message);
    process.exit(1);
}