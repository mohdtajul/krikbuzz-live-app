import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import jwt from "jsonwebtoken";
import app from "../src/app.js";

process.env.JWT_SECRET = "test-secret";
let server, base;

before(() => new Promise((done) => {
  server = app.listen(0, () => {          // 0 = koi bhi khali port
    base = `http://localhost:${server.address().port}`;
    done();
  });
}));
after(() => server.close());

const post = (path, body = {}, token) =>
  fetch(base + path, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: JSON.stringify(body),
  });

test("health", async () => {
  const res = await fetch(`${base}/api/health`);
  assert.deepEqual(await res.json(), { status: "ok" });
});

test("signup rejects missing fields", async () => {
  assert.equal((await post("/api/auth/signup")).status, 400);
});

test("prediction needs login", async () => {
  assert.equal((await post("/api/matches/demo/predictions")).status, 401);
});

test("fan cannot simulate", async () => {
  const token = jwt.sign({ id: "1", role: "fan" }, "test-secret");
  assert.equal((await post("/api/matches/demo/simulate", {}, token)).status, 403);
});