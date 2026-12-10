// Score = number of candies that vanish from the board (1 point each), no bonuses.
import assert from "node:assert/strict";
import * as M from "../src/js/match3.js";
import { LEVELS } from "../src/js/levels.js";

let passed = 0;
const test = (name, fn) => { fn(); passed++; console.log("ok -", name); };
const lv = LEVELS.find((l) => l.id === "k-angles-1");

function allMoves(st) {
  const out = [];
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) for (const [r2, c2] of [[r, c + 1], [r + 1, c]]) {
    if (r2 >= 8 || c2 >= 8) continue;
    const t = M.trySwap(st, r, c, r2, c2);
    if (t.ok) out.push(t);
  }
  return out;
}

test("every swap: score gained = candies cleared in all its phases", () => {
  let checked = 0;
  for (let s = 1; s <= 60; s++) {
    let st = M.createState(lv, s * 7919 + 1);
    for (let k = 0; k < 6 && st.status === "playing"; k++) {
      const ms = allMoves(st);
      if (!ms.length) break;
      const pick = ms[(s + k) % ms.length];
      const cleared = pick.phases.reduce((n, p) => n + p.clearIds.length, 0);
      assert.equal(pick.state.score - st.score, cleared);
      assert.equal(pick.phases.reduce((n, p) => n + p.gain, 0), cleared);
      st = pick.state;
      checked++;
    }
  }
  assert.ok(checked > 100);
});

test("a plain 3-match scores 3; no leftover-move bonus is added on a win", () => {
  let plain = 0;
  for (let s = 1; s <= 80 && plain < 5; s++) {
    const st = M.createState(lv, s * 31 + 7);
    for (const t of allMoves(st)) {
      if (t.phases.length === 1 && t.phases[0].clearIds.length === 3) { assert.equal(t.state.score - st.score, 3); plain++; }
    }
  }
  assert.ok(plain > 0);
  const easy = { ...lv, moves: 13, goal: { type: "score", target: 3 } };
  for (let s = 1; s <= 40; s++) {
    const st = M.createState(easy, s * 17 + 1);
    const win = allMoves(st).find((t) => t.state.status === "won");
    if (win) { assert.equal(win.state.bonus, 0); assert.equal(win.state.score, win.phases.reduce((n, p) => n + p.clearIds.length, 0)); return; }
  }
  assert.fail("no win found");
});

test("power-ups: bomb clears up to 9 (3x3), line clears a row + column, and each candy counts 1", () => {
  const st = M.createState(lv, 5);
  assert.equal(M.cellsInBurst(st, 4, 4, "bomb").length, 9);
  assert.equal(M.cellsInBurst(st, 0, 0, "bomb").length, 4);
  assert.equal(new Set(M.cellsInBurst(st, 3, 3, "line")).size, 15);
  const before = st.score;
  const ids = M.cellsInBurst(st, 4, 4, "bomb");
  const res = M.clearCells(st, ids);
  const cleared = res.phases[0].clearIds.length;
  assert.equal(cleared, 9);
  assert.ok(res.state.score - before >= 9);
  assert.equal(res.state.score - before, res.phases.reduce((n, p) => n + p.clearIds.length, 0));
});

test("level curve: same 10-step curve in every kingdom; level 1 is 13 moves / 50 candies", () => {
  assert.equal(lv.moves, 13);
  assert.equal(lv.goal.target, 50);
  assert.match(lv.goal.label, /candies/);
  const byN = {};
  for (const l of LEVELS) (byN[l.n] ||= new Set()).add(`${l.moves}/${l.goal.target}`);
  for (const n of Object.keys(byN)) assert.equal(byN[n].size, 1, `level ${n} differs between kingdoms`);
  const targets = LEVELS.filter((l) => l.kingdom === "angles").map((l) => l.goal.target);
  for (let i = 1; i < targets.length; i++) assert.ok(targets[i] > targets[i - 1]);
});

console.log(`${passed} tests passed`);
