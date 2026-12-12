import { LEVELS, LEGACY_LEVELS } from "./levels.js";
import { DEFAULT_AVATAR, DEFAULT_OWNED, ITEMS, SCENES, itemById, wearField } from "./chibi.js";

const PROFILE_KEY = "cmq-profiles-v1";

const WHOLE = new Set(["ass", "hell", "damn", "crap", "stupid", "idiot", "hate", "bobo", "tanga", "gago", "ulol", "puta", "shit", "fuck", "bitch", "dick", "porn", "nazi", "kill", "sex", "sexy"]);
const STEMS = ["fuck", "shit", "bitch", "punyeta", "tarantado", "pakyu", "kingina", "leche"];

export function hashPin(pin, salt) {
  let h = 2166136261;
  const text = `${salt}:${pin}`;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16);
}

export function cleanName(raw) {
  return String(raw || "")
    .replace(/[^\p{L}\p{N} ]/gu, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 16);
}

export function kindName(name) {
  const cleaned = cleanName(name);
  if (cleaned.length < 2 || !/\p{L}/u.test(cleaned)) return false;
  const norm = cleaned
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[@4]/g, "a")
    .replace(/3/g, "e")
    .replace(/[1!]/g, "i")
    .replace(/0/g, "o")
    .replace(/5/g, "s")
    .replace(/7/g, "t");
  const words = norm.split(/[^a-z]+/).filter(Boolean);
  if (words.some((word) => WHOLE.has(word) || word.startsWith("putang") || word.startsWith("gago"))) return false;
  const flat = words.join("");
  if (STEMS.some((stem) => flat.includes(stem))) return false;
  return true;
}

export function isoWeek(date) {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const day = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const week = Math.ceil(((d - yearStart) / 86400000 + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(week).padStart(2, "0")}`;
}

const HATS = new Set(["none", "starlight", "kitty", "galaxy", "frog", "red", "cap"]);
const OUTFITS = new Set(["explorer", "star", "knight", "forest", "rainbow", "pink"]);
const SHOES = new Set(["sneakers", "boots", "sparkle", "star"]);
const HAIR_ACC = new Set(["crown", "flower", "bow"]);
const PETS = new Set(["none", "puppy", "kitty", "bird", "dragon"]);
const SCENE_KEYS = new Set(SCENES.map((scene) => scene.id.slice(3)));


export const CERT_GOAL = 400;
export const REVIEW_GEMS = 2;

export const DAILY_CROWNS = [
  { id: "crown-ruby", name: "Ruby Crown", color: "#ff4f6d" },
  { id: "crown-sunshine", name: "Sunshine Crown", color: "#ffb703" },
  { id: "crown-mint", name: "Mint Crown", color: "#2fce72" },
  { id: "crown-sky", name: "Sky Crown", color: "#2aa8f6" },
  { id: "crown-grape", name: "Grape Crown", color: "#8b5cff" },
  { id: "crown-peach", name: "Peach Crown", color: "#ff8a5b" },
  { id: "crown-gold", name: "Gold Crown", color: "#e8c44d" },
];

export const RAINBOW_CROWN = { id: "crown-rainbow", name: "Rainbow Streak Crown", color: "rainbow" };

export function manilaYmd(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Manila", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

export function previousYmd(ymd) {
  const [year, month, day] = ymd.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  date.setUTCDate(date.getUTCDate() - 1);
  return date.toISOString().slice(0, 10);
}

const TITLE_COUNTERS = ["candiesCleared", "blasts", "cascades3", "quizCorrect", "quizStreak", "quizBestStreak", "petHintsUsed", "daysPlayed"];

export function emptyCounters() {
  return {
    candiesCleared: 0,
    blasts: 0,
    cascades3: 0,
    quizCorrect: 0,
    quizStreak: 0,
    quizBestStreak: 0,
    petHintsUsed: 0,
    daysPlayed: 0,
    lastPlayYmd: "",
  };
}

// Fills titles and counters on old cmq-profiles-v1 saves without touching anything else.
export function ensureTitleFields(profile) {
  if (!profile || typeof profile !== "object") return profile;
  const titles = profile.titles;
  if (!titles || typeof titles !== "object" || Array.isArray(titles)) {
    profile.titles = { earned: [], selected: null, seen: [] };
  } else {
    const seenIds = new Set();
    titles.earned = (Array.isArray(titles.earned) ? titles.earned : []).filter((row) => {
      if (!row || typeof row.id !== "string" || seenIds.has(row.id)) return false;
      seenIds.add(row.id);
      return true;
    }).map((row) => ({ id: row.id, earnedAt: Number.isFinite(row.earnedAt) ? row.earnedAt : 0 }));
    titles.seen = [...new Set((Array.isArray(titles.seen) ? titles.seen : []).filter((id) => typeof id === "string"))];
    titles.selected = typeof titles.selected === "string" && titles.selected ? titles.selected : null;
  }
  if (!profile.counters || typeof profile.counters !== "object" || Array.isArray(profile.counters)) {
    profile.counters = emptyCounters();
  } else {
    for (const key of TITLE_COUNTERS) {
      const value = Number(profile.counters[key]);
      profile.counters[key] = Number.isFinite(value) && value > 0 ? Math.floor(value) : 0;
    }
    profile.counters.lastPlayYmd = typeof profile.counters.lastPlayYmd === "string" && /^\d{4}-\d{2}-\d{2}$/.test(profile.counters.lastPlayYmd)
      ? profile.counters.lastPlayYmd
      : "";
  }
  return profile;
}

export function migrateProfile(profile) {
  const saved = profile.avatar || {};
  const next = {
    ...DEFAULT_AVATAR,
    base: saved.base === "boy" ? "boy" : "girl",
    hat: HATS.has(saved.hat) ? saved.hat : "none",
    outfit: OUTFITS.has(saved.outfit) ? saved.outfit : "explorer",
    shoes: SHOES.has(saved.shoes) ? saved.shoes : "sneakers",
    neck: saved.neck === "scarf" ? "scarf" : "none",
    face: saved.face === "glasses" ? "glasses" : "none",
    hair: HAIR_ACC.has(saved.hair) ? saved.hair : "none",
    hand: saved.hand === "wand" ? "wand" : "none",
    pet: PETS.has(saved.pet) ? saved.pet : "none",
    background: SCENE_KEYS.has(saved.background) ? saved.background : "world",
  };
  const alreadySplit = saved.neck || saved.face || saved.hand || saved.shoes || HAIR_ACC.has(saved.hair);
  if (!alreadySplit && saved.accessory && saved.accessory !== "none") {
    if (saved.accessory === "scarf") next.neck = "scarf";
    else if (saved.accessory === "glasses") next.face = "glasses";
    else if (saved.accessory === "wand") next.hand = "wand";
    else if (HAIR_ACC.has(saved.accessory)) next.hair = saved.accessory;
  }
  profile.avatar = next;
  const owned = new Set(profile.owned || []);
  for (const id of DEFAULT_OWNED) owned.add(id);
    profile.owned = [...owned];
  if (profile.seenStory === undefined) profile.seenStory = true;
  profile.seenPlanets ||= {};
  profile.seenKingdoms ||= {};
  if (profile.levelMap !== "kingdoms-v1") {
    const levels = profile.levels || {};
    let oldSugarnova = 0;
    let anyFructara = false;
    for (const [id, rec] of Object.entries(levels)) {
      if (!rec || !(rec.stars > 0)) continue;
      if (id.startsWith("nk-")) oldSugarnova += rec.stars;
      if (id.startsWith("ff-")) anyFructara = true;
    }
    for (const [oldId, skills] of Object.entries(LEGACY_LEVELS)) {
      const rec = levels[oldId];
      if (!rec || !(rec.stars > 0)) continue;
      for (const skill of skills) {
        const id = `k-${skill}-1`;
        const prev = levels[id] || { stars: 0, best: 0, rewarded: false };
        levels[id] = {
          stars: Math.max(prev.stars || 0, rec.stars || 0),
          best: Math.max(prev.best || 0, rec.best || 0),
          rewarded: Boolean(prev.rewarded || rec.rewarded),
        };
      }
    }
    profile.levels = levels;
    if (oldSugarnova >= 8 || anyFructara) profile.fructaraOpen = true;
    profile.levelMap = "kingdoms-v1";
  }
  if (!profile.streak) profile.streak = { days: 0, lastYmd: "", best: 0 };
  if (!Array.isArray(profile.crowns)) profile.crowns = [];
  if (!profile.reviewDay) profile.reviewDay = { ymd: "", count: 0 };
  if (profile.challenge && profile.challenge.goal === 2400) profile.challenge.goal = CERT_GOAL;
  ensureTitleFields(profile);
}

export function loadDB() {
  try {
    const parsed = JSON.parse(localStorage.getItem(PROFILE_KEY) || "");
    if (!parsed || typeof parsed !== "object") return { profiles: {}, currentId: null };
    parsed.profiles ||= {};
    for (const profile of Object.values(parsed.profiles)) {
      try {
        migrateProfile(profile);
      } catch {
        /* Keep a profile even if one field cannot be migrated. */
      }
    }
    return parsed;
  } catch {
    return { profiles: {}, currentId: null };
  }
}

export function saveDB(db) {
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(db));
    return true;
  } catch {
    return false;
  }
}

export function createProfile(name, pin, base = "girl") {
  const id = typeof crypto.randomUUID === "function" ? crypto.randomUUID() : `p-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  const now = Date.now();
  return {
    id,
    name: cleanName(name),
    pinHash: hashPin(pin, id),
    created: now,
    visits: 0,
    avatar: { ...DEFAULT_AVATAR, base: base === "boy" ? "boy" : "girl" },
    owned: [...DEFAULT_OWNED],
    gems: 0,
    levels: {},
    lastUnlock: null,
    freshItem: null,
    stats: { correct: 0, wrong: 0, streak: 0, bestStreak: 0, speed: 0, reviewed: 0, bought: 0 },
    badges: [],
    skills: {},
    challenge: { start: now, earned: 0, goal: CERT_GOAL, days: 14, done: false },
    week: { id: isoWeek(new Date()), stars: 0 },
    remote: null,
    seenStory: false,
    seenPlanets: {},
    seenKingdoms: {},
    fructaraOpen: false,
    levelMap: "kingdoms-v1",
    streak: { days: 0, lastYmd: "", best: 0 },
    crowns: [],
    reviewDay: { ymd: "", count: 0 },
    titles: { earned: [], selected: null, seen: [] },
    counters: emptyCounters(),
  };
}

export const RANKS = [
  { id: "explorer", name: "Math Explorer", next: "Earn 12 stars to become a Number Knight." },
  { id: "knight", name: "Number Knight", next: "Finish every Sugarnova kingdom to become a Fraction Hero." },
  { id: "hero", name: "Fraction Hero", next: "Clear Sugarnova and Fructara and answer 40 questions to become a Math Champion." },
  { id: "champion", name: "Math Champion", next: "You reached the top rank. Keep your streak glowing!" },
];

export const BADGES = [
  { id: "first-steps", name: "First Steps", desc: "Finish your first level" },
  { id: "star-collector", name: "Star Collector", desc: "Earn 10 stars" },
  { id: "perfect-trio", name: "Perfect Trio", desc: "Earn 3 stars on a level" },
  { id: "hot-streak", name: "Hot Streak", desc: "Answer 10 questions in a row" },
  { id: "speed-solver", name: "Speed Solver", desc: "Answer 5 questions with time to spare" },
  { id: "kingdom-cleared", name: "Sugarnova Cleared", desc: "Finish every Sugarnova kingdom" },
  { id: "forest-cleared", name: "Fructara Cleared", desc: "Finish every Fructara kingdom" },
  { id: "gem-keeper", name: "Gem Keeper", desc: "Hold 100 gems" },
  { id: "shop-star", name: "Shop Star", desc: "Buy an item with gems" },
  { id: "review-rookie", name: "Review Rookie", desc: "Answer 10 review questions" },
  { id: "mastery-spark", name: "Mastery Spark", desc: "Reach 80% on a topic after 5 tries" },
  { id: "gem-certificate", name: "Gem Certificate", desc: "Finish a 400 gem challenge" },
  { id: "decorator", name: "Decorator", desc: "Unlock a background" },
];

export function worldStars(profile, world) {
  return LEVELS.filter((level) => level.world === world).reduce((sum, level) => sum + (profile.levels[level.id]?.stars || 0), 0);
}

export function totalStars(profile) {
  return worldStars(profile, 1) + worldStars(profile, 2);
}

export function worldCleared(profile, world) {
  return LEVELS.filter((level) => level.world === world).every((level) => (profile.levels[level.id]?.stars || 0) >= 1);
}

export function rankOf(profile) {
  if (worldCleared(profile, 1) && worldCleared(profile, 2) && profile.stats.correct >= 40) return RANKS[3];
  if (worldStars(profile, 2) >= 8) return RANKS[2];
  if (totalStars(profile) >= 12) return RANKS[1];
  return RANKS[0];
}

function refreshChallenge(profile, now = Date.now()) {
  const windowMs = profile.challenge.days * 86400000;
  if (now > profile.challenge.start + windowMs) {
    profile.challenge.start = now;
    profile.challenge.earned = 0;
    profile.challenge.done = false;
  }
}

export function challengeView(profile, now = Date.now()) {
  refreshChallenge(profile, now);
  const windowMs = profile.challenge.days * 86400000;
  const left = Math.max(0, profile.challenge.start + windowMs - now);
  return {
    goal: profile.challenge.goal,
    earned: profile.challenge.earned,
    daysLeft: Math.max(0, Math.ceil(left / 86400000)),
    done: profile.challenge.done || profile.challenge.earned >= profile.challenge.goal,
    contribution: profile.challenge.earned,
  };
}

export function addGems(profile, amount, now = Date.now()) {
  if (amount <= 0) return;
  refreshChallenge(profile, now);
  profile.gems += amount;
  profile.challenge.earned += amount;
  if (profile.challenge.earned >= profile.challenge.goal) profile.challenge.done = true;
}

export function awardReviewGems(profile, now = Date.now()) {
  addGems(profile, REVIEW_GEMS, now);
}

export function creditDailyProgress(profile, kind, now = new Date()) {
  const ymd = manilaYmd(now);
  if (kind === "review") {
    if (profile.reviewDay?.ymd !== ymd) profile.reviewDay = { ymd, count: 0 };
    profile.reviewDay.count += 1;
    if (profile.reviewDay.count < 5) return null;
  }
  if (profile.streak?.lastYmd === ymd) return null;
  if (!profile.streak) profile.streak = { days: 0, lastYmd: "", best: 0 };
  if (!Array.isArray(profile.crowns)) profile.crowns = [];
  if (profile.streak.lastYmd && previousYmd(ymd) === profile.streak.lastYmd) profile.streak.days += 1;
  else profile.streak.days = 1;
  profile.streak.lastYmd = ymd;
  profile.streak.best = Math.max(profile.streak.best || 0, profile.streak.days);
  const gems = Math.min(20, 5 * profile.streak.days);
  addGems(profile, gems, now instanceof Date ? now.getTime() : now);
  const crown = DAILY_CROWNS[Math.min(profile.streak.days, 7) - 1];
  const fresh = { gems, days: profile.streak.days, crown: null, rainbow: false };
  if (crown && !profile.crowns.includes(crown.id)) {
    profile.crowns.push(crown.id);
    fresh.crown = crown;
  }
  if (profile.streak.days >= 7 && !profile.crowns.includes(RAINBOW_CROWN.id)) {
    profile.crowns.push(RAINBOW_CROWN.id);
    fresh.rainbow = true;
  }
  return fresh;
}

export function collectBadges(profile) {
  const have = new Set(profile.badges);
  const stars = totalStars(profile);
  const checks = [
    ["first-steps", Object.values(profile.levels).some((level) => level.stars > 0)],
    ["star-collector", stars >= 10],
    ["perfect-trio", Object.values(profile.levels).some((level) => level.stars >= 3)],
    ["hot-streak", profile.stats.bestStreak >= 10],
    ["speed-solver", profile.stats.speed >= 5],
    ["kingdom-cleared", worldCleared(profile, 1)],
    ["forest-cleared", worldCleared(profile, 2)],
    ["gem-keeper", profile.gems >= 100],
    ["shop-star", profile.stats.bought >= 1],
    ["review-rookie", profile.stats.reviewed >= 10],
    ["mastery-spark", Object.values(profile.skills).some((skill) => skill.tries >= 5 && skill.ok / skill.tries >= 0.8)],
    ["gem-certificate", profile.challenge.done],
    ["decorator", profile.owned.some((id) => itemById(id)?.slot === "background" && itemById(id).price > 0)],
  ];
  const fresh = [];
  for (const [id, ok] of checks) {
    if (ok && !have.has(id)) {
      profile.badges.push(id);
      fresh.push(id);
    }
  }
  return fresh;
}

function bumpWeek(profile, delta) {
  const id = isoWeek(new Date());
  if (!profile.week || profile.week.id !== id) profile.week = { id, stars: 0 };
  profile.week.stars += delta;
}

function rewardItem(profile) {
  const choices = ITEMS.filter((item) => item.painted && !item.retired && item.price > 0 && !profile.owned.includes(item.id));
  if (!choices.length) return null;
  return choices[Math.floor(Math.random() * choices.length)];
}

export function grantLevel(profile, level, stars, score) {
  const prev = profile.levels[level.id] || { stars: 0, best: 0, rewarded: false };
  const gained = Math.max(0, [0, 10, 20, 30][stars] - [0, 10, 20, 30][prev.stars]);
  addGems(profile, gained);
  let item = null;
  let bonusGems = 0;
  if (stars > 0 && !prev.rewarded) {
    item = rewardItem(profile);
      if (item) {
      profile.owned.push(item.id);
      applyItem(profile, item);
      profile.lastUnlock = item.id;
      profile.freshItem = item.id;
    } else {
      bonusGems = 25;
      addGems(profile, bonusGems);
    }
  }
  bumpWeek(profile, Math.max(0, stars - prev.stars));
  profile.levels[level.id] = {
    stars: Math.max(prev.stars, stars),
    best: Math.max(prev.best || 0, score),
    rewarded: prev.rewarded || stars > 0,
  };
  const before = rankOf({ ...profile, levels: { ...profile.levels, [level.id]: prev } });
  const streak = stars > 0 ? creditDailyProgress(profile, "level") : null;
  const badges = collectBadges(profile);
  const rank = rankOf(profile);
  return { gems: gained + bonusGems, item, stars, badges, rank, rankUp: before.name !== rank.name, streak };
}

export function noteAnswer(profile, skill, correct, speedy, review = false) {
  if (correct) {
    profile.stats.correct += 1;
    profile.stats.streak += 1;
    profile.stats.bestStreak = Math.max(profile.stats.bestStreak, profile.stats.streak);
    if (speedy) profile.stats.speed += 1;
  } else {
    profile.stats.wrong += 1;
    profile.stats.streak = 0;
  }
  if (review) profile.stats.reviewed += 1;
  const row = profile.skills[skill] || { ok: 0, tries: 0 };
  row.tries += 1;
  if (correct) row.ok += 1;
  profile.skills[skill] = row;
  return collectBadges(profile);
}

export function applyItem(profile, item) {
  if (!item || item.retired) return;
  if (item.id === "acc-none") {
    profile.avatar.neck = "none";
    profile.avatar.face = "none";
    profile.avatar.hair = "none";
    profile.avatar.hand = "none";
    return;
  }
  profile.avatar[wearField(item)] = item.key;
}

export function buyItem(profile, item) {
  if (profile.owned.includes(item.id)) {
    applyItem(profile, item);
    return { ok: true, equipped: true };
  }
  if (profile.gems < item.price) return { ok: false, reason: "gems" };
  profile.gems -= item.price;
  profile.owned.push(item.id);
  applyItem(profile, item);
  profile.stats.bought += 1;
  const badges = collectBadges(profile);
  return { ok: true, badges };
}

export function equipItem(profile, item) {
  if (!profile.owned.includes(item.id)) return false;
  applyItem(profile, item);
  return true;
}

export function nextPrize(profile) {
  return ITEMS.filter((item) => item.painted && !item.retired && item.price > 0 && !profile.owned.includes(item.id)).sort((a, b) => a.price - b.price)[0] || null;
}

export function mastery(profile, skill) {
  const row = profile.skills[skill];
  if (!row || !row.tries) return 0;
  return Math.round((row.ok / row.tries) * 100);
}

export function leaderRow(profile, scope = "all") {
  const weekId = isoWeek(new Date());
  const weekStars = profile.week?.id === weekId ? profile.week.stars : 0;
  const stars = scope === "world1" ? worldStars(profile, 1) : scope === "world2" ? worldStars(profile, 2) : scope === "week" ? weekStars : totalStars(profile);
  return {
    name: profile.name,
    rank: rankOf(profile).name,
    stars,
    gems: profile.gems,
    world1: worldStars(profile, 1),
    world2: worldStars(profile, 2),
    weekStars,
  };
}

export function findItem(id) {
  return itemById(id);
}
