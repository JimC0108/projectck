// Title achievements. Pure functions over a profile so they can be unit tested.
// Old saves gain titles/counters in migrateProfile (storage.js) and keep every other field.
import { LEVELS, KINGDOMS, kingdomCleared } from "./levels.js";
import { ensureTitleFields, manilaYmd, totalStars } from "./storage.js";

export const TITLES = [
  { id: "candy-rookie", name: "Candy Rookie", tier: "bronze", how: "Finish level 1" },
  { id: "gem-smasher", name: "Gem Smasher", tier: "bronze", how: "Clear 500 candies in total" },
  { id: "gem-crusher", name: "Gem Crusher", tier: "silver", how: "Clear 5,000 candies in total" },
  { id: "blast-master", name: "Blast Master", tier: "silver", how: "Set off 50 line blasts or bombs" },
  { id: "combo-star", name: "Combo Star", tier: "silver", how: "Make a 3-step cascade in one move, 10 times" },
  { id: "quiz-wizard", name: "Quiz Wizard", tier: "silver", how: "Answer 50 quiz pop-ups correctly" },
  { id: "math-genius", name: "Math Genius", tier: "gold", how: "Answer 20 quiz pop-ups correctly in a row" },
  { id: "star-collector", name: "Star Collector", tier: "gold", how: "Earn 30 stars across levels" },
  { id: "kingdom-hero", name: "Kingdom Hero", tier: "gold", how: "Finish every level in one kingdom" },
  { id: "pet-friend", name: "Pet Friend", tier: "bronze", how: "Rename a pet and use 10 pet hints" },
  { id: "daily-sweet", name: "Daily Sweet", tier: "silver", how: "Play on 7 different days" },
];

const BY_ID = new Map(TITLES.map((title) => [title.id, title]));

export function tierLabel(tier) {
  if (tier === "gold") return "Gold";
  if (tier === "silver") return "Silver";
  return "Bronze";
}

export function titleById(id) {
  return BY_ID.get(id) || null;
}

// One move (or one power-up clear) with 3 or more clear-steps is a 3-step cascade.
export function cascadeCredit(phases) {
  return Array.isArray(phases) && phases.length >= 3 ? 1 : 0;
}

function hasPetRename(profile) {
  const names = profile.petNames;
  if (!names || typeof names !== "object") return false;
  return Object.values(names).some((name) => typeof name === "string" && name.trim().length > 0);
}

function finishedLevelOne(profile) {
  const levels = profile.levels || {};
  return LEVELS.some((level) => level.n === 1 && (levels[level.id]?.stars || 0) >= 1);
}

function finishedOneKingdom(profile) {
  if (!profile.levels) return false;
  return KINGDOMS.some((kingdom) => kingdomCleared(profile, kingdom));
}

function met(profile, id) {
  const c = profile.counters;
  switch (id) {
    case "candy-rookie": return finishedLevelOne(profile);
    case "gem-smasher": return c.candiesCleared >= 500;
    case "gem-crusher": return c.candiesCleared >= 5000;
    case "blast-master": return c.blasts >= 50;
    case "combo-star": return c.cascades3 >= 10;
    case "quiz-wizard": return c.quizCorrect >= 50;
    case "math-genius": return c.quizBestStreak >= 20;
    case "star-collector": return totalStars(profile) >= 30;
    case "kingdom-hero": return finishedOneKingdom(profile);
    case "pet-friend": return hasPetRename(profile) && c.petHintsUsed >= 10;
    case "daily-sweet": return c.daysPlayed >= 7;
    default: return false;
  }
}

export function syncTitles(profile, now = Date.now()) {
  ensureTitleFields(profile);
  if (!profile.levels) profile.levels = {};
  const have = new Set(profile.titles.earned.map((row) => row.id));
  const fresh = [];
  for (const title of TITLES) {
    if (have.has(title.id) || !met(profile, title.id)) continue;
    profile.titles.earned.push({ id: title.id, earnedAt: now });
    have.add(title.id);
    fresh.push(title);
    if (!profile.titles.selected) profile.titles.selected = title.id;
  }
  if (profile.titles.selected && !have.has(profile.titles.selected)) profile.titles.selected = null;
  return fresh;
}

export function recordProgress(profile, delta = {}, now = Date.now()) {
  ensureTitleFields(profile);
  const c = profile.counters;
  if (delta.candiesCleared > 0) c.candiesCleared += delta.candiesCleared;
  if (delta.blasts > 0) c.blasts += delta.blasts;
  if (delta.cascades3 > 0) c.cascades3 += delta.cascades3;
  if (delta.quizCorrect > 0) {
    c.quizCorrect += delta.quizCorrect;
    c.quizStreak += delta.quizCorrect;
    if (c.quizStreak > c.quizBestStreak) c.quizBestStreak = c.quizStreak;
  }
  if (delta.quizWrong) c.quizStreak = 0;
  if (delta.petHintsUsed > 0) c.petHintsUsed += delta.petHintsUsed;
  return syncTitles(profile, now);
}

export function notePlayDay(profile, now = new Date()) {
  ensureTitleFields(profile);
  const when = now instanceof Date ? now : new Date(now);
  const ymd = manilaYmd(when);
  if (profile.counters.lastPlayYmd !== ymd) {
    profile.counters.lastPlayYmd = ymd;
    profile.counters.daysPlayed += 1;
  }
  return syncTitles(profile, when.getTime());
}

export function selectTitle(profile, id) {
  ensureTitleFields(profile);
  if (!BY_ID.has(id)) return false;
  if (!profile.titles.earned.some((row) => row.id === id)) return false;
  profile.titles.selected = id;
  return true;
}

export function selectedTitle(profile) {
  if (!profile) return null;
  ensureTitleFields(profile);
  const id = profile.titles.selected;
  if (!id || !profile.titles.earned.some((row) => row.id === id)) return null;
  return BY_ID.get(id) || null;
}

export function unseenTitles(profile) {
  ensureTitleFields(profile);
  const seen = new Set(profile.titles.seen);
  const fresh = [];
  for (const row of profile.titles.earned) {
    if (seen.has(row.id)) continue;
    const title = BY_ID.get(row.id);
    if (title) fresh.push(title);
  }
  return fresh;
}

export function markTitlesSeen(profile, ids) {
  ensureTitleFields(profile);
  const have = new Set(profile.titles.seen);
  for (const id of ids) {
    if (!have.has(id)) {
      profile.titles.seen.push(id);
      have.add(id);
    }
  }
}
