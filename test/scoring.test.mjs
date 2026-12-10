// Scoring by match size, L/T shapes and combos.
import assert from "node:assert/strict";
import { matchPoints, comboMultiplier, groupsOf, MATCH_POINTS } from "../src/js/match3.js";
import { LEVELS } from "../src/js/levels.js";

let passed = 0;
const test = (name, fn) => { fn(); passed++; console.log("ok -", name); };

test("bigger matches are worth much more: 3 = 100, 4 = 260, 5 = 520, 6 = 720", () => {
  assert.equal(matchPoints(3), 100);
  assert.equal(matchPoints(4), 260);
  assert.equal(matchPoints(5), 520);
  assert.equal(matchPoints(6), 720);
  assert.ok(MATCH_POINTS[4] >= 2 * MATCH_POINTS[3]);
});

test("an L or T shape adds a bonus", () => {
  assert.equal(matchPoints(5, true), 720);
});

test("combos grow by half each cascade: x1, x1.5, x2, x2.5", () => {
  assert.deepEqual([0, 1, 2, 3].map(comboMultiplier), [1, 1.5, 2, 2.5]);
});

test("connected runs are found (groupsOf still works)", () => {
  const mk = (type, id) => ({ type, id, special: null });
  const grid = Array.from({ length: 3 }, (_, r) => Array.from({ length: 3 }, (_, c) => mk((r + c) % 3 + 1, r * 3 + c)));
  grid[0][0] = mk(0, 100); grid[0][1] = mk(0, 101); grid[0][2] = mk(0, 102);
  assert.ok(groupsOf(grid).some((g) => g.cells.length === 3));
});

test("level curve: same 10-step curve in every kingdom, level 1 is 11 moves / 1000 points", () => {
  const l1 = LEVELS.find((l) => l.id === "k-angles-1");
  assert.equal(l1.moves, 11);
  assert.equal(l1.goal.target, 1000);
  const byN = {};
  for (const l of LEVELS) (byN[l.n] ||= new Set()).add(`${l.moves}/${l.goal.target}`);
  for (const n of Object.keys(byN)) assert.equal(byN[n].size, 1, `level ${n} differs between kingdoms`);
  const targets = LEVELS.filter((l) => l.kingdom === "angles").map((l) => l.goal.target);
  for (let i = 1; i < targets.length; i++) assert.ok(targets[i] > targets[i - 1]);
});

console.log(`${passed} tests passed`);
