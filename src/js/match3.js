export const ROWS = 8;
export const COLS = 8;
export const CANDY_TYPES = 6;

export function Rng(seed) {
  this.s = (seed >>> 0) || 123456789;
}

Rng.prototype.next = function next() {
  this.s = (Math.imul(this.s, 1664525) + 1013904223) >>> 0;
  return this.s / 4294967296;
};

Rng.prototype.int = function int(n) {
  return Math.floor(this.next() * n);
};

Rng.prototype.clone = function clone() {
  const copy = new Rng(1);
  copy.s = this.s;
  return copy;
};

function cloneGrid(grid) {
  return grid.map((row) => row.map((cell) => ({ ...cell })));
}

export function cloneState(state) {
  return {
    rows: state.rows,
    cols: state.cols,
    grid: cloneGrid(state.grid),
    score: state.score,
    bonus: state.bonus,
    movesLeft: state.movesLeft,
    goal: { ...state.goal },
    status: state.status,
    nextId: state.nextId,
    rng: state.rng.clone(),
  };
}

function findPos(grid, id) {
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[0].length; c++) {
      if (grid[r][c].id === id) return { r, c };
    }
  }
  return null;
}

function sameType(cell, type) {
  return Boolean(cell && cell.type === type);
}

function avoids(grid, r, c, type) {
  const left = c >= 2 && sameType(grid[r][c - 1], type) && sameType(grid[r][c - 2], type);
  const up = r >= 2 && sameType(grid[r - 1]?.[c], type) && sameType(grid[r - 2]?.[c], type);
  const down = r + 2 < grid.length && sameType(grid[r + 1]?.[c], type) && sameType(grid[r + 2]?.[c], type);
  return !left && !up && !down;
}

function makeCell(state, r, c) {
  let type = state.rng.int(CANDY_TYPES);
  for (let attempt = 0; attempt < 8; attempt++) {
    if (avoids(state.grid, r, c, type)) break;
    type = state.rng.int(CANDY_TYPES);
  }
  const cell = { id: state.nextId++, type, special: null };
  return cell;
}

export function groupsOf(grid) {
  const rows = grid.length;
  const cols = grid[0].length;
  const groups = [];
  for (let r = 0; r < rows; r++) {
    let run = [grid[r][0]];
    for (let c = 1; c <= cols; c++) {
      const cell = c < cols ? grid[r][c] : null;
      if (cell && cell.type === run[0].type) run.push(cell);
      else {
        if (run.length >= 3) groups.push({ dir: "h", cells: run });
        run = cell ? [cell] : [];
      }
    }
  }
  for (let c = 0; c < cols; c++) {
    let run = [grid[0][c]];
    for (let r = 1; r <= rows; r++) {
      const cell = r < rows ? grid[r][c] : null;
      if (cell && cell.type === run[0].type) run.push(cell);
      else {
        if (run.length >= 3) groups.push({ dir: "v", cells: run });
        run = cell ? [cell] : [];
      }
    }
  }
  return groups;
}

export function specialFromGroups(groups, preferId, blocked) {
  const byId = new Map();
  for (const group of groups) {
    for (const cell of group.cells) {
      if (blocked && blocked.has(cell.id)) continue;
      const info = byId.get(cell.id) || { cell, groups: [] };
      info.groups.push(group);
      byId.set(cell.id, info);
    }
  }
  let best = null;
  for (const info of byId.values()) {
    const straight5 = info.groups.some((g) => g.cells.length >= 5);
    const twoDirs = new Set(info.groups.map((g) => g.dir)).size >= 2;
    const straight4 = info.groups.find((g) => g.cells.length === 4);
    let kind = null;
    if (straight5) kind = "color";
    else if (twoDirs && info.groups.reduce((n, g) => n + g.cells.length, 0) >= 5) kind = "bomb";
    else if (straight4) kind = straight4.dir === "h" ? "h" : "v";
    if (!kind) continue;
    const rank = kind === "color" ? 3 : kind === "bomb" ? 2 : 1;
    const prefer = info.cell.id === preferId ? 1 : 0;
    if (!best || rank > best.rank || (rank === best.rank && prefer > best.prefer)) {
      best = { cell: info.cell, kind, rank, prefer };
    }
  }
  return best;
}

function effectCells(grid, r, c, otherType) {
  const cell = grid[r][c];
  const out = [];
  const rows = grid.length;
  const cols = grid[0].length;
  if (cell.special === "h") {
    for (let cc = 0; cc < cols; cc++) out.push(grid[r][cc]);
  } else if (cell.special === "v") {
    for (let rr = 0; rr < rows; rr++) out.push(grid[rr][c]);
  } else if (cell.special === "bomb") {
    for (let rr = r - 1; rr <= r + 1; rr++) {
      for (let cc = c - 1; cc <= c + 1; cc++) {
        if (rr >= 0 && cc >= 0 && rr < rows && cc < cols) out.push(grid[rr][cc]);
      }
    }
  } else if (cell.special === "color") {
    const type = otherType == null ? cell.type : otherType;
    for (let rr = 0; rr < rows; rr++) {
      for (let cc = 0; cc < cols; cc++) if (grid[rr][cc].type === type) out.push(grid[rr][cc]);
    }
    out.push(cell);
  }
  return out;
}

function eraseAndFall(state, clearIds) {
  const remove = new Set(clearIds);
  const rows = state.rows;
  const cols = state.cols;
  for (let c = 0; c < cols; c++) {
    const stay = [];
    for (let r = rows - 1; r >= 0; r--) {
      if (!remove.has(state.grid[r][c].id)) stay.push(state.grid[r][c]);
    }
    for (let r = rows - 1; r >= 0; r--) {
      if (stay.length) state.grid[r][c] = stay.shift();
      else state.grid[r][c] = makeCell(state, r, c);
    }
  }
}

// Scoring by match size. Bigger matches and L/T shapes are worth much more than a plain 3.
export const MATCH_POINTS = { 3: 100, 4: 260, 5: 520 };
export const SHAPE_BONUS = 200; // L or T shape
export const EXTRA_CANDY_POINTS = 20; // each candy cleared by a special, beyond the matched ones
export const SPAWN_BONUS = 50; // a new special candy appears
export const WIN_BONUS_PER_MOVE = 20; // leftover moves when the level is won

export function matchPoints(size, lShape = false) {
  let points;
  if (size >= 6) points = MATCH_POINTS[5] + (size - 5) * 200;
  else points = MATCH_POINTS[Math.max(3, size)];
  return points + (lShape ? SHAPE_BONUS : 0);
}

// Combo multiplier: the first clear of a move is x1, the next cascade x2, then x3...
export function comboMultiplier(chain) {
  return 1 + chain * 0.5;
}

// Splits the matched candies into connected shapes (a horizontal and a vertical run that share a candy form an L or T).
function shapesOf(groups) {
  const parent = groups.map((_, i) => i);
  const find = (i) => { while (parent[i] !== i) { parent[i] = parent[parent[i]]; i = parent[i]; } return i; };
  const owner = new Map();
  groups.forEach((group, i) => {
    for (const cell of group.cells) {
      if (owner.has(cell.id)) parent[find(i)] = find(owner.get(cell.id));
      else owner.set(cell.id, i);
    }
  });
  const shapes = new Map();
  groups.forEach((group, i) => {
    const root = find(i);
    const shape = shapes.get(root) || { ids: new Set(), dirs: new Set() };
    group.cells.forEach((cell) => shape.ids.add(cell.id));
    shape.dirs.add(group.dir);
    shapes.set(root, shape);
  });
  return [...shapes.values()];
}

// Points for one clear: matched shapes by size, plus a small amount for candies a special blew up.

function clearPoints(groups, clearIds, chain) {
  let points = 0;
  const matched = new Set();
  for (const shape of shapesOf(groups)) {
    points += matchPoints(shape.ids.size, shape.dirs.size >= 2);
    shape.ids.forEach((id) => matched.add(id));
  }
  const extra = clearIds.filter((id) => !matched.has(id)).length;
  points += extra * EXTRA_CANDY_POINTS;
  return Math.round(points * comboMultiplier(chain));
}

// Points for a clear with no match behind it (a tapped special or a quiz power-up).
function blastPoints(count, chain) {
  return Math.round(count * EXTRA_CANDY_POINTS * comboMultiplier(chain));
}

function goalReached(state) {
  if (state.goal.type === "clear") return state.goal.have >= state.goal.target;
  return state.score >= state.goal.target;
}

function finishIfNeeded(state) {
  if (state.status !== "playing") return;
  if (goalReached(state)) {
    state.bonus = state.movesLeft * WIN_BONUS_PER_MOVE;
    state.score += state.bonus;
    state.status = "won";
    return;
  }
  if (state.movesLeft <= 0) state.status = "lost";
}

function resolveLoops(state, phases, preferId) {
  let guard = 0;
  while (guard++ < 24 && state.status === "playing") {
    const groups = groupsOf(state.grid);
    if (!groups.length) break;
    const matched = [];
    const seen = new Set();
    for (const group of groups) {
      for (const cell of group.cells) {
        if (!seen.has(cell.id)) {
          seen.add(cell.id);
          matched.push(cell);
        }
      }
    }
    const activating = matched.filter((cell) => cell.special);
    const clear = new Set(matched.map((cell) => cell.id));
    for (const cell of activating) {
      const pos = findPos(state.grid, cell.id);
      for (const hit of effectCells(state.grid, pos.r, pos.c, cell.type)) clear.add(hit.id);
    }
    const blocked = new Set(activating.map((cell) => cell.id));
    const made = specialFromGroups(groups, preferId, blocked);
    let spawnId = null;
    if (made && clear.has(made.cell.id)) {
      clear.delete(made.cell.id);
      made.cell.special = made.kind;
      spawnId = made.cell.id;
    }
    if (state.goal.type === "clear") {
      for (const id of clear) {
        const pos = findPos(state.grid, id);
        if (pos && state.grid[pos.r][pos.c].type === state.goal.candy) state.goal.have += 1;
      }
    }
    const gain = clearPoints(groups, [...clear], phases.length) + (spawnId ? SPAWN_BONUS : 0);
    state.score += gain;
    const clearIds = [...clear];
    eraseAndFall(state, clearIds);
    phases.push({ clearIds, spawnId, gain, grid: cloneGrid(state.grid) });
    preferId = null;
    if (goalReached(state)) break;
  }
}

function activateSpecials(state, cells, otherType, phases) {
  const clear = new Set();
  for (const cell of cells) {
    const pos = findPos(state.grid, cell.id);
    if (!pos) continue;
    const kind = state.grid[pos.r][pos.c].special;
    const target = kind === "color" ? otherType : state.grid[pos.r][pos.c].type;
    for (const hit of effectCells(state.grid, pos.r, pos.c, target)) clear.add(hit.id);
    clear.add(cell.id);
  }
  if (!clear.size) return;
  if (state.goal.type === "clear") {
    for (const id of clear) {
      const pos = findPos(state.grid, id);
      if (pos && state.grid[pos.r][pos.c].type === state.goal.candy) state.goal.have += 1;
    }
  }
  const gain = blastPoints(clear.size, phases.length);
  state.score += gain;
  const clearIds = [...clear];
  eraseAndFall(state, clearIds);
  phases.push({ clearIds, spawnId: null, gain, grid: cloneGrid(state.grid) });
}

export function createState(level, seed = 1) {
  const state = {
    rows: ROWS,
    cols: COLS,
    grid: [],
    score: 0,
    bonus: 0,
    movesLeft: level.moves,
    goal: { type: level.goal.type, target: level.goal.target, candy: level.goal.candy ?? null, have: 0 },
    status: "playing",
    nextId: 1,
    rng: new Rng(seed),
  };
  for (let attempt = 0; attempt < 30; attempt++) {
    state.grid = Array.from({ length: ROWS }, () => Array(COLS));
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) state.grid[r][c] = makeCell(state, r, c);
    }
    if (!groupsOf(state.grid).length && hint(state)) return state;
  }
  return state;
}

function adjacent(r1, c1, r2, c2) {
  return Math.abs(r1 - r2) + Math.abs(c1 - c2) === 1;
}

export function trySwap(state, r1, c1, r2, c2) {
  if (state.status !== "playing") return { ok: false, state, reason: "done" };
  if (!adjacent(r1, c1, r2, c2)) return { ok: false, state, reason: "far" };
  const next = cloneState(state);
  const a = next.grid[r1][c1];
  const b = next.grid[r2][c2];
  next.grid[r1][c1] = b;
  next.grid[r2][c2] = a;
  const groups = groupsOf(next.grid);
  const used = [next.grid[r1][c1], next.grid[r2][c2]].filter((cell) => cell.special);
  if (!groups.length && !used.length) return { ok: false, state, reason: "nomatch" };
  next.movesLeft -= 1;
  const phases = [];
  const swappedGrid = cloneGrid(next.grid);
  if (used.length) {
    const other = used.length === 1 ? (used[0].id === next.grid[r1][c1].id ? next.grid[r2][c2] : next.grid[r1][c1]) : null;
    const otherType = other ? other.type : null;
    const bothColor = used.length === 2 && used.every((cell) => cell.special === "color");
    if (bothColor) {
      const clearIds = next.grid.flat().map((cell) => cell.id);
      next.score += blastPoints(clearIds.length, 0);
      if (next.goal.type === "clear") {
        for (const cell of next.grid.flat()) if (cell.type === next.goal.candy) next.goal.have += 1;
      }
      eraseAndFall(next, clearIds);
      phases.push({ clearIds, spawnId: null, gain: blastPoints(clearIds.length, 0), grid: cloneGrid(next.grid) });
    } else {
      activateSpecials(next, used, otherType, phases);
    }
  }
  const prefer = next.grid[r2] && findPos(next.grid, a.id) ? a.id : null;
  resolveLoops(next, phases, prefer);
  finishIfNeeded(next);
  return { ok: true, state: next, swappedGrid, phases };
}

export function clearCells(state, ids) {
  const next = cloneState(state);
  const phases = [];
  const clearIds = ids.filter((id) => findPos(next.grid, id));
  if (!clearIds.length) return { state, phases };
  if (next.goal.type === "clear") {
    for (const id of clearIds) {
      const pos = findPos(next.grid, id);
      if (pos && next.grid[pos.r][pos.c].type === next.goal.candy) next.goal.have += 1;
    }
  }
  const gain = blastPoints(clearIds.length, 0);
  next.score += gain;
  eraseAndFall(next, clearIds);
  phases.push({ clearIds, spawnId: null, gain, grid: cloneGrid(next.grid) });
  resolveLoops(next, phases, null);
  finishIfNeeded(next);
  return { state: next, phases };
}

export function cellsInBurst(state, r, c, kind) {
  const grid = state.grid;
  const rows = grid.length;
  const cols = grid[0].length;
  const ids = [];
  if (kind === "bomb") {
    for (let rr = r - 1; rr <= r + 1; rr++) {
      for (let cc = c - 1; cc <= c + 1; cc++) {
        if (rr >= 0 && cc >= 0 && rr < rows && cc < cols) ids.push(grid[rr][cc].id);
      }
    }
  } else if (kind === "line") {
    for (let cc = 0; cc < cols; cc++) ids.push(grid[r][cc].id);
    for (let rr = 0; rr < rows; rr++) ids.push(grid[rr][c].id);
  } else if (kind === "color") {
    const counts = Array(CANDY_TYPES).fill(0);
    grid.flat().forEach((cell) => { counts[cell.type] += 1; });
    let type = 0;
    counts.forEach((n, i) => { if (n > counts[type]) type = i; });
    grid.flat().forEach((cell) => { if (cell.type === type) ids.push(cell.id); });
  }
  return ids;
}

export function shuffleState(state) {
  const next = cloneState(state);
  for (let attempt = 0; attempt < 40; attempt++) {
    const cells = next.grid.flat().map((cell) => ({ ...cell, special: null }));
    for (let i = cells.length - 1; i > 0; i--) {
      const j = next.rng.int(i + 1);
      [cells[i], cells[j]] = [cells[j], cells[i]];
    }
    let k = 0;
    for (let r = 0; r < next.rows; r++) {
      for (let c = 0; c < next.cols; c++) next.grid[r][c] = cells[k++];
    }
    if (!groupsOf(next.grid).length && hint(next)) return next;
  }
  return next;
}

export function grantMoves(state, n) {
  const next = cloneState(state);
  next.movesLeft += n;
  return next;
}

export function hint(state) {
  for (let r = 0; r < state.rows; r++) {
    for (let c = 0; c < state.cols; c++) {
      const tries = [[r, c + 1], [r + 1, c]];
      for (const [r2, c2] of tries) {
        if (r2 >= state.rows || c2 >= state.cols) continue;
        const trial = trySwap(cloneState(state), r, c, r2, c2);
        if (trial.ok) return { r1: r, c1: c, r2, c2 };
      }
    }
  }
  return null;
}
