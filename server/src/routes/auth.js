import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const router = Router();

function authResponse(user) {
  const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: "7d" });
  return { token, user: { id: user.id, email: user.email, name: user.name, role: user.role } };
}

router.post("/signup", async (req, res) => {
  const { email, password, name } = req.body ?? {};
  const valid = [email, password, name].every((v) => typeof v === "string" && v.trim());
  if (!valid || password.length < 6) {
    return res.status(400).json({ error: "Name, email and password (min 6) required" });
  }
  try {
    const passwordHash = await bcrypt.hash(password, 10);
    // role body se nahi lete, warna koi bhi admin ban jayega
    const user = await User.create({ email, name, passwordHash });
    res.status(201).json(authResponse(user));
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ error: "Email already registered" });
    throw err;
  }
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body ?? {};
  if (typeof email !== "string" || typeof password !== "string") {
    return res.status(400).json({ error: "Email and password required" });
  }
  const user = await User.findOne({ email: email.toLowerCase().trim() });
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return res.status(401).json({ error: "Wrong email or password" });
  }
  res.json(authResponse(user));
});

export default router;