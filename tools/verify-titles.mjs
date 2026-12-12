// Headless Chrome checks for Candy Math title achievements.
// Usage: node tools/verify-titles.mjs http://127.0.0.1:8742
import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";
import { createProfile, manilaYmd } from "../src/js/storage.js";
import { LEVELS, levelsInKingdom } from "../src/js/levels.js";

const base = (process.argv[2] || "http://127.0.0.1:8742").replace(/\/$/, "");
const url = `${base}/?shot=1`;
const media = "/cursor/stores/bc-c66f9b72-25b7-47d9-9e56-0c7b86771a58/media";
const shots = process.argv.includes("--shots");

function dbOf(profile) {
  return { profiles: { [profile.id]: profile }, currentId: profile.id };
}

function explorer(name) {
  const profile = createProfile(name, "1234");
  profile.seenStory = true;
  profile.tutorial = true;
  profile.visits = 3;
  return profile;
}

function oldSave() {
  return {
    profiles: {
      "old-maya": {
        id: "old-maya",
        name: "Maya",
        pinHash: "legacy",
        created: 1700000000000,
        visits: 4,
        gems: 77,
        avatar: { base: "girl", hat: "red" },
        owned: ["pet-puppy"],
        levels: { "k-angles-1": { stars: 1, best: 55, rewarded: true } },
        stats: { correct: 2, wrong: 1, streak: 0, bestStreak: 2, speed: 0, reviewed: 0, bought: 0 },
        badges: ["first-steps"],
        skills: {},
        seenStory: true,
        tutorial: true,
        levelMap: "kingdoms-v1",
      },
    },
    currentId: "old-maya",
  };
}

function mixedSave() {
  const profile = explorer("Maya");
  const kingdoms = [...new Set(LEVELS.map((level) => level.kingdom))].slice(0, 10);
  for (const kingdom of kingdoms) {
    const level = LEVELS.find((item) => item.kingdom === kingdom && item.n === 1);
    profile.levels[level.id] = { stars: 3, best: 80, rewarded: true };
  }
  profile.counters = {
    candiesCleared: 500,
    blasts: 4,
    cascades3: 2,
    quizCorrect: 50,
    quizStreak: 20,
    quizBestStreak: 20,
    petHintsUsed: 3,
    daysPlayed: 2,
    lastPlayYmd: manilaYmd(),
  };
  profile.titles.selected = "math-genius";
  return dbOf(profile);
}

function allSave() {
  const profile = explorer("Maya");
  for (const level of levelsInKingdom("angles")) {
    profile.levels[level.id] = { stars: 3, best: 100, rewarded: true };
  }
  profile.counters = {
    candiesCleared: 5000,
    blasts: 50,
    cascades3: 10,
    quizCorrect: 50,
    quizStreak: 20,
    quizBestStreak: 20,
    petHintsUsed: 10,
    daysPlayed: 7,
    lastPlayYmd: manilaYmd(),
  };
  profile.petNames = { "pet-puppy": "Coco" };
  profile.owned.push("pet-puppy");
  profile.titles.selected = "math-genius";
  return dbOf(profile);
}

function popupSave() {
  return dbOf(explorer("Lila"));
}

async function openGame(browser, db, viewport) {
  const context = await browser.newContext({ viewport, deviceScaleFactor: 1 });
  const page = await context.newPage();
  const errors = [];
  const warnings = [];
  page.on("pageerror", (err) => errors.push(`pageerror: ${err.message}`));
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(`console: ${msg.text()}`);
    else if (msg.type() === "warning") warnings.push(msg.text());
  });
  await context.route("**/*supabase.co/**", (route) => route.fulfill({
    status: 200,
    contentType: "application/json",
    body: "{}",
  }));
  // Seed before the game boots. A later reload must not reset the save, because
  // pagehide writes whatever the game already loaded.
  await context.addInitScript((raw) => {
    if (!sessionStorage.getItem("cmq-seeded")) {
      localStorage.setItem("cmq-profiles-v1", raw);
      sessionStorage.setItem("cmq-seeded", "1");
    }
  }, JSON.stringify(db));
  await page.goto(url, { waitUntil: "domcontentloaded" });
  await page.waitForSelector(".dock", { timeout: 20000 });
  await page.evaluate(() => document.fonts.ready);
  return { context, page, errors, warnings };
}

async function readProfile(page) {
  return page.evaluate(() => {
    const db = JSON.parse(localStorage.getItem("cmq-profiles-v1"));
    return db.profiles[db.currentId];
  });
}

async function noOverflow(page, label) {
  const box = await page.evaluate(() => ({
    sw: document.documentElement.scrollWidth,
    cw: document.documentElement.clientWidth,
  }));
  if (box.sw > box.cw + 1) throw new Error(`${label} horizontal overflow ${box.sw} > ${box.cw}`);
}

function assert(cond, message) {
  if (!cond) throw new Error(message);
}

async function cards(page) {
  return page.$$eval(".title-card", (els) => els.map((el) => ({
    id: el.dataset.id,
    earned: el.classList.contains("earned"),
    locked: el.classList.contains("locked"),
    disabled: el.disabled,
    text: el.innerText,
  })));
}

const results = [];

async function scenario(name, fn) {
  try {
    await fn();
    results.push({ name, ok: true });
    console.log("ok -", name);
  } catch (error) {
    results.push({ name, ok: false, error: error.stack || error.message });
    console.error("FAIL -", name);
    console.error(error);
  }
}

const browser = await chromium.launch({
  channel: "chrome",
  headless: true,
  args: ["--no-sandbox", "--disable-dev-shm-usage"],
});

try {
  await mkdir(media, { recursive: true });

  for (const viewport of [{ width: 1280, height: 800 }, { width: 390, height: 844 }]) {
    const size = `${viewport.width}x${viewport.height}`;

    await scenario(`old save loads ${size}`, async () => {
      const { context, page, errors } = await openGame(browser, oldSave(), viewport);
      try {
        const saved = await readProfile(page);
        assert(saved.gems === 77, `gems changed to ${saved.gems}`);
        assert(saved.name === "Maya", "name lost");
        assert(saved.levels["k-angles-1"].stars === 1, "level progress lost");
        assert(saved.badges.includes("first-steps"), "badge lost");
        assert(Array.isArray(saved.titles.earned), "titles.earned missing");
        assert(saved.counters && saved.counters.candiesCleared === 0, "counters missing");
        const rookie = saved.titles.earned.filter((row) => row.id === "candy-rookie");
        assert(rookie.length === 1, `candy rookie earned ${rookie.length} times`);
        assert(!saved.titles.earned.some((row) => row.id === "gem-smasher"), "gem smasher earned too early");
        await page.evaluate(() => window.__CMQ.goto("profile"));
        await page.waitForSelector(".title-grid");
        const list = await cards(page);
        assert(list.length === 11, `expected 11 titles, saw ${list.length}`);
        const candy = list.find((card) => card.id === "candy-rookie");
        assert(candy.earned && !candy.disabled, "Candy Rookie should be earned and selectable");
        const locked = list.find((card) => card.id === "gem-crusher");
        assert(locked.locked && locked.disabled && locked.text.includes("Clear 5,000 candies in total"), "locked title missing how to earn");
        await noOverflow(page, `old profile ${size}`);
        assert(errors.length === 0, errors.join("\n"));
      } finally {
        await context.close();
      }
    });

    await scenario(`earn once, popup once, choice persists ${size}`, async () => {
      const { context, page, errors } = await openGame(browser, allSave(), viewport);
      try {
        let saved = await readProfile(page);
        const earnedIds = saved.titles.earned.map((row) => row.id);
        assert(new Set(earnedIds).size === 11 && earnedIds.length === 11, `earned ${earnedIds.join(",")}`);
        assert(saved.titles.selected === "math-genius", "seeded choice was cleared");
        await page.evaluate(() => window.__CMQ.goto("profile"));
        await page.waitForSelector('[data-id="star-collector"]');
        await page.click('[data-action="pick-title"][data-id="star-collector"]');
        await page.waitForSelector(".profile-title strong");
        saved = await readProfile(page);
        assert(saved.titles.selected === "star-collector", "click did not select");
        assert(saved.titles.earned.length === 11, "selecting duplicated an earn");
        await page.reload({ waitUntil: "domcontentloaded" });
        await page.waitForSelector(".dock");
        saved = await readProfile(page);
        assert(saved.titles.selected === "star-collector", "choice did not survive reload");
        assert(saved.titles.earned.length === 11, "reload duplicated earns");
        await page.evaluate(() => window.__CMQ.goto("profile"));
        await page.waitForSelector(".profile-title");
        const shown = await page.locator(".profile-title strong").innerText();
        assert(shown === "Star Collector", `profile shows ${shown}`);
        await page.evaluate(() => window.__CMQ.goto("map"));
        await page.waitForSelector(".title-hud");
        const ribbon = await page.locator(".title-hud").innerText();
        assert(ribbon === "Star Collector", `map ribbon is ${ribbon}`);
        const placed = await page.evaluate(() => {
          const who = document.querySelector(".who").getBoundingClientRect();
          const hud = document.querySelector(".title-hud").getBoundingClientRect();
          const scene = document.querySelector(".scene").getBoundingClientRect();
          const inside = hud.top >= who.top - 1 && hud.bottom <= who.bottom + 2 && hud.left >= who.left - 1 && hud.right <= who.right + 2;
          const overlaps = hud.bottom > scene.top + 1 && hud.top < scene.bottom;
          return { inside, overlaps };
        });
        assert(placed.inside, "ribbon is not inside the name chip");
        assert(!placed.overlaps, "ribbon overlaps the map");
        await page.evaluate(() => window.__CMQ.open("k-angles-1"));
        await page.waitForSelector(".board");
        assert(await page.locator(".title-hud").count() === 0, "ribbon showed during play");
        await noOverflow(page, `level ${size}`);
        await page.evaluate(() => window.__CMQ.win());
        await page.waitForSelector(".title-pop h2");
        assert((await page.locator(".title-pop h2").innerText()) === "New title earned!", "popup heading");
        const before = (await readProfile(page)).titles.seen.length;
        assert(before === 11, `seen ${before} after first popup`);
        await page.getByRole("button", { name: "Awesome!" }).click();
        assert(await page.locator(".title-pop").count() === 0, "popup stayed after dismiss");
        await page.evaluate(() => window.__CMQ.win());
        await page.waitForTimeout(300);
        assert(await page.locator(".title-pop").count() === 0, "popup repeated on the next win");
        assert((await readProfile(page)).titles.earned.length === 11, "second win duplicated a title");
        await page.reload({ waitUntil: "domcontentloaded" });
        await page.waitForSelector(".dock");
        await page.evaluate(() => window.__CMQ.win());
        await page.waitForTimeout(400);
        assert(await page.locator(".title-pop").count() === 0, "popup repeated after reload");
        const finalIds = (await readProfile(page)).titles.earned.map((row) => row.id);
        assert(new Set(finalIds).size === 11 && finalIds.length === 11, "titles changed after reload win");
        await noOverflow(page, `win ${size}`);
        assert(errors.length === 0, errors.join("\n"));
      } finally {
        await context.close();
      }
    });
  }

  if (shots) {
    await scenario("desktop profile and map screenshots", async () => {
      const { context, page, errors } = await openGame(browser, mixedSave(), { width: 1280, height: 800 });
      try {
        await page.evaluate(() => window.__CMQ.goto("profile"));
        await page.waitForSelector(".title-grid");
        const list = await cards(page);
        const earned = list.filter((card) => card.earned).map((card) => card.id).sort();
        assert(JSON.stringify(earned) === JSON.stringify(["candy-rookie", "gem-smasher", "math-genius", "quiz-wizard", "star-collector"]), earned.join(","));
        const locked = list.filter((card) => card.locked);
        assert(locked.length === 6, `locked ${locked.length}`);
        assert(locked.every((card) => card.text.startsWith("Bronze") || card.text.startsWith("Silver") || card.text.startsWith("Gold")), "locked card missing tier");
        assert(locked.every((card) => card.text.includes("How to earn:")), "locked card missing how to earn");
        const shown = await page.locator(".profile-title strong").innerText();
        assert(shown === "Math Genius", shown);
        await noOverflow(page, "desktop profile");
        await page.screenshot({ path: `${media}/candy-math-phase-a-profile.png` });
        await page.evaluate(() => window.__CMQ.goto("map"));
        await page.waitForSelector(".title-hud");
        await noOverflow(page, "desktop map");
        await page.screenshot({ path: `${media}/candy-math-phase-a-hud.png` });
        assert(errors.length === 0, errors.join("\n"));
      } finally {
        await context.close();
      }
    });

    await scenario("popup screenshot", async () => {
      const { context, page, errors } = await openGame(browser, popupSave(), { width: 1280, height: 800 });
      try {
        await page.evaluate(() => window.__CMQ.win());
        await page.waitForSelector(".title-pop");
        const names = await page.locator(".title-pop .profile-title strong").allInnerTexts();
        assert(JSON.stringify(names) === JSON.stringify(["Candy Rookie"]), names.join(","));
        assert((await page.locator(".title-pop h2").innerText()) === "New title earned!", "heading");
        await page.screenshot({ path: `${media}/candy-math-phase-a-popup.png` });
        const earned = (await readProfile(page)).titles.earned.map((row) => row.id);
        assert(JSON.stringify(earned) === JSON.stringify(["candy-rookie"]), earned.join(","));
        assert(errors.length === 0, errors.join("\n"));
      } finally {
        await context.close();
      }
    });

    await scenario("mobile profile screenshot", async () => {
      const { context, page, errors } = await openGame(browser, mixedSave(), { width: 390, height: 844 });
      try {
        await page.evaluate(() => window.__CMQ.goto("profile"));
        await page.waitForSelector(".title-grid");
        await noOverflow(page, "mobile profile");
        await page.screenshot({ path: `${media}/candy-math-phase-a-mobile.png` });
        await page.evaluate(() => window.__CMQ.goto("map"));
        await page.waitForSelector(".title-hud");
        await page.evaluate(() => window.__CMQ.open("k-angles-1"));
        await page.waitForSelector(".board");
        assert(await page.locator(".title-hud").count() === 0, "mobile play showed the ribbon");
        await noOverflow(page, "mobile level");
        assert(errors.length === 0, errors.join("\n"));
      } finally {
        await context.close();
      }
    });
  }
} finally {
  await browser.close();
}

const failed = results.filter((item) => !item.ok);
console.log(JSON.stringify({ passed: results.filter((item) => item.ok).length, failed: failed.length, url }, null, 2));
if (failed.length) process.exit(1);
