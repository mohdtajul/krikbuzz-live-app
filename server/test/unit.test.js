import { test } from "node:test";
import assert from "node:assert/strict";
import { inningsState } from "../src/scorecard.js";
import { pointsFor } from "../src/scoring.js";
import { matchFacts } from "../src/stats.js";

const ball = (extra = {}) => ({
  innings: 1, batter: "A", bowler: "X", runs: 0, legal: true, wicket: false, extra: null, ...extra,
});
const balls = [
  ball({ runs: 1 }),
  ball({ runs: 1, extra: "wide", legal: false }),
  ball({ runs: 4 }),
  ball({ wicket: true }),
];

test("wide is not counted as a legal ball", () => {
  const s = inningsState(balls);
  assert.equal(s.runs, 6);
  assert.equal(s.wickets, 1);
  assert.equal(s.overs, "0.3");
  assert.equal(s.runRate, 12);
});

test("prediction points", () => {
  assert.equal(pointsFor("6-10", 8), 10);
  assert.equal(pointsFor("0-5", 8), 3);
  assert.equal(pointsFor("11+", 3), 0);
});

test("top scorer comes from stored balls", () => {
  assert.deepEqual(matchFacts(balls).innings[0].topScorer, { name: "A", runs: 5 });
});