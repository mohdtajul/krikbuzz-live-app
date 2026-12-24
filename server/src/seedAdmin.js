import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { connectDB } from "./db.js";
import User from "./models/User.js";

await connectDB();
const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 10);
await User.findOneAndUpdate(
    { email: ADMIN_EMAIL },
    { name: "Admin", passwordHash, role: "admin" },
    { upsert: true }
);
console.log("Admin ready");
await mongoose.disconnect();