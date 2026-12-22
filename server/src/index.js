import "dotenv/config";               // .env ki values process.env mein
import { createServer } from "node:http";
import app from "./app.js";

const PORT = process.env.PORT || 4000; // Render apna PORT khud deta hai
const server = createServer(app);      // baad mein WebSocket isi server par lagega

server.listen(PORT, () => console.log(`Server running on port ${PORT}`));