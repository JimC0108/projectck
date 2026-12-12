// Title achievements: exact unlock rules, one-time earn, and old-save fields.
import assert from "node:assert/strict";
import { LEVELS, levelsInKingdom } from "../src/js/levels.js";
import * as M from "../src/js/match3.js";
import { setPetName, resetPetName } from "../src/js/pets.js";
import { createProfile, migrateProfile, totalStars } from "../src/js/storage.js";
import {
  TITLES, cascadeCredit, markTitlesSeen, notePlayDay, recordProgress, selectTitle, selectedTitle, syncTitles, unseenTitles,
} from "../src/js/titles.js";

let passed = 0;
const test = (name, fn) => { fn(); passed++; console.log("ok -", name); };
const ids = (profile) => profile.titles.earned.map((row) => row.id);
const has = (profile, id) => ids(profile).includes(id);

test("catalog is the 11 planned titles", () => {
  assert.deepEqual(TITLES.map((title) => title.name), [
    "Candy Rookie", "Gem Smasher", "Gem Crusher", "Blast Master", "Combo Star",
    "Quiz Wizard", "Math Genius", "Star Collector", "Kingdom Hero", "Pet Friend", "Daily Sweet",
  ]);
  assert.deepEqual(TITLES.map((title) => title.tier), [
    "bronze", "bronze", "silver", "silver", "silver", "silver", "gold", "gold", "gold", "bronze", "silver",
  ]);
});

test("old saves keep their data and gain empty title fields", () => {
  const old = {
    id: "old", name: "Maya", gems: 77, owned: ["pet-puppy"],
    avatar: { pet: "puppy", hat: "red" },
    levels: { "k-angles-1": { stars: 2, best: 40, rewarded: true } },
    stats: { correct: 3, wrong: 0, streak: 1, bestStreak: 1 },
    badges: ["first-steps"],
    petNames: { "pet-puppy": "Coco" },
  };
  migrateProfile(old);
  assert.equal(old.gems, 77);
  assert.equal(old.levels["k-angles-1"].stars, 2);
  assert.equal(old.petNames["pet-puppy"], "Coco");
  assert.equal(old.badges[0], "first-steps");
  assert.deepEqual(old.titles, { earned: [], selected: null, seen: [] });
  assert.equal(old.counters.candiesCleared, 0);
  assert.equal(old.counters.quizBestStreak, 0);
  assert.equal(old.counters.lastPlayYmd, "");
  const fresh = syncTitles(old, 1000);
  assert.deepEqual(fresh.map((title) => title.id), ["candy-rookie"]);
  assert.equal(old.titles.selected, "candy-rookie");
  assert.equal(syncTitles(old).length, 0);
  assert.equal(ids(old).filter((id) => id === "candy-rookie").length, 1);
});

test("existing title progress is kept and duplicate earns collapse", () => {
  const profile = createProfile("Maya", "1234");
  profile.titles = {
    earned: [{ id: "gem-smasher", earnedAt: 5 }, { id: "gem-smasher" }, { id: "candy-rookie" }, { id: "quiz-wizard", earnedAt: 9 }],
    selected: "quiz-wizard",
    seen: ["quiz-wizard", "quiz-wizard"],
  };
  profile.counters = { candiesCleared: 500, blasts: 3, lastPlayYmd: "nope" };
  migrateProfile(profile);
  assert.equal(profile.gems, 0);
  assert.deepEqual(profile.titles.earned, [
    { id: "gem-smasher", earnedAt: 5 },
    { id: "candy-rookie", earnedAt: 0 },
    { id: "quiz-wizard", earnedAt: 9 },
  ]);
  assert.deepEqual(profile.titles.seen, ["quiz-wizard"]);
  assert.equal(profile.titles.selected, "quiz-wizard");
  assert.equal(profile.counters.candiesCleared, 500);
  assert.equal(profile.counters.blasts, 3);
  assert.equal(profile.counters.lastPlayYmd, "");
});

test("candy thresholds, blasts, and 3-step cascades earn once", () => {
  const profile = createProfile("Maya", "1234");
  recordProgress(profile, { candiesCleared: 499, blasts: 49, cascades3: 9 });
  assert.equal(has(profile, "gem-smasher"), false);
  assert.equal(has(profile, "blast-master"), false);
  assert.equal(has(profile, "combo-star"), false);
  recordProgress(profile, { candiesCleared: 1, blasts: 1, cascades3: 1 });
  assert.equal(has(profile, "gem-smasher"), true);
  assert.equal(has(profile, "gem-crusher"), false);
  assert.equal(has(profile, "blast-master"), true);
  assert.equal(has(profile, "combo-star"), true);
  recordProgress(profile, { candiesCleared: 4499 });
  assert.equal(has(profile, "gem-crusher"), false);
  assert.equal(profile.counters.candiesCleared, 4999);
  recordProgress(profile, { candiesCleared: 1, blasts: 5, cascades3: 3 });
  assert.equal(has(profile, "gem-crusher"), true);
  assert.equal(ids(profile).filter((id) => id === "gem-smasher").length, 1);
  assert.equal(ids(profile).filter((id) => id === "gem-crusher").length, 1);
  assert.equal(profile.counters.blasts, 55);
  assert.equal(cascadeCredit([{ clearIds: [1] }, { clearIds: [2] }]), 0);
  assert.equal(cascadeCredit([{ clearIds: [1] }, { clearIds: [2] }, { clearIds: [3] }]), 1);
});

test("quiz pop-up totals and best streak, wrong answers break the row", () => {
  const profile = createProfile("Maya", "1234");
  for (let i = 0; i < 19; i++) recordProgress(profile, { quizCorrect: 1 });
  assert.equal(has(profile, "math-genius"), false);
  assert.equal(profile.counters.quizStreak, 19);
  recordProgress(profile, { quizWrong: true });
  assert.equal(profile.counters.quizStreak, 0);
  assert.equal(profile.counters.quizBestStreak, 19);
  assert.equal(profile.counters.quizCorrect, 19);
  for (let i = 0; i < 20; i++) recordProgress(profile, { quizCorrect: 1 });
  assert.equal(has(profile, "math-genius"), true);
  assert.equal(has(profile, "quiz-wizard"), false);
  assert.equal(profile.counters.quizCorrect, 39);
  recordProgress(profile, { quizCorrect: 11 });
  assert.equal(has(profile, "quiz-wizard"), true);
  assert.equal(ids(profile).filter((id) => id === "math-genius").length, 1);
  const before = profile.titles.earned.length;
  recordProgress(profile, { quizCorrect: 5 });
  assert.equal(profile.titles.earned.length, before);
});

test("30 stars and one finished kingdom, without double-earning", () => {
  const stars = createProfile("Star", "1234");
  const kingdoms = [...new Set(LEVELS.map((level) => level.kingdom))];
  for (const kingdom of kingdoms.slice(0, 10)) {
    const level = LEVELS.find((item) => item.kingdom === kingdom && item.n === 1);
    stars.levels[level.id] = { stars: 3, best: 1, rewarded: true };
  }
  assert.equal(totalStars(stars), 30);
  const fresh = syncTitles(stars, 50);
  assert.ok(fresh.some((title) => title.id === "star-collector"));
  assert.ok(fresh.some((title) => title.id === "candy-rookie"));
  assert.equal(has(stars, "kingdom-hero"), false);
  assert.equal(syncTitles(stars).length, 0);

  const hero = createProfile("Hero", "1234");
  const levels = levelsInKingdom("angles");
  for (const level of levels.slice(0, 9)) hero.levels[level.id] = { stars: 1, best: 1, rewarded: true };
  syncTitles(hero);
  assert.equal(has(hero, "kingdom-hero"), false);
  assert.equal(has(hero, "candy-rookie"), true);
  hero.levels[levels[9].id] = { stars: 1, best: 1, rewarded: true };
  assert.ok(syncTitles(hero).some((title) => title.id === "kingdom-hero"));
  assert.equal(ids(hero).filter((id) => id === "kingdom-hero").length, 1);
  assert.equal(has(hero, "star-collector"), false);
});

test("pet friend needs a rename and 10 hints, and stays earned", () => {
  const profile = createProfile("Maya", "1234");
  profile.owned.push("pet-puppy");
  recordProgress(profile, { petHintsUsed: 10 });
  assert.equal(has(profile, "pet-friend"), false);
  assert.equal(setPetName(profile, "pet-puppy", "Coco").ok, true);
  assert.ok(syncTitles(profile).some((title) => title.id === "pet-friend"));
  resetPetName(profile, "pet-puppy");
  assert.equal(syncTitles(profile).length, 0);
  assert.equal(has(profile, "pet-friend"), true);

  const renamedOnly = createProfile("Rex", "1234");
  renamedOnly.owned.push("pet-puppy");
  setPetName(renamedOnly, "pet-puppy", "Coco");
  syncTitles(renamedOnly);
  assert.equal(has(renamedOnly, "pet-friend"), false);
  recordProgress(renamedOnly, { petHintsUsed: 9 });
  assert.equal(has(renamedOnly, "pet-friend"), false);
  recordProgress(renamedOnly, { petHintsUsed: 1 });
  assert.equal(has(renamedOnly, "pet-friend"), true);
});

test("daily sweet counts 7 different Manila days and ignores a repeat", () => {
  const profile = createProfile("Maya", "1234");
  const day = (n) => new Date(Date.UTC(2026, 0, n, 4, 0, 0));
  notePlayDay(profile, day(1));
  notePlayDay(profile, day(1));
  assert.equal(profile.counters.daysPlayed, 1);
  assert.equal(has(profile, "daily-sweet"), false);
  for (let n = 2; n <= 6; n++) notePlayDay(profile, day(n));
  assert.equal(profile.counters.daysPlayed, 6);
  assert.equal(has(profile, "daily-sweet"), false);
  notePlayDay(profile, day(7));
  assert.equal(profile.counters.daysPlayed, 7);
  assert.equal(has(profile, "daily-sweet"), true);
  notePlayDay(profile, day(7));
  assert.equal(profile.counters.daysPlayed, 7);
  assert.equal(ids(profile).filter((id) => id === "daily-sweet").length, 1);
});

test("only an earned title can be chosen, and the pop-up is once per title", () => {
  const profile = createProfile("Maya", "1234");
  profile.levels["k-angles-1"] = { stars: 1, best: 1, rewarded: true };
  recordProgress(profile, { candiesCleared: 500 });
  assert.equal(selectTitle(profile, "gem-crusher"), false);
  assert.equal(selectTitle(profile, "not-a-title"), false);
  assert.equal(selectTitle(profile, "gem-smasher"), true);
  assert.equal(selectedTitle(profile).name, "Gem Smasher");
  const unseen = unseenTitles(profile).map((title) => title.id);
  assert.ok(unseen.includes("candy-rookie"));
  assert.ok(unseen.includes("gem-smasher"));
  markTitlesSeen(profile, unseen);
  assert.deepEqual(unseenTitles(profile), []);
  markTitlesSeen(profile, ["candy-rookie"]);
  assert.equal(profile.titles.seen.filter((id) => id === "candy-rookie").length, 1);
});

test("a bomb or line special counts as a blast and still scores 1 per candy", () => {
  const level = LEVELS.find((item) => item.id === "k-angles-1");
  const bomb = M.createState(level, 5);
  bomb.grid[4][4].special = "bomb";
  const burst = M.trySwap(bomb, 4, 4, 4, 5);
  assert.equal(burst.ok, true);
  assert.ok(burst.blasts >= 1);
  assert.equal(burst.state.score - bomb.score, burst.phases.reduce((n, phase) => n + phase.clearIds.length, 0));
  const line = M.createState(level, 9);
  line.grid[2][2].special = "h";
  const sweep = M.trySwap(line, 2, 2, 2, 3);
  assert.equal(sweep.ok, true);
  assert.ok(sweep.blasts >= 1);
});

console.log(`\n${passed} title tests passed`);
