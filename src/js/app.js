import { QUESTIONS, SKILLS, TIME_LIMIT, questionsFor, displayChoice } from "./questions.js";
import { answersMatch } from "./answers.js";
import { LEVELS, WORLDS, worldById, levelsInKingdom, kingdomsIn, kingdomById, nextLevel, nextKingdom, kingdomOpen, planetOpen, planetSlides, kingdomSlides, starsFor } from "./levels.js";
import { createState, trySwap, clearCells, cellsInBurst, shuffleState, grantMoves, hint } from "./match3.js";
import { chibiSVG, ITEMS, TABS, itemsIn, sceneFile, spriteURL, wearField } from "./chibi.js";
import { figureSVG } from "./figures.js";
import { createAudio } from "./audio.js";
import { LEADERBOARD_CONFIG } from "./leaderboard.config.js";
import { createLeaderboard } from "./leaderboard.js";
import {
  loadDB, saveDB, createProfile, cleanName, kindName, hashPin, rankOf, worldStars,
  grantLevel, noteAnswer, buyItem, challengeView, nextPrize, mastery, collectBadges,
  BADGES, leaderRow, findItem, addGems, awardReviewGems, creditDailyProgress,
  DAILY_CROWNS, RAINBOW_CROWN,
} from "./storage.js";
import { activePet, hintBudget, itemLabel, nextHint, ownedPets, petName, resetPetName, setPetName, MAX_PET_NAME } from "./pets.js";
import {
  TITLES, cascadeCredit, markTitlesSeen, notePlayDay, recordProgress, selectTitle, selectedTitle, syncTitles, tierLabel, unseenTitles,
} from "./titles.js";
import { PAD, MAX_SKINS, activeSkin, addSkin, applySkin, attachPad, pickSkin, removeSkin, skinList } from "./skins.js";
import { inviteFriends, installApp, setupPWA, shareRowHTML, syncInstallButtons } from "./pwa.js";

const SHOP_TABS = [...TABS, { id: "skin", label: "Buttons" }];
const audio = createAudio();
const S = {
  screen: "login",
  db: loadDB(),
  profile: null,
  world: 1,
  kingdom: "angles",
  shopTab: "hat",
  boardScope: "all",
  boardTab: "online",
  boardRows: [],
  boardNote: "",
  run: null,
  question: null,
  review: null,
  timer: null,
  celebrate: null,
  selected: null,
  pointer: null,
  busy: false,
  draftName: "",
  draftBase: "girl",
  draftPin: "",
  draftPin2: "",
  formError: "",
  firstVisit: false,
  modal: null,
  storyStep: 0,
  storyReplay: "",
  tale: null,
  titleFanfare: null,
};

const leaderboard = createLeaderboard(resolveConfig(), () => S.db.profiles);
if (leaderboard.mode !== "supabase") S.boardTab = "device";

function resolveConfig() {
  const live = window.CANDY_MATH_CONFIG || {};
  return {
    supabaseUrl: (live.supabaseUrl || LEADERBOARD_CONFIG.supabaseUrl || "").trim(),
    supabaseAnonKey: (live.supabaseAnonKey || LEADERBOARD_CONFIG.supabaseAnonKey || "").trim(),
  };
}

function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
}

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function gemSVG(size = 28) {
  const id = `gem${Math.random().toString(36).slice(2, 7)}`;
  return `<svg class="gem" width="${size}" height="${size}" viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe6f7"/><stop offset=".35" stop-color="#ff4fa3"/><stop offset=".7" stop-color="#d423e0"/><stop offset="1" stop-color="#7a2cff"/></linearGradient></defs><path d="M32 3 58 24 32 62 6 24Z" fill="url(#${id})" stroke="#fff" stroke-width="2.5"/><path d="M6 24h52M32 3 18 24 32 62 46 24Z" fill="none" stroke="rgba(255,255,255,.8)" stroke-width="2"/><path d="M22 12 28 22 18 22Z" fill="rgba(255,255,255,.85)"/></svg>`;
}

function starSVG(on = true) {
  return `<svg width="14" height="14" viewBox="0 0 20 20" aria-hidden="true"><path d="m10 1 2.6 5.6L18 7.4l-4 4.1.9 6L10 14.8 5.1 17.5 6 11.5 2 7.4l5.4-.8Z" fill="${on ? "#ffd45a" : "rgba(255,255,255,.45)"}" stroke="${on ? "#e09a00" : "rgba(255,255,255,.7)"}" stroke-width="1"/></svg>`;
}

function chestSVG() {
  return `<svg width="72" height="56" viewBox="0 0 72 56" aria-hidden="true"><rect x="6" y="18" width="60" height="32" rx="6" fill="#c47a3a" stroke="#5a3874" stroke-width="3"/><path d="M6 30h60" stroke="#5a3874" stroke-width="3"/><path d="M10 18c0-10 12-16 26-16s26 6 26 16" fill="#e7a15a" stroke="#5a3874" stroke-width="3"/><rect x="32" y="26" width="8" height="10" rx="2" fill="#ffd45a" stroke="#5a3874" stroke-width="2"/></svg>`;
}

const CANDY_FILES = ["candy-heart", "candy-star-yellow", "candy-star-blue", "candy-star-green", "candy-orb", "candy-drop"];

function candySVG(cell) {
  const mark = cell.special ? `<span class="candy-mark ${cell.special}"></span>` : "";
  return `<span class="candy-wrap">${mark}<img class="candy" src="${spriteURL(`${CANDY_FILES[cell.type]}.png`)}" alt=""></span>`;
}

function powerArt(kind) {
  if (kind === "line") return "✨";
  if (kind === "color") return "🌈";
  if (kind === "shuffle") return "🔀";
  if (kind === "moves") return "👣";
  return "💣";
}

const POWER_LABEL = { bomb: "BOMB", line: "LINE CLEAR", color: "COLOR BOMB", shuffle: "SHUFFLE", moves: "EXTRA MOVES" };

let storageWarned = false;

function save() {
  if (saveDB(S.db) || storageWarned) return;
  storageWarned = true;
  const el = document.getElementById("toast");
  if (!el) return;
  toast("Progress can't be saved in this browser mode.");
}

function toast(message) {
  const el = document.getElementById("toast");
  el.textContent = message;
  el.hidden = false;
  clearTimeout(S.toastTimer);
  S.toastTimer = setTimeout(() => { el.hidden = true; }, 2400);
}

function overlay(html) {
  document.getElementById("overlay").innerHTML = html || "";
}

function stopTimer() {
  if (S.timer) clearInterval(S.timer);
  S.timer = null;
}

function playerChip(profile, options = {}) {
  const rank = rankOf(profile).name;
  const title = options.title ? selectedTitle(profile) : null;
  const ribbon = title ? `<span class="title-hud tier-${title.tier}">${esc(title.name)}</span>` : "";
  return `<button class="who" data-action="profile" type="button"><span class="who-face">${chibiSVG(profile.avatar, 46)}</span><span class="who-text"><span class="who-line"><strong>${esc(profile.name)}</strong>${ribbon}</span><em>${esc(rank)}</em></span></button>`;
}

function dock(active) {
  const items = [["review", "Quests"], ["shop", "Customize"], ["planets", "Planets"]];
  return `<nav class="dock">${items.map(([id, label]) => `<button type="button" data-action="${id}" class="${active === id ? "active" : ""}">${label}</button>`).join("")}</nav>`;
}

function soundButton() {
  return `<button class="icon-btn" type="button" data-action="sound" aria-label="${audio.muted ? "Unmute" : "Mute"}">${audio.muted ? "🔇" : "🔊"}</button>`;
}

function gemPanel(profile) {
  const prize = nextPrize(profile);
  const away = prize ? Math.max(0, prize.price - profile.gems) : 0;
  const unlock = findItem(profile.lastUnlock);
  const challengeStart = profile.challenge.start;
  const challenge = challengeView(profile);
  if (profile.challenge.start !== challengeStart) save();
  const pct = Math.min(100, Math.round((challenge.earned / challenge.goal) * 100));
  const field = unlock ? wearField(unlock) : "";
  const preview = unlock && field && field !== "accessory" && field !== "background"
    ? { ...profile.avatar, [field]: unlock.key }
    : profile.avatar;
  const art = unlock ? chibiSVG(preview, 92) : chestSVG();
  return `<aside class="gem-panel">
    <h2>Gem achievements</h2>
    <div class="total-label">Your total gems</div>
    <div class="total-row">${gemSVG(42)} ${profile.gems.toLocaleString("en-US")}</div>
    <div class="unlock-card">
      <div class="red-flag">New unlock</div>
      <div class="unlock-name">${unlock ? esc(itemLabel(profile, unlock)) : "Play a level to unlock a prize"}</div>
      ${art}
      ${unlock ? `<div class="new-flag" style="position:static;display:inline-block;margin-top:4px">NEW!</div>` : ""}
    </div>
    <div class="chest-block">
      <strong>Treasure chest</strong>
      <span class="away">${prize ? (away === 0 ? "Ready to open!" : `${away} gems away`) : "All prizes yours!"}</span>
      ${chestSVG()}
    </div>
    <button class="btn purple wide" type="button" data-action="shop">🎨 Customize</button>
    ${shareRowHTML()}
    <div class="challenge">
      <h3>Gem challenge</h3>
      <div class="ch-count">${gemSVG(18)} ${challenge.earned.toLocaleString("en-US")} of ${challenge.goal.toLocaleString("en-US")}</div>
      <div class="bar"><span style="width:${pct}%"></span></div>
      <div class="ch-meta"><span>📅 ${challenge.daysLeft} days left</span><span>Your contribution ${challenge.contribution}</span></div>
      <div class="reward-line">${challenge.done ? `<button class="btn gold tiny" type="button" data-action="cert">View certificate</button>` : "Reward: certificate"}</div>
    </div>
  </aside>`;
}

function loginHTML() {
  const profiles = Object.values(S.db.profiles);
  const picture = spriteURL(sceneFile("world", 1));
  return `<section class="login scene-page" style="background-image:url('${picture}')">
    <div class="title-block"><div class="ribbon">Candy Math Kingdoms</div><h1>Who's playing?</h1><p>Grade 4 math, match-3 style. Saved on this device.</p></div>
    ${profiles.length ? `<div class="profile-list">${profiles.map((profile) => `<button class="profile-pick ${S.draftName === profile.name ? "selected" : ""}" type="button" data-action="pick-name" data-name="${esc(profile.name)}">${chibiSVG(profile.avatar, 54)}<span><strong>${esc(profile.name)}</strong><br><small>${esc(rankOf(profile).name)}</small></span></button>`).join("")}</div>` : ""}
    <div class="card">
      <p class="base-label">Pick your explorer</p>
      <div class="bases">
        <button type="button" data-action="base" data-base="girl" class="${S.draftBase === "girl" ? "on" : ""}">${chibiSVG({ base: "girl" }, 72)}<span>Girl</span></button>
        <button type="button" data-action="base" data-base="boy" class="${S.draftBase === "boy" ? "on" : ""}">${chibiSVG({ base: "boy" }, 72)}<span>Boy</span></button>
      </div>
      <label for="name">Name</label>
      <input id="name" type="text" maxlength="16" autocomplete="nickname" value="${esc(S.draftName)}" data-bind="draftName" placeholder="Your first name">
      <label for="pin">4-digit PIN</label>
      <input id="pin" type="password" inputmode="numeric" maxlength="4" value="${esc(S.draftPin)}" data-bind="draftPin" placeholder="••••">
      <label for="pin2">Type the PIN again if you are new</label>
      <input id="pin2" type="password" inputmode="numeric" maxlength="4" value="${esc(S.draftPin2)}" data-bind="draftPin2" placeholder="••••">
      <p class="error">${esc(S.formError)}</p>
      <button class="btn pink wide" type="button" data-action="login">Play</button>
    </div>
  </section>`;
}


function pipSVG(size = 88) {
  return `<svg class="pip-sprite" viewBox="0 0 80 80" width="${size}" height="${size}" aria-hidden="true">
    <ellipse cx="40" cy="70" rx="18" ry="5" fill="rgba(80,20,80,.18)"/>
    <circle cx="40" cy="46" r="20" fill="#ffe38a"/>
    <circle cx="40" cy="46" r="20" fill="none" stroke="#f3c14a" stroke-width="2"/>
    <circle cx="33" cy="42" r="3.2" fill="#3b1d58"/>
    <circle cx="47" cy="42" r="3.2" fill="#3b1d58"/>
    <circle cx="34.2" cy="40.8" r="1.1" fill="#fff"/>
    <circle cx="48.2" cy="40.8" r="1.1" fill="#fff"/>
    <path d="M34 52c4 5 8 5 12 0" fill="none" stroke="#c73378" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M22 28l6 10 7-8 5 9 7-9 6 8 7-10-8 2-5-8-7 7-6-7-7 8z" fill="#ff4f9a" stroke="#c73378" stroke-width="1.4" stroke-linejoin="round"/>
    <circle cx="40" cy="18" r="3.2" fill="#ffe56a" stroke="#d59200" stroke-width="1"/>
  </svg>`;
}

function fogSVG(size = 100, shrink = false) {
  return `<svg class="fog-sprite${shrink ? " shrink" : ""}" viewBox="0 0 120 90" width="${size}" height="${Math.round(size * 0.75)}" aria-hidden="true">
    <ellipse cx="60" cy="52" rx="38" ry="24" fill="#9b7ad6"/>
    <ellipse cx="36" cy="48" rx="20" ry="18" fill="#b59ae8"/>
    <ellipse cx="86" cy="50" rx="22" ry="18" fill="#8a66c8"/>
    <ellipse cx="60" cy="36" rx="24" ry="16" fill="#cbb6f5"/>
    <circle cx="48" cy="48" r="4" fill="#3b1d58"/>
    <circle cx="70" cy="48" r="4" fill="#3b1d58"/>
    <path d="M50 62 q10 6 20 0" fill="none" stroke="#3b1d58" stroke-width="2.2" stroke-linecap="round"/>
    <circle cx="46" cy="46" r="1.2" fill="#fff"/>
    <circle cx="68" cy="46" r="1.2" fill="#fff"/>
  </svg>`;
}

function castRow(line, opts = {}) {
  const shrink = Boolean(opts.shrink);
  const showFog = opts.fog !== false;
  return `<div class="cast-row">
    <div class="cast-pip">${pipSVG(72)}<span class="speech">${esc(line)}</span></div>
    ${showFog ? `<div class="cast-fog">${fogSVG(96, shrink)}</div>` : ""}
  </div>`;
}

function confettiHTML() {
  if (reducedMotion()) return "";
  const colors = ["#ff4f9a", "#ffd45a", "#2fce72", "#2aa8f6", "#8b5cff", "#fff"];
  return `<div class="confetti" aria-hidden="true">${Array.from({ length: 24 }, (_, i) => {
    const left = 4 + (i * 17) % 92;
    const delay = (i % 8) * 40;
    const color = colors[i % colors.length];
    return `<i style="left:${left}%;background:${color};animation-delay:${delay}ms"></i>`;
  }).join("")}</div>`;
}

function winStars(count) {
  return `<div class="win-stars">${[1, 2, 3].map((n) => `<span class="win-star ${n <= count ? "on" : ""}" style="animation-delay:${(n - 1) * 120}ms">★</span>`).join("")}</div>`;
}

function musicScene() {
  if (S.screen === "login" || S.screen === "greet" || S.screen === "story" || S.screen === "tale") return "greet";
  if (S.screen === "planets" || S.screen === "kingdoms" || S.screen === "map" || S.screen === "help") return S.world === 2 ? "fructara" : "sugarnova";
  return "play";
}

function greetHTML() {
  const profile = S.profile;
  const hello = S.firstVisit ? "Welcome" : "Welcome back";
  const picture = spriteURL(sceneFile(profile.avatar.background, S.world));
  const streak = profile.streak || { days: 0, best: 0 };
  const rainbow = profile.crowns?.includes(RAINBOW_CROWN.id);
  const pips = DAILY_CROWNS.map((crown) => `<span class="streak-pip ${profile.crowns?.includes(crown.id) ? "on" : ""}" style="--crown:${crown.color}" title="${esc(crown.name)}"></span>`).join("");
  const crownDrop = rainbow || streak.days ? `<div class="crown-drop${rainbow ? " rainbow" : ""}" aria-hidden="true">👑</div>` : "";
  return `<section class="greet card scene-page" style="background-image:url('${picture}')">${crownDrop}${chibiSVG(profile.avatar, 180, { scene: true, world: S.world })}
    <h1>${hello}, ${esc(profile.name)}!</h1>
    <p class="rank-pill">${esc(rankOf(profile).name)}</p>
    <div class="streak-row"><span class="streak-label">Daily streak: ${streak.days || 0} day${streak.days === 1 ? "" : "s"}</span><div class="streak-pips">${pips}</div>${rainbow ? `<p class="rainbow-note">Rainbow Streak Crown unlocked!</p>` : ""}</div>
    <p>${S.firstVisit ? "This explorer is yours. Win levels, earn gems, and dress them up." : "Your stars, gems, and outfit were waiting here."}</p>
    <p class="session-hint">Today's idea: two quick levels, or about 10 minutes. You can stop anytime.</p>
    ${castRow("Pip is ready. Let's shoo that fog!")}
    <button class="btn pink wide" type="button" data-action="planets">Let's play!</button>
    ${shareRowHTML()}
  </section>`;
}

const NODES = [[22, 78], [40, 64], [24, 52], [42, 40], [62, 30], [44, 20], [66, 14], [82, 28], [64, 44], [82, 58]];

const STORY = [
  { image: "story-1-galaxy.jpg", text: "{name}, the Candy Galaxy is fading." },
  { image: "story-2-fog.jpg", fog: true, text: "Muddle Fog scrambled the numbers and hid the colors in every kingdom." },
  { image: "story-3-launch.jpg", pip: true, text: "Pip: Match candies, solve the lock, give us our colors back!" },
  { image: "planet-1-sugarnova.jpg", sky: true, start: true, text: "Sugarnova's Angle Arch is open. Let's go!" },
];

function storyHTML() {
  const slide = STORY[S.storyStep] || STORY[0];
  const text = slide.text.replaceAll("{name}", S.profile.name);
  const sky = slide.sky ? " story-sky" : "";
  return `${topbar()}<section class="story${sky}" style="background-image:url('${spriteURL(slide.image)}')">
    ${castRow(slide.pip ? text : "Pip is cheering for you!", { fog: slide.fog, shrink: false })}
    <div class="story-card">
      <p>${esc(text)}</p>
      <div class="story-actions">
        <button class="btn purple" type="button" data-action="story-skip">Skip</button>
        ${slide.start
          ? `<button class="btn pink" type="button" data-action="story-next">Start adventure</button>`
          : `<button class="btn pink" type="button" data-action="story-next">Next</button>`}
      </div>
    </div>
  </section>`;
}

function finishStory() {
  const back = S.storyReplay;
  S.storyReplay = "";
  if (back) {
    S.screen = back;
  } else {
    S.profile.seenStory = true;
    S.world = 1;
    S.kingdom = "angles";
    save();
    if (!S.profile.seenPlanets[1]) {
      openTale("planet");
      return;
    }
    S.screen = "kingdoms";
  }
  render();
}

function planetsHTML() {
  const profile = S.profile;
  const cards = WORLDS.map((world) => {
    const locked = world.locked || !planetOpen(profile, world.id);
    const note = world.locked ? "Coming soon" : locked ? "Earn 8 Sugarnova stars, or clear 2 kingdoms" : world.tagline;
    return `<button class="planet-card ${locked ? "locked" : ""}" type="button" data-action="pick-planet" data-world="${world.id}">
      <span class="planet-orb"><img src="${spriteURL(world.art)}" alt=""></span>
      <strong>${esc(world.name)}</strong>
      <small>${esc(note)}</small>
    </button>`;
  }).join("");
  const knockout = `<svg class="planet-knockout" width="0" height="0" aria-hidden="true"><filter id="planet-knockout" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  6 6 6 0 -0.8"/></filter></svg>`;
  return `${topbar()}<section class="galaxy">${knockout}<h1>Candy Galaxy</h1><p>Pick a planet. Each kingdom is one topic, with 10 levels inside.</p><div class="planet-grid">${cards}</div></section>${dock("planets")}`;
}

// ---- Pet names, pet hints, button skins ----

function petTagHTML(profile) {
  const pet = activePet(profile);
  return pet && profile.avatar.pet === pet.key ? `<div class="pet-tag">🐾 <span data-pet-label="${pet.id}"></span></div>` : "";
}

function petNamePanelHTML() {
  const pets = ownedPets(S.profile);
  if (!pets.length) return `<div class="pet-panel"><h3>Name your pet</h3><p>Buy a pet first. Then you can give it a name!</p></div>`;
  return `<div class="pet-panel"><h3>Name your pets</h3><p>Your pet gives you hints in quizzes, in its own voice.</p>${pets.map((pet) => `
    <div class="pet-row" data-pet-row="${pet.id}">
      <input class="pet-input" type="text" maxlength="${MAX_PET_NAME}" autocomplete="off" autocapitalize="words" spellcheck="false" data-pet-input="${pet.id}" aria-label="Name for ${esc(pet.name)}" placeholder="${esc(pet.name)}">
      <button class="btn green tiny" type="button" data-action="pet-rename" data-id="${pet.id}">Save</button>
      <button class="btn gold tiny" type="button" data-action="pet-reset" data-id="${pet.id}" aria-label="Reset name">Reset</button>
    </div>`).join("")}</div>`;
}

function skinPanelHTML() {
  const skins = skinList(S.profile);
  const on = activeSkin(S.profile);
  return `<div class="skin-panel">
    <h3>Draw your own buttons</h3>
    <p>Draw a design. Save it, and every button wears it!</p>
    <div class="draw-pad" data-skin-pad>
      <canvas width="512" height="320" aria-label="Drawing pad"></canvas>
      <div class="pad-tools colors">
        ${PAD.COLORS.map((color, i) => `<button type="button" class="swatch ${i === 0 ? "on" : ""}" data-pad-color="${color}" style="background:${color}" aria-label="Color ${i + 1}"></button>`).join("")}
      </div>
      <div class="pad-tools">
        ${PAD.SIZES.map((size, i) => `<button type="button" class="brush ${i === 1 ? "on" : ""}" data-pad-size="${size}" aria-label="Brush ${i + 1}"><i style="width:${Math.max(6, size)}px;height:${Math.max(6, size)}px"></i></button>`).join("")}
      </div>
      <div class="pad-tools">
        <button class="btn gold tiny" type="button" data-pad-tool="undo">↩ Undo</button>
        <button class="btn gold tiny" type="button" data-pad-tool="clear">Clear</button>
      </div>
      <button class="btn green wide" type="button" data-action="skin-save">Save as button style (${skins.length}/${MAX_SKINS})</button>
    </div>
    <h3>Your button styles</h3>
    <div class="skin-list">
      <button type="button" class="skin-chip ${on ? "" : "on"}" data-action="skin-pick" data-id="">Plain</button>
      ${skins.map((skin) => `<span class="skin-item"><button type="button" class="skin-chip ${on?.id === skin.id ? "on" : ""}" data-action="skin-pick" data-id="${esc(skin.id)}" style="background-image:url('${skin.png}')" aria-label="Use this drawing"></button><button type="button" class="skin-del" data-action="skin-del" data-id="${esc(skin.id)}" aria-label="Delete this drawing">✕</button></span>`).join("")}
    </div>
  </div>`;
}

// Runs after every render: fills in text that must be set as text, not HTML, and wires the pad.
function afterRender() {
  applySkin(S.profile);
  syncInstallButtons();
  if (!S.profile) return;
  document.querySelectorAll("[data-pet-label]").forEach((el) => { el.textContent = petName(S.profile, el.dataset.petLabel); });
  document.querySelectorAll("[data-pet-input]").forEach((el) => { el.value = petName(S.profile, el.dataset.petInput); });
  const pad = document.querySelector("[data-skin-pad]");
  if (pad) S.pad = attachPad(pad, (S.padStrokes ||= []));
  else S.pad = null;
  fillHintSlots();
}

function hintBucket() {
  return S.question || (S.review && S.review.phase === "ask" ? S.review : null);
}

function hintQuestion(bucket) {
  return bucket.q || bucket.queue?.[bucket.index];
}

function hintSlotHTML(explained) {
  if (explained || !S.profile || !activePet(S.profile)) return "";
  return `<div class="pet-hint-box" data-hint-slot><button class="btn purple tiny" type="button" data-action="pet-hint"></button><div class="pet-bubbles" aria-live="polite"></div></div>`;
}

function fillHintSlots() {
  const slot = document.querySelector("[data-hint-slot]");
  const bucket = hintBucket();
  const pet = S.profile && activePet(S.profile);
  if (!slot || !bucket || !pet) return;
  const used = bucket.hintsUsed || 0;
  const left = Math.max(0, hintBudget(pet) - used);
  const button = slot.querySelector("button");
  button.textContent = left ? `🐾 Ask ${petName(S.profile, pet)} for a hint (${left} left)` : `${petName(S.profile, pet)} has no more hints`;
  button.disabled = !left || bucket.done === true;
  const box = slot.querySelector(".pet-bubbles");
  box.textContent = "";
  for (const text of bucket.hintLog || []) {
    const line = document.createElement("p");
    line.className = "pet-bubble";
    line.textContent = text;
    box.appendChild(line);
  }
}

function askPetHint() {
  const bucket = hintBucket();
  const pet = S.profile && activePet(S.profile);
  if (!bucket || !pet || bucket.done) return;
  const now = Date.now();
  if (now < (S.hintLockUntil || 0)) return;
  S.hintLockUntil = now + 700;
  const q = hintQuestion(bucket);
  const hint = nextHint(q, pet, { hintsUsed: bucket.hintsUsed || 0, gone: bucket.gone || new Set(), choices: bucket.choices }, petName(S.profile, pet), (c) => displayChoice(q, c));
  if (!hint) return;
  bucket.hintsUsed = (bucket.hintsUsed || 0) + 1;
  bucket.hintLog = [...(bucket.hintLog || []), hint.text];
  recordProgress(S.profile, { petHintsUsed: 1 });
  save();
  if (hint.gone != null) {
    bucket.gone = new Set([...(bucket.gone || []), hint.gone]);
    const index = bucket.choices.indexOf(hint.gone);
    const el = document.querySelector(`[data-choice="${index}"]`);
    if (el) { el.disabled = true; el.classList.add("gone"); }
  }
  fillHintSlots();
}

function saveSkinFromPad() {
  if (!S.pad || S.skinBusy) return;
  if (S.pad.isEmpty()) { toast("Draw something first!"); return; }
  S.skinBusy = true;
  setTimeout(() => { S.skinBusy = false; }, 800);
  const result = addSkin(S.profile, S.pad.toPNG());
  if (!result.ok) {
    toast(result.reason === "full" ? `You can keep ${MAX_SKINS} styles. Delete one first.` : "That drawing could not be saved.");
    return;
  }
  S.padStrokes = [];
  save();
  render();
  toast("New button style saved!");
}

function renamePet(id, input) {
  const result = setPetName(S.profile, id, input?.value);
  if (!result.ok) {
    toast(result.reason === "empty" ? "Type a name first." : result.reason === "unkind" ? "Please pick a kind name with letters." : "You need to own this pet first.");
    return;
  }
  syncTitles(S.profile);
  save();
  render();
  toast(`Nice! Your pet is now ${result.name}.`);
}

function reducedMotion() {
  return typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function zoomPlanetThen(button, done) {
  audio.zoom();
  if (!button || reducedMotion()) {
    done();
    return;
  }
  const grid = button.closest(".planet-grid");
  const orb = button.querySelector(".planet-orb") || button;
  const rect = orb.getBoundingClientRect();
  const dx = window.innerWidth / 2 - (rect.left + rect.width / 2);
  const dy = window.innerHeight / 2 - (rect.top + rect.height / 2);
  const scale = Math.min(2.15, Math.min(window.innerWidth, window.innerHeight) / Math.max(rect.width, 1) * 0.62);
  grid?.classList.add("zooming");
  button.classList.add("zooming-in");
  button.style.transform = `translate(${dx}px, ${dy}px) scale(${scale})`;
  S.busy = true;
  setTimeout(() => {
    S.busy = false;
    done();
  }, 1000);
}

function taleSlides() {
  if (S.tale?.kind === "kingdom") return kingdomSlides(kingdomById(S.kingdom));
  return planetSlides(S.world);
}

function taleHTML() {
  const slides = taleSlides();
  const slide = slides[S.tale.step] || slides[0];
  const text = slide.text.replaceAll("{name}", S.profile.name);
  const sky = slide.sky ? " story-sky" : "";
  return `${topbar()}<section class="story${sky}" style="background-image:url('${spriteURL(slide.image)}')">
    ${castRow(text, { fog: true, shrink: Boolean(slide.start) })}
    <div class="story-card">
      <p>${esc(text)}</p>
      <div class="story-actions">
        <button class="btn purple" type="button" data-action="tale-skip">Skip</button>
        ${slide.start
          ? `<button class="btn pink" type="button" data-action="tale-next">Start</button>`
          : `<button class="btn pink" type="button" data-action="tale-next">Next</button>`}
      </div>
    </div>
  </section>`;
}

function openTale(kind, replay) {
  S.tale = { kind, step: 0, replay: replay || "" };
  S.screen = "tale";
  render();
}

function finishTale() {
  const tale = S.tale || { kind: "planet", replay: "" };
  S.tale = null;
  if (tale.replay) {
    S.screen = tale.replay;
    render();
    return;
  }
  if (tale.kind === "kingdom") {
    S.profile.seenKingdoms[S.kingdom] = true;
    save();
    go("map");
    return;
  }
  S.profile.seenPlanets[S.world] = true;
  save();
  go("kingdoms");
}

function kawaiiFace() {
  return `<ellipse cx="22" cy="38" rx="5" ry="3" fill="#ff7eab"/>
    <ellipse cx="42" cy="38" rx="5" ry="3" fill="#ff7eab"/>
    <ellipse cx="23.8" cy="31.6" rx="3.7" ry="4.4" fill="#2b1548"/>
    <ellipse cx="40.2" cy="31.6" rx="3.7" ry="4.4" fill="#2b1548"/>
    <ellipse cx="25.2" cy="30" rx="1.35" ry="1.55" fill="#fff"/>
    <ellipse cx="41.6" cy="30" rx="1.35" ry="1.55" fill="#fff"/>
    <path d="M26.5 42.2c2.8 4.2 8.2 4.2 11 0" fill="none" stroke="#2b1548" stroke-width="2.1" stroke-linecap="round"/>`;
}

function kawaiiSvg(id, size, body) {
  return `<svg class="kawaii-icon" viewBox="0 0 64 64" width="${size}" height="${size}" aria-hidden="true">${body}${kawaiiFace()}</svg>`;
}

function candySprinkles(extra = "") {
  return `${extra}
    <rect x="16" y="22" width="6.5" height="2.4" rx="1.2" fill="#7ad7ff" transform="rotate(-38 19 23)"/>
    <rect x="41" y="20" width="6.2" height="2.4" rx="1.2" fill="#ffe66b" transform="rotate(32 44 21)"/>
    <rect x="44" y="40" width="6" height="2.3" rx="1.2" fill="#b388ff" transform="rotate(-22 47 41)"/>
    <rect x="14" y="42" width="5.5" height="2.2" rx="1.1" fill="#7CFFB2" transform="rotate(18 17 43)"/>
    <circle cx="20" cy="36" r="1.6" fill="#fff"/>
    <circle cx="46" cy="32" r="1.5" fill="#ff7eb3"/>
    <path d="M18 28c1.1-1.6 3.2-1.6 4.2 0-1.3.4-2.2.4-4.2 0z" fill="#ff5ea8"/>
    <path d="M47 46c1-1.4 2.8-1.4 3.8 0-1.2.4-2 .4-3.8 0z" fill="#fff"/>
    <path d="M38 18l1.6 3.2 3.4.2-2.6 2.2.8 3.3L38 25.2l-3.2 1.7.8-3.3-2.6-2.2 3.4-.2z" fill="#ffe66b"/>`;
}

function candyKawaii(n, size) {
  const id = `ck-${n}-${size}`;
  const kind = (n - 1) % 6;
  if (kind === 0) {
    return kawaiiSvg(id, size, `<defs><radialGradient id="${id}g" cx=".32" cy=".28"><stop offset="0" stop-color="#ffe0f2"/><stop offset=".55" stop-color="#ff6eb8"/><stop offset="1" stop-color="#ff2f8a"/></radialGradient></defs>
      <circle cx="32" cy="36" r="22.5" fill="url(#${id}g)"/>
      <ellipse cx="24" cy="26" rx="10" ry="7" fill="#fff" opacity=".55"/>
      <path d="M18 22c6-8 22-8 28 1-8 4-20 3-28-1z" fill="#fff6fb" opacity=".9"/>
      <path d="M22 18c5-4 16-4 20 2-7 2-14 1-20-2z" fill="#fff"/>
      ${candySprinkles()}
      <ellipse cx="32" cy="12.5" rx="8.2" ry="9.2" fill="#ff2d62"/>
      <path d="M27.5 11.2l1.3 2.6 1.4-2.4" fill="none" stroke="#ffe27a" stroke-width="1.1" stroke-linecap="round"/>
      <path d="M32.8 9.8l.7 2.4" fill="none" stroke="#ffe27a" stroke-width="1.1" stroke-linecap="round"/>
      <path d="M22.5 11c4.5-2.2 8-7.6 9.5-11 1.6 3.6 5 8.6 9.6 11-6.2-1-13-1-19.1 0z" fill="#2fd36a"/>
      <path d="M28 8.5c1.4-3.2 4-5.5 4-5.5s2.4 2.4 4 5.6c-2.6-.6-5.4-.6-8 0z" fill="#22b85a"/>
      <ellipse cx="29" cy="9.5" rx="1.4" ry="1" fill="#fff" opacity=".45"/>`);
  }
  if (kind === 1) {
    return kawaiiSvg(id, size, `<defs><radialGradient id="${id}g" cx=".32" cy=".28"><stop offset="0" stop-color="#e6fff8"/><stop offset="1" stop-color="#12c8c4"/></radialGradient></defs>
      <ellipse cx="32" cy="40" rx="29" ry="9" fill="none" stroke="#ff8ad0" stroke-width="5.5"/>
      <circle cx="32" cy="34" r="20.5" fill="url(#${id}g)"/>
      <ellipse cx="24" cy="25" rx="9" ry="6" fill="#fff" opacity=".55"/>
      <ellipse cx="32" cy="38" rx="26" ry="7.2" fill="none" stroke="#ffc4ec" stroke-width="3.2"/>
      <path d="M8 38l2.2 4.4 4.6.3-3.6 3 .9 4.4L8 47.5 4 50.1l.9-4.4-3.6-3 4.6-.3z" fill="#ffe66b"/>
      <path d="M52 36l1.8 3.6 3.8.2-3 2.5.8 3.6L52 43.8l-3.4 2.1.8-3.6-3-2.5 3.8-.2z" fill="#fff"/>
      ${candySprinkles(`<circle cx="44" cy="24" r="1.7" fill="#ffe66b"/><circle cx="19" cy="44" r="1.6" fill="#ff7eb3"/>`)}`);
  }
  if (kind === 2) {
    return kawaiiSvg(id, size, `<defs><radialGradient id="${id}g" cx=".32" cy=".28"><stop offset="0" stop-color="#f8ecff"/><stop offset="1" stop-color="#b25cff"/></radialGradient></defs>
      <circle cx="32" cy="34" r="21.5" fill="url(#${id}g)"/>
      <path d="M32 14c8 0 16 4 18 12-6-4-14-4-20 0 2-5 1-9 2-12z" fill="#fff4a8"/>
      <path d="M14 30c8-16 24-16 32 2-10 3-22 1-32-2z" fill="#ffe27a"/>
      <path d="M18 36c10 14 22 12 28-2-10 4-20 2-28 2z" fill="#fff7c4" opacity=".85"/>
      <path d="M20 22c12-8 24 2 22 16" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" opacity=".55"/>
      <ellipse cx="24" cy="24" rx="8" ry="5.5" fill="#fff" opacity=".45"/>
      <circle cx="18" cy="42" r="1.6" fill="#ff7eb3"/><circle cx="46" cy="22" r="1.5" fill="#7CFFB2"/>`);
  }
  if (kind === 3) {
    return kawaiiSvg(id, size, `<defs><radialGradient id="${id}g" cx=".32" cy=".28"><stop offset="0" stop-color="#ffe4f0"/><stop offset="1" stop-color="#ff5aa8"/></radialGradient></defs>
      <circle cx="32" cy="34" r="21.5" fill="url(#${id}g)"/>
      <circle cx="32" cy="28" r="7.2" fill="#fff3c8"/>
      <circle cx="32" cy="28" r="3.4" fill="#ffd6e8"/>
      <ellipse cx="23" cy="24" rx="8" ry="5" fill="#fff" opacity=".5"/>
      ${candySprinkles(`<path d="M44 44c1.2-1.7 3.4-1.7 4.6 0-1.4.4-2.4.4-4.6 0z" fill="#ff4f9a"/>`)}`);
  }
  if (kind === 4) {
    return kawaiiSvg(id, size, `<defs><linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6b8"/><stop offset=".42" stop-color="#ffd24a"/><stop offset=".5" stop-color="#ff8ec8"/><stop offset=".58" stop-color="#ffd24a"/><stop offset="1" stop-color="#ffe08a"/></linearGradient></defs>
      <ellipse cx="32" cy="36" rx="23" ry="8.5" fill="#ff9ad0"/>
      <ellipse cx="32" cy="42" rx="22" ry="14" fill="#ffd45a"/>
      <ellipse cx="32" cy="26" rx="22" ry="14" fill="#ffe36a"/>
      <ellipse cx="32" cy="34" rx="22.5" ry="5.2" fill="#ff8ec4"/>
      <ellipse cx="24" cy="22" rx="9" ry="6" fill="#fff" opacity=".55"/>
      <circle cx="18" cy="40" r="1.5" fill="#ff5ea8"/><circle cx="46" cy="22" r="1.5" fill="#fff"/>`);
  }
  return kawaiiSvg(id, size, `<defs><radialGradient id="${id}g" cx=".32" cy=".28"><stop offset="0" stop-color="#e8fbff"/><stop offset="1" stop-color="#2ec8ff"/></radialGradient></defs>
    <ellipse cx="32" cy="40" rx="28.5" ry="8.5" fill="none" stroke="#c9a0ff" stroke-width="5.5"/>
    <circle cx="32" cy="34" r="20.5" fill="url(#${id}g)"/>
    <ellipse cx="24" cy="25" rx="9" ry="6" fill="#fff" opacity=".55"/>
    <ellipse cx="32" cy="38" rx="25.5" ry="7" fill="none" stroke="#e4d0ff" stroke-width="3"/>
    <path d="M7 40l2 4 4.2.2-3.2 2.8.8 4L7 48.4l-3.8 2.6.8-4-3.2-2.8 4.2-.2z" fill="#ffe66b"/>
    ${candySprinkles(`<circle cx="46" cy="24" r="1.7" fill="#ff7eb3"/>`)}`);
}

function fruitKawaii(n, size) {
  const id = `fk-${n}-${size}`;
  const kind = (n - 1) % 6;
  if (kind === 0) {
    return kawaiiSvg(id, size, `<path d="M32 13c12.5 0 21 11.5 21 24.5C53 51 43.5 58 32 58S11 51 11 37.5C11 24.5 19.5 13 32 13z" fill="#ff2d55"/>
      <path d="M21 20c6 2.5 10.5 2.5 18 0-2.4 9-7 13-9 13s-6.4-4-9-13z" fill="#ff6f88"/>
      <ellipse cx="26" cy="24" rx="7" ry="4.5" fill="#fff" opacity=".4"/>
      <circle cx="22" cy="28" r="1.15" fill="#fff27a"/><circle cx="40" cy="24" r="1.1" fill="#fff27a"/>
      <circle cx="18" cy="40" r="1.1" fill="#fff27a"/><circle cx="46" cy="38" r="1.15" fill="#fff27a"/>
      <circle cx="28" cy="48" r="1.05" fill="#fff27a"/><circle cx="38" cy="46" r="1.1" fill="#fff27a"/>
      <path d="M22 12c5-2.4 8.6-8 10-12 1.6 4 5.4 9.4 10.2 12-6.4-1.2-13.6-1.2-20.2 0z" fill="#2fd36a"/>
      <path d="M28 8.6c1.5-3.2 4-5.6 4-5.6s2.5 2.5 4 5.7c-2.6-.7-5.4-.7-8 0z" fill="#22b85a"/>`);
  }
  if (kind === 1) {
    return kawaiiSvg(id, size, `<defs><radialGradient id="${id}g" cx=".32" cy=".28"><stop offset="0" stop-color="#ffe7b0"/><stop offset="1" stop-color="#ff8a00"/></radialGradient></defs>
      <circle cx="32" cy="35" r="21.5" fill="url(#${id}g)"/>
      <path d="M32 16.5c3 6 3 16 0 26" fill="none" stroke="#ffc266" stroke-width="1.6" opacity=".7"/>
      <path d="M24 20c6 5 10 14 8 26" fill="none" stroke="#ffc266" stroke-width="1.4" opacity=".45"/>
      <path d="M40 20c-6 5-8 14-6 25" fill="none" stroke="#ffc266" stroke-width="1.4" opacity=".45"/>
      <ellipse cx="24" cy="25" rx="8" ry="5.5" fill="#fff" opacity=".45"/>
      <path d="M40 11c7 1.4 9.5 7 8 11.5-7.2-2.4-10.5-7-8-11.5z" fill="#2fd36a"/>
      <path d="M41 10c1 4 1 7 0 9" fill="none" stroke="#1a8a40" stroke-width="1.6" stroke-linecap="round"/>`);
  }
  if (kind === 2) {
    return kawaiiSvg(id, size, `<defs><radialGradient id="${id}g" cx=".32" cy=".28"><stop offset="0" stop-color="#fff9c2"/><stop offset="1" stop-color="#ffcc00"/></radialGradient></defs>
      <ellipse cx="32" cy="35" rx="18.5" ry="22.5" fill="url(#${id}g)"/>
      <path d="M32 13v-6" stroke="#2fd36a" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M32 9.5c5 2.4 8.5 1.2 10-1.6-4 .2-7.2-1-10 1.6z" fill="#2fd36a"/>
      <ellipse cx="24" cy="24" rx="7" ry="5" fill="#fff" opacity=".5"/>
      <path d="M18 28c-1.2 4-1 9 0 13" fill="none" stroke="#ffe066" stroke-width="2" opacity=".6"/>`);
  }
  if (kind === 3) {
    return kawaiiSvg(id, size, `<circle cx="22" cy="23" r="9.5" fill="#9b4dff"/><circle cx="43" cy="23" r="9.5" fill="#7a30f0"/>
      <circle cx="14" cy="36" r="9.8" fill="#8a3cf0"/><circle cx="50" cy="36" r="9.8" fill="#c075ff"/>
      <circle cx="24" cy="46" r="9" fill="#7c34e0"/><circle cx="41" cy="46" r="9" fill="#a24dff"/>
      <circle cx="32" cy="36" r="15.5" fill="#b056ff"/>
      <ellipse cx="26" cy="28" rx="6" ry="4" fill="#fff" opacity=".4"/>
      <path d="M32 16c0-8 5-11 9.5-10" fill="none" stroke="#2fd36a" stroke-width="3.2" stroke-linecap="round"/>`);
  }
  if (kind === 4) {
    return kawaiiSvg(id, size, `<path d="M12 22l20-14 20 14v22c0 12-9 20-20 20S12 56 12 44z" fill="#2fd36a"/>
      <path d="M16 24l16-11 16 11v20c0 10-7.2 16-16 16S16 54 16 44z" fill="#ff446c"/>
      <circle cx="24" cy="30" r="1.4" fill="#1a3d12"/><circle cx="36" cy="26" r="1.3" fill="#1a3d12"/>
      <circle cx="40" cy="40" r="1.3" fill="#1a3d12"/><circle cx="22" cy="42" r="1.2" fill="#1a3d12"/>
      <circle cx="32" cy="36" r="1.2" fill="#1a3d12"/>
      <ellipse cx="24" cy="26" rx="6" ry="4" fill="#fff" opacity=".35"/>`);
  }
  return kawaiiSvg(id, size, `<defs><radialGradient id="${id}g" cx=".38" cy=".3"><stop offset="0" stop-color="#ffe0d0"/><stop offset="1" stop-color="#ff7a48"/></radialGradient></defs>
    <circle cx="32" cy="36" r="20.5" fill="url(#${id}g)"/>
    <path d="M32 18c-2 10-2 18 0 28" fill="none" stroke="#ff9a70" stroke-width="2" opacity=".55"/>
    <path d="M40 14c7.5 2 10 9 7.5 13.5-8-3.2-11.5-8.5-7.5-13.5z" fill="#2fd36a"/>
    <ellipse cx="25" cy="28" rx="7" ry="5" fill="#fff" opacity=".45"/>
    <circle cx="46" cy="22" r="6" fill="#ff4f68"/>
    <circle cx="47.5" cy="20.5" r="2" fill="#fff" opacity=".4"/>`);
}

function kawaiiMascot(world) {
  return world === 2 ? fruitKawaii(2, 112) : candyKawaii(1, 112);
}

function kingdomsHTML() {
  const profile = S.profile;
  const world = worldById(S.world);
  const list = kingdomsIn(S.world);
  const currentId = (list.find((kingdom) => kingdomOpen(profile, kingdom) && levelsInKingdom(kingdom.id).filter((level) => profile.levels[level.id]?.stars > 0).length < 10)
    || [...list].reverse().find((kingdom) => kingdomOpen(profile, kingdom)) || list[0]).id;
  const iconFor = world.id === 2 ? fruitKawaii : candyKawaii;
  const cards = list.map((kingdom) => {
    const open = kingdomOpen(profile, kingdom);
    const done = levelsInKingdom(kingdom.id).filter((level) => profile.levels[level.id]?.stars > 0).length;
    const status = open ? `${done} / 10 levels` : "Locked";
    const current = kingdom.id === currentId;
    const badge = open
      ? `<span class="k-badge num">${kingdom.n}</span>`
      : `<span class="k-badge lock" aria-hidden="true"><svg viewBox="0 0 24 24" width="16" height="16"><path fill="#5a2800" d="M8 10.2V7.2a4 4 0 1 1 8 0v3h2.2v11.2H5.8V10.2Zm2.3-3a1.7 1.7 0 1 1 3.4 0v3H10.3Z"/><circle cx="12" cy="16.2" r="1.5" fill="#ffe08a"/></svg></span>`;
    return `<button class="kingdom-card tone-${(kingdom.n - 1) % 3} ${open ? "" : "locked"}${current ? " is-current" : ""}" type="button" data-action="pick-kingdom" data-id="${kingdom.id}" style="--i:${kingdom.n - 1}">
      <span class="k-sprinkles" aria-hidden="true"><i>✦</i><i>♡</i><i>✦</i><i>♡</i><i>✦</i></span>
      <span class="k-icon">${iconFor(kingdom.n, 58)}${badge}</span>
      <span class="k-copy"><strong>${esc(kingdom.name)}</strong><small>${status} · ${esc(kingdom.lesson)}</small></span>
      <span class="k-go" aria-hidden="true">›</span>
    </button>`;
  }).join("");
  return `${topbar()}<section class="sheet kingdoms-panel world-${world.id}">
    <div class="kingdoms-head">
      <div class="kingdoms-head-copy">
        <h1>${esc(world.name)} <span class="kingdoms-star" aria-hidden="true">★</span></h1>
        <p>${esc(world.tagline)}. Only kingdom 1 starts open. Finish all 10 levels to unlock the next kingdom.</p>
        <button class="story-pill" type="button" data-action="planet-story">Watch planet story <span class="play-dot" aria-hidden="true">▶</span></button>
      </div>
      <span class="kingdoms-mascot">${kawaiiMascot(world.id)}</span>
    </div>
    <div class="kingdom-list">${cards}</div>
  </section>${dock("planets")}`;
}

function mapHTML() {
  const profile = S.profile;
  const world = worldById(S.world);
  const kingdom = kingdomById(S.kingdom) || kingdomsIn(S.world)[0];
  const levels = levelsInKingdom(kingdom.id);
  const colors = ["blue", "purple", "green"];
  const current = levels.find((level) => !(profile.levels[level.id]?.stars > 0)) || levels[levels.length - 1];
  const d = NODES.map((point, index) => `${index ? "L" : "M"}${point[0]} ${point[1]}`).join(" ");
  const nodes = levels.map((level, index) => {
    const [x, y] = NODES[index];
    const stars = profile.levels[level.id]?.stars || 0;
    const open = level.n === 1 || (profile.levels[levels[index - 1].id]?.stars > 0);
    const starRow = `<span class="node-stars">${[1, 2, 3].map((n) => starSVG(n <= stars)).join("")}</span>`;
    return `<button class="node ${colors[index % 3]} ${level.id === current.id ? "current" : ""} ${open ? "" : "locked"}" style="left:${x}%;top:${y}%" type="button" data-action="level" data-id="${level.id}" aria-label="Level ${level.n}">${open ? level.n : "🔒"}${stars ? starRow : ""}</button>`;
  }).join("");
  const hero = NODES[current.n - 1];
  const picture = spriteURL(sceneFile(profile.avatar.background, S.world));
  return `${topbar({ title: true })}
    <div class="map-layout">
      <div>
        <div class="world-banners">
          <button class="ribbon wood" type="button" data-action="kingdoms"><span>${esc(kingdom.name)}<small>Kingdom ${kingdom.n} · ${esc(world.name)}</small></span></button>
        </div>
        <div class="scene" style="background-image:url('${picture}')">
          <svg class="scene-art" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <path d="${d}" fill="none" stroke="rgba(120,70,20,.35)" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="${d}" fill="none" stroke="#fff6d8" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="${d}" fill="none" stroke="#f0b429" stroke-width="1.2" stroke-dasharray="1.6 1.8" stroke-linecap="round"/>
          </svg>
          ${nodes}
          <div class="hero" style="left:${hero[0]}%;top:${hero[1]}%">${chibiSVG(profile.avatar, 92)}</div>
        </div>
        <div class="float-actions">
          <button class="round-btn back" type="button" data-action="kingdoms" aria-label="Kingdoms">←</button>
          <button class="btn gold tiny" type="button" data-action="kingdom-story">Watch story</button>
          <button class="round-btn help" type="button" data-action="help" aria-label="How to play">?</button>
        </div>
      </div>
      ${gemPanel(profile)}
    </div>
    ${dock("planets")}`;
}

function topbar(options = {}) {
  return `<header class="topbar">${playerChip(S.profile, options)}<span class="spacer"></span><button class="icon-btn" type="button" data-action="board" aria-label="Leaderboard">🏆</button>${soundButton()}</header>`;
}

function chosenTitleHTML(profile) {
  const title = selectedTitle(profile);
  if (!title) return `<p class="title-none">No title yet. Earn one below!</p>`;
  return `<div class="profile-title tier-${title.tier}"><span>${esc(tierLabel(title.tier))}</span><strong>${esc(title.name)}</strong></div>`;
}

function titleListHTML(profile) {
  const earned = new Set((profile.titles?.earned || []).map((row) => row.id));
  const selected = profile.titles?.selected;
  const cards = TITLES.map((title) => {
    const got = earned.has(title.id);
    const on = got && selected === title.id;
    return `<button type="button" class="title-card tier-${title.tier} ${got ? "earned" : "locked"} ${on ? "on" : ""}" data-action="pick-title" data-id="${title.id}" aria-pressed="${on ? "true" : "false"}" ${got ? "" : "disabled"}>
      <span class="title-tier">${esc(tierLabel(title.tier))}</span>
      <strong>${esc(title.name)}</strong>
      <small>${got ? (on ? "Showing under your name" : "Tap to show this title") : `How to earn: ${esc(title.how)}`}</small>
    </button>`;
  }).join("");
  return `<h2>Titles</h2><div class="title-grid">${cards}</div>`;
}

function titlePopHTML() {
  const fresh = S.titleFanfare || [];
  if (!fresh.length) return "";
  const cards = fresh.map((title) => `<div class="profile-title tier-${title.tier}"><span>${esc(tierLabel(title.tier))}</span><strong>${esc(title.name)}</strong></div><p class="title-how">${esc(title.how)}</p>`).join("");
  return `<div class="modal-back title-pop" role="dialog" aria-label="New title earned"><div class="modal"><h2>New title earned!</h2>${cards}<button class="btn pink wide" type="button" data-action="dismiss-title">Awesome!</button></div></div>`;
}

function prepareTitleFanfare() {
  if (!S.profile || Array.isArray(S.titleFanfare)) return;
  const fresh = unseenTitles(S.profile);
  if (fresh.length) {
    markTitlesSeen(S.profile, fresh.map((title) => title.id));
    save();
    audio.chime();
  }
  S.titleFanfare = fresh;
}

function itemEquipped(profile, item) {
  if (item.id === "acc-none") return ["neck", "face", "hair", "hand"].every((slot) => profile.avatar[slot] === "none");
  return profile.avatar[wearField(item)] === item.key;
}

function shopHTML() {
  const profile = S.profile;
  const tab = SHOP_TABS.some((item) => item.id === S.shopTab) ? S.shopTab : "hat";
  const items = itemsIn(tab);
  const reward = S.celebrate;
  const wonKingdom = reward?.level?.kingdom ? kingdomById(reward.level.kingdom) : null;
  const ending = reward?.level?.n === 10 ? wonKingdom?.ending || "" : "";
  const wonName = wonKingdom ? `${wonKingdom.name} ${reward.level.name}` : reward?.level?.name || "";
  const banner = reward ? `<div class="ribbon celebrate-sparkle">Level Complete!</div><p class="win-line"><strong>Great job, ${esc(profile.name)}!</strong> You got ${reward.gems} gems${reward.item ? ` + ${esc(reward.item.name)}!` : "!"}${reward.rankUp ? ` New rank: ${esc(reward.rank.name)}!` : ""}</p><p>${"★".repeat(reward.stars)}${"☆".repeat(3 - reward.stars)} · ${esc(wonName)}${ending ? ` · ${esc(ending)}` : ""}</p><div class="win-actions"><button class="btn pink wide" type="button" data-action="next-level">Next</button><div class="win-row"><button class="btn gold" type="button" data-action="replay">Replay</button><button class="btn purple" type="button" data-action="kingdom-map">Map</button></div></div>` : "";
  const cards = items.filter((item) => !item.retired).map((item) => {
    const art = item.slot === "background"
      ? spriteURL(item.file || sceneFile("world", S.world))
      : item.card ? spriteURL(item.card) : item.id === "acc-none" || item.id === "pet-none" ? "" : spriteURL(`${item.id}.png`);
    const need = item.price > 0 && !profile.owned.includes(item.id) ? Math.max(0, item.price - profile.gems) : 0;
    return {
      id: item.id,
      name: itemLabel(profile, item),
      owned: profile.owned.includes(item.id),
      equipped: itemEquipped(profile, item),
      price: item.price,
      art,
      thumb: item.slot === "background",
      need,
      fresh: profile.freshItem === item.id,
    };
  });
  const bases = ["girl", "boy"].map((base) => `<button type="button" data-action="base-equip" data-base="${base}" class="${(profile.avatar.base === "boy" ? "boy" : "girl") === base ? "on" : ""}">${chibiSVG({ ...profile.avatar, base }, 72)}<span>${base === "girl" ? "Girl" : "Boy"}</span></button>`).join("");
  return `${topbar()}<section class="sheet shop-head ${reward ? "just-won" : ""}">
    ${banner}
    ${chibiSVG(profile.avatar, reward ? 220 : 170, { scene: true, world: S.world })}
    <div class="bases">${bases}</div>
    <div class="name-tag">${esc(profile.name)}</div>
    ${petTagHTML(profile)}
    <div class="rank-pill">${esc(rankOf(profile).name)}</div>
    <div class="total-row" style="font-size:28px">${gemSVG(28)} ${profile.gems}</div>
    <div class="tabs">${SHOP_TABS.map((item) => `<button type="button" data-action="tab" data-tab="${item.id}" class="${tab === item.id ? "active" : ""}">${item.label}</button>`).join("")}</div>
    ${tab === "skin" ? skinPanelHTML() : `<div class="shop-grid">${cards.map((item) => `<button class="item-card ${item.owned ? "owned" : "locked"} ${item.equipped ? "equipped" : ""}" type="button" data-action="${item.base ? "base-equip" : "item"}" data-id="${item.id}" data-base="${item.base || ""}">
        ${item.fresh ? `<span class="new-flag">NEW!</span>` : ""}
        ${item.owned ? `<span class="check">✓</span>` : ""}
        ${item.art ? `<img class="item-icon${item.thumb ? " bg-thumb" : ""}" src="${item.art}" alt="">` : `<span class="item-icon item-none">None</span>`}
        <span class="item-name">${esc(item.name)}</span>
        ${item.owned || item.base ? "" : `<span class="price">🔒 ${item.price} ${gemSVG(14)}</span>${item.need ? `<small class="need-gems">Need ${item.need} more gems</small>` : ""}`}
      </button>`).join("")}</div>`}
    ${tab === "pet" ? petNamePanelHTML() : ""}
  </section>${dock("shop")}`;
}

function profileHTML() {
  const profile = S.profile;
  const rank = rankOf(profile);
  const stars = worldStars(profile, 1) + worldStars(profile, 2);
  const picture = spriteURL(sceneFile(profile.avatar.background, S.world));
  return `${topbar()}<section class="sheet scene-page" style="text-align:center;background-image:url('${picture}')">
    ${chibiSVG(profile.avatar, 160, { scene: true, world: S.world })}
    <div class="name-tag">${esc(profile.name)}</div>
    ${chosenTitleHTML(profile)}
    <p class="rank-pill">${esc(rank.name)}</p>
    ${titleListHTML(profile)}
    ${petTagHTML(profile)}
    <p>${esc(rank.next)}</p>
    <div class="stat-grid">
      <div class="stat"><b>${stars}</b><br>Stars</div>
      <div class="stat"><b>${profile.gems}</b><br>Gems</div>
      <div class="stat"><b>${profile.stats.correct}</b><br>Correct answers</div>
      <div class="stat"><b>${profile.stats.bestStreak}</b><br>Best answer streak</div>
      <div class="stat"><b>${profile.streak?.days || 0}</b><br>Daily streak</div>
      <div class="stat"><b>${profile.streak?.best || 0}</b><br>Best daily streak</div>
    </div>
    <h2>Daily crowns</h2>
    <div class="streak-pips big">${DAILY_CROWNS.map((crown) => `<span class="streak-pip ${profile.crowns?.includes(crown.id) ? "on" : ""}" style="--crown:${crown.color}" title="${esc(crown.name)}"></span>`).join("")}${profile.crowns?.includes(RAINBOW_CROWN.id) ? `<span class="streak-pip on rainbow" title="${esc(RAINBOW_CROWN.name)}"></span>` : ""}</div>
    <h2>Badges</h2>
    <div class="badge-grid">${BADGES.map((badge) => `<div class="badge ${profile.badges.includes(badge.id) ? "" : "off"}"><strong>${esc(badge.name)}</strong><br><small>${esc(badge.desc)}</small></div>`).join("")}</div>
    <button class="btn gold wide" type="button" data-action="cert">Certificate</button>
    <button class="btn gold wide" type="button" data-action="watch-story">Watch story</button>
    ${shareRowHTML()}
    <button class="btn blue wide" type="button" data-action="login">Switch player</button>
  </section>${dock("profile")}`;
}

function boardHTML() {
  const rows = S.boardTab === "device"
    ? Object.values(S.db.profiles).map((profile) => leaderRow(profile, S.boardScope)).sort((a, b) => b.stars - a.stars || b.gems - a.gems)
    : S.boardRows;
  const starLabel = S.boardScope === "world1" ? "Kingdom stars" : S.boardScope === "world2" ? "Forest stars" : S.boardScope === "week" ? "Week stars" : "Stars";
  const offlineNote = S.boardTab === "online" && leaderboard.mode === "local"
    ? `<p>The world board needs a free Supabase setup. Ask a grown-up to follow the README. Players on this device still show up here.</p>`
    : S.boardNote ? `<p>${esc(S.boardNote)}</p>` : "";
  return `${topbar()}<section class="sheet">
    <h1>Star Board</h1>
    <p>Names, ranks, stars, and gems only.</p>
    <div class="mode-switch">
      <button type="button" data-action="board-tab" data-tab="device" class="${S.boardTab === "device" ? "active" : ""}">This device</button>
      <button type="button" data-action="board-tab" data-tab="online" class="${S.boardTab === "online" ? "active" : ""}">Everyone</button>
    </div>
    <div class="filters">
      ${[["all", "All stars"], ["world1", "Sugarnova"], ["world2", "Fructara"], ["week", "This week"]].map(([id, label]) => `<button type="button" data-action="board-scope" data-scope="${id}" class="${S.boardScope === id ? "active" : ""}">${label}</button>`).join("")}
    </div>
    ${offlineNote}
    <div class="score-row"><span></span><span>Name</span><span>${starLabel}</span></div>
    ${rows.length ? rows.map((row, index) => `<div class="score-row"><b>${index + 1}</b><span><strong>${esc(row.name)}</strong><br><small>${esc(row.rank)}</small></span><span>${row.stars} ★<br>${row.gems} gems</span></div>`).join("") : `<p>No scores in this list yet. Win a level and your name will land here.</p>`}
  </section>${dock("board")}`;
}

function reviewHTML() {
  if (!S.review) {
    const groups = [1, 2].map((term) => {
      const skills = SKILLS.filter((skill) => skill.term === term);
      return `<h2>${term === 1 ? "Term 1 · Sugarnova" : "Term 2 · Fructara"}</h2>` + skills.map((skill) => {
        const pct = mastery(S.profile, skill.id);
        const tries = S.profile.skills[skill.id]?.tries || 0;
        return `<button class="topic" type="button" data-action="practice" data-skill="${skill.id}"><strong>${esc(skill.name)}</strong><span>${tries ? `${pct}%` : "New"}</span><span class="bar"><span style="width:${pct}%"></span></span><small>${esc(skill.lesson)}</small></button>`;
      }).join("");
    }).join("");
    return `${topbar()}<section class="sheet"><h1>Review quests</h1><p>Practice by topic. A short note follows every answer.</p><div class="topic-list">${groups}</div></section>${dock("review")}`;
  }
  const session = S.review;
  if (session.phase === "done") {
    const pct = mastery(S.profile, session.skill.id);
    return `${topbar()}<section class="sheet" style="text-align:center"><h1>Quest complete</h1><p>${esc(S.profile.name)}, you got ${session.right} of ${session.queue.length}.</p><p>${esc(session.skill.name)} mastery: ${pct}%</p><div class="bar"><span style="width:${pct}%"></span></div><button class="btn pink wide" type="button" data-action="review">Pick another topic</button></section>${dock("review")}`;
  }
  const q = session.queue[session.index];
  return `${topbar()}<section class="sheet"><p>${esc(session.skill.name)} · ${session.index + 1} of ${session.queue.length} · mastery ${mastery(S.profile, session.skill.id)}%</p>
    ${questionInner(q, session.phase === "explain")}
  </section>${dock("review")}`;
}

function helpHTML() {
  return `${topbar()}<section class="sheet"><h1>How to play</h1>
    <p>Each planet has a kingdom for every topic. Each kingdom has 10 levels. Finish them all to open the next kingdom. Fructara opens after 8 Sugarnova stars, or after you clear 2 kingdoms. Clear every Sugarnova kingdom to earn a special badge.</p>
    <p>Swipe three matching candies. Clear the score before your moves run out.</p>
    <p>A locked power-up shows up at random. Solve the math to use it. A wrong answer or a timeout pops the power-up, then shows the right answer.</p>
    <p>Easy questions give about 20 seconds, medium about 40, and hard multi-step questions about 75.</p>
    <p>Passed kingdoms pay gems and sometimes a new outfit. Gems buy more looks.</p>
    <button class="btn gold wide" type="button" data-action="watch-story">Watch story</button>
    <button class="btn purple wide" type="button" data-action="planets">Back to the planets</button>
  </section>${dock("map")}`;
}

function certHTML() {
  const profile = S.profile;
  const challengeStart = profile.challenge.start;
  const challenge = challengeView(profile);
  if (profile.challenge.start !== challengeStart) save();
  const ready = challenge.done || profile.badges.includes("gem-certificate");
  return `${topbar()}<section class="sheet">${ready ? `<article class="cert"><p>Candy Galaxy</p><h1>Gem Challenge Certificate</h1><p>This certifies that</p><h2>${esc(profile.name)}</h2><p>rank ${esc(rankOf(profile).name)}, explored Sugarnova and Fructara, and contributed ${challenge.earned.toLocaleString("en-US")} gems toward the ${challenge.goal.toLocaleString("en-US")} gem challenge.</p></article>` : `<h1>Certificate</h1><p>${esc(profile.name)}, the certificate unlocks at ${challenge.goal.toLocaleString("en-US")} gems in one challenge. You have contributed ${challenge.earned}.</p>`}<button class="btn gold wide" type="button" data-action="watch-story">Watch story</button><button class="btn purple wide" type="button" data-action="planets">Back to the planets</button></section>${dock("planets")}`;
}

function questionInner(q, explained, auto = false) {
  const figure = figureSVG(q.spec);
  const choices = S.question?.choices || S.review?.choices || [];
  const goneSet = (S.question || S.review)?.gone || new Set();
  const colors = ["pink", "blue", "green", "purple"];
  const choiceHTML = q.type === "mc"
    ? `<div class="choices">${choices.map((choice, index) => {
      const shown = displayChoice(q, choice);
      let mark = "";
      if (explained && choice === q.answer) mark = "correct";
      if (explained && S.review && choice === S.review.picked && choice !== q.answer) mark = "wrong";
      if (explained && S.question && choice === S.question.picked && choice !== q.answer) mark = "wrong";
      return `<button class="choice ${colors[index % 4]} ${shown.length > 28 ? "long" : ""} ${mark} ${goneSet.has(choice) ? "gone" : ""}" type="button" data-choice="${index}" ${explained || goneSet.has(choice) ? "disabled" : ""}>${esc(shown)}</button>`;
    }).join("")}</div>`
    : `<div class="draft" aria-live="polite">${esc((S.question || S.review).draft || "") || " "}</div>
      <div class="pad">${["1","2","3","4","5","6","7","8","9", q.answerFormat === "fraction" ? "/" : "C", "0", "⌫"].map((key) => `<button class="btn ${"blue"}" type="button" data-key="${key === "⌫" ? "back" : key === "C" ? "clear" : key}" ${explained ? "disabled" : ""}>${key}</button>`).join("")}</div>
      ${q.answerFormat === "fraction" ? `<button class="btn gold wide" type="button" data-key="space" ${explained ? "disabled" : ""}>space</button><p>Type a fraction like 3/4 or a mixed number like 1 3/4.</p>` : ""}
      <button class="btn green wide" type="button" data-action="submit-number" ${explained ? "disabled" : ""}>Check</button>`;
  const picked = S.question?.picked ?? S.review?.picked;
  const right = explained && picked != null && answersMatch(q, picked);
  const lead = right ? "Correct! Pip: Yes! The arch is glowing!" : S.review ? "Not quite." : "The power-up fizzled. Muddle Fog: Heh, that number slipped.";
  const continueLabel = right && S.question ? "I get it! +1 gem" : "Continue";
  const explain = explained ? `<div class="explain"><strong>${lead} Answer: ${esc(displayChoice(q, q.answer))}</strong><p>${esc(q.explain)}</p>${auto ? "" : `<button class="btn purple wide" type="button" data-action="next-explain">${continueLabel}</button>`}</div>` : `<button class="btn gold tiny" type="button" data-action="show-me">Show me</button>`;
  const seconds = Math.max(0, Math.ceil(((S.question || S.review)?.left || 0) / 1000));
  const total = (S.question || S.review)?.total || TIME_LIMIT[q.difficulty] * 1000;
  const left = (S.question || S.review)?.left ?? total;
  const circ = 201;
  const offset = circ * (1 - Math.max(0, left) / total);
  const warn = left / total < 0.45 ? "warn" : "";
  const danger = left / total < 0.2 ? "danger" : "";
  return `${figure}<div class="q-row"><div><p class="prompt">${esc(q.prompt)}</p></div><div class="timer ${warn} ${danger}"><svg viewBox="0 0 80 80"><circle class="track" cx="40" cy="40" r="32"/><circle class="prog" cx="40" cy="40" r="32" stroke-dasharray="${circ}" stroke-dashoffset="${offset}"/></svg><b>${seconds}s</b></div></div>${hintSlotHTML(explained)}${choiceHTML}${explain}`;
}

function levelHTML() {
  const level = S.run.level;
  const kingdom = kingdomById(level.kingdom);
  const picture = spriteURL(sceneFile(S.profile.avatar.background, level.world));
  return `<section class="level-screen candy-stage" style="background-image:url('${picture}')"><div class="scene-wash"></div>
    <header class="level-top">${playerChip(S.profile)}<div class="ribbon level-title">${esc(kingdom.name)} - Level ${level.n}</div><span class="gem-count">${gemSVG(22)} <b data-gems>${S.profile.gems}</b></span>${soundButton()}</header>
    <div class="hud"><div class="moves-pill">MOVES LEFT<b data-moves>${S.run.state.movesLeft}</b></div><div class="goal-pill"><small>${esc(level.goal.label)}</small><div class="bar"><span data-goal-bar></span></div><b data-goal></b></div></div>
    <p style="text-align:center;margin:4px 0;font-weight:700">${esc(level.name)} · ${esc(level.blurb)}</p>
    <div class="board-wrap"><div class="board"></div></div>
    <div id="qcard"></div>
    <div class="float-actions"><button class="round-btn back" type="button" data-action="leave" aria-label="Back to map">←</button><button class="btn gold tiny" type="button" data-action="hint">Hint</button></div>
  </section>`;
}

function render() {
  stopTimer();
  if (S.screen === "win" && S.profile) prepareTitleFanfare();
  const toastEl = document.getElementById("toast");
  if (toastEl) toastEl.hidden = true;
  const root = document.getElementById("app");
  const screens = { login: loginHTML, greet: greetHTML, story: storyHTML, tale: taleHTML, planets: planetsHTML, kingdoms: kingdomsHTML, map: mapHTML, shop: shopHTML, profile: profileHTML, board: boardHTML, review: reviewHTML, help: helpHTML, cert: certHTML, win: winHTML };
  if (S.screen === "level") {
    root.innerHTML = `<div class="sky playing">${levelHTML()}</div>`;
    applySkin(S.profile);
    requestAnimationFrame(() => {
      if (S.screen !== "level" || !S.run) return;
      syncBoard(S.run.state.grid, true);
      updateHUD();
      if (!S.profile.tutorial) overlay(`<div class="modal-back"><div class="modal"><h2>Match three!</h2><p>Swipe candies. A locked bomb needs a math answer before it will pop.</p><button class="btn pink wide" type="button" data-action="close-tutorial">Got it</button></div></div>`);
    });
    return;
  }
  const skyClass = S.screen === "planets" ? "sky galaxy-sky" : S.screen === "kingdoms" ? "sky kingdoms-sky" : "sky";
  const art = S.screen === "kingdoms" ? spriteURL(S.world === 2 ? "forest.jpg" : "kingdom.jpg") : "";
  const skyStyle = art ? ` style="background-image:linear-gradient(rgba(20,8,40,.18), rgba(20,8,40,.28)),url('${art}')"` : "";
  root.innerHTML = `<div class="${skyClass}"${skyStyle}>${screens[S.screen]()}</div>`;
  if (S.screen === "win") overlay(titlePopHTML());
  if (S.screen === "review" && S.review && S.review.phase === "ask") startTimer(() => answerReview(null));
  if (S.screen === "board" && S.boardTab === "online" && leaderboard.mode === "supabase" && !S.boardRows.length && !S.boardNote) loadOnline();
  audio.setScene(musicScene());
  if (S.screen === "win") animateGemCount(S.celebrate?.gems || 0);
  afterRender();
}

function updateHUD() {
  if (!S.run) return;
  const state = S.run.state;
  const level = S.run.level;
  const moves = document.querySelector("[data-moves]");
  const goal = document.querySelector("[data-goal]");
  const bar = document.querySelector("[data-goal-bar]");
  if (!moves) return;
  moves.textContent = state.movesLeft;
  if (level.goal.type === "clear") goal.textContent = `${state.goal.have} / ${state.goal.target}`;
  else goal.textContent = `${state.score.toLocaleString("en-US")} / ${level.goal.target.toLocaleString("en-US")}`;
  const pct = level.goal.type === "clear" ? state.goal.have / state.goal.target : Math.min(1, state.score / level.goal.target);
  bar.style.width = `${Math.round(pct * 100)}%`;
}

function syncBoard(grid, instant = false) {
  const board = document.querySelector(".board");
  if (!board) return;
  const size = board.clientWidth / 8;
  if (!size) {
    S.syncTries = (S.syncTries || 0) + 1;
    if (S.syncTries < 8) requestAnimationFrame(() => syncBoard(grid, instant));
    return;
  }
  S.syncTries = 0;
  board.classList.toggle("instant", instant);
  const existing = new Map([...board.querySelectorAll(".tile")].map((el) => [el.dataset.id, el]));
  const seen = new Set();
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const cell = grid[r][c];
      const id = String(cell.id);
      seen.add(id);
      let el = existing.get(id);
      const transform = `translate(${c * size}px, ${r * size}px)`;
      if (!el) {
        el = document.createElement("button");
        el.className = "tile";
        el.type = "button";
        el.dataset.id = id;
        el.innerHTML = candySVG(cell);
        el.style.width = `${size}px`;
        el.style.height = `${size}px`;
        board.appendChild(el);
        el.style.transform = instant ? transform : `translate(${c * size}px, ${(r - 8) * size}px)`;
        if (!instant) requestAnimationFrame(() => { el.style.transform = transform; });
      } else {
        el.style.width = `${size}px`;
        el.style.height = `${size}px`;
        el.style.transform = transform;
        if (el.dataset.kind !== `${cell.type}:${cell.special || ""}`) {
          el.innerHTML = candySVG(cell);
        }
      }
      el.dataset.kind = `${cell.type}:${cell.special || ""}`;
      el.dataset.r = String(r);
      el.dataset.c = String(c);
      el.classList.toggle("selected", Boolean(S.selected && S.selected.r === r && S.selected.c === c));
    }
  }
  for (const [id, el] of existing) {
    if (!seen.has(id)) {
      el.classList.add("burst");
      setTimeout(() => el.remove(), 180);
    }
  }
  if (instant) requestAnimationFrame(() => board.classList.remove("instant"));
  placeLock();
}

function placeLock() {
  const board = document.querySelector(".board");
  if (!board || !S.run) return;
  let badge = board.querySelector(".lock-badge");
  if (!S.run.lock) {
    badge?.remove();
    return;
  }
  const pos = findCell(S.run.lock.cellId);
  if (!pos) return;
  const size = board.clientWidth / 8;
  if (!badge) {
    badge = document.createElement("div");
    badge.className = "lock-badge";
    board.appendChild(badge);
  }
  badge.style.width = `${size}px`;
  badge.style.height = `${size}px`;
  badge.style.transform = `translate(${pos.c * size}px, ${pos.r * size}px)`;
  badge.innerHTML = `<div class="power-glow">${powerArt(S.run.lock.power)}<svg viewBox="0 0 32 32" width="42%" height="42%"><rect x="7" y="14" width="18" height="13" rx="3" fill="#5a3874"/><path d="M11 14v-3a5 5 0 0 1 10 0v3" fill="none" stroke="#ffd45a" stroke-width="2.4"/><circle cx="16" cy="20" r="1.6" fill="#ffd45a"/></svg></div>`;
}

function findCell(id) {
  const grid = S.run?.state.grid;
  if (!grid) return null;
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) if (grid[r][c].id === id) return { r, c, cell: grid[r][c] };
  return null;
}

function keepLock() {
  if (!S.run?.lock) return;
  if (!findCell(S.run.lock.cellId)) {
    const cells = S.run.state.grid.flat();
    S.run.lock.cellId = cells[Math.floor(Math.random() * cells.length)].id;
  }
}

async function playResult(result, extra = {}) {
  if (S.profile && S.run && result?.state) {
    const gained = Math.max(0, result.state.score - (S.run.state.score || 0));
    recordProgress(S.profile, {
      candiesCleared: gained,
      blasts: (result.blasts || 0) + (extra.blasts || 0),
      cascades3: cascadeCredit(result.phases),
    });
    save();
  }
  S.busy = true;
  if (result.swappedGrid) {
    audio.swap();
    syncBoard(result.swappedGrid);
    await wait(170);
  }
  for (const [combo, phase] of (result.phases || []).entries()) {
    audio.match(phase.clearIds.length, combo + 1);
    syncBoard(phase.grid);
    await wait(210);
  }
  if (!S.run) return;
  S.run.state = result.state;
  syncBoard(result.state.grid, true);
  keepLock();
  updateHUD();
  S.busy = false;
  if (result.state.status === "won") return onWin();
  if (result.state.status === "lost") return showLose();
  maybeSpawn();
}

async function onSwap(r1, c1, r2, c2) {
  if (!S.run || S.busy || S.question || S.modal) return;
  if (r2 < 0 || c2 < 0 || r2 > 7 || c2 > 7) return;
  const result = trySwap(S.run.state, r1, c1, r2, c2);
  S.selected = null;
  if (!result.ok) {
    if (result.reason === "nomatch") audio.bad();
    syncBoard(S.run.state.grid, true);
    return;
  }
  S.run.movesUsed = (S.run.movesUsed || 0) + 1;
  await playResult(result);
}

function selectTile(r, c) {
  if (!S.run || S.busy || S.question) return;
  const cell = S.run.state.grid[r][c];
  if (S.run.lock && S.run.lock.cellId === cell.id) {
    openQuestion();
    return;
  }
  if (S.selected && S.selected.r === r && S.selected.c === c) {
    S.selected = null;
    syncBoard(S.run.state.grid, true);
    return;
  }
  if (S.selected && Math.abs(S.selected.r - r) + Math.abs(S.selected.c - c) === 1) {
    const from = S.selected;
    S.selected = null;
    onSwap(from.r, from.c, r, c);
    return;
  }
  S.selected = { r, c };
  audio.tap();
  syncBoard(S.run.state.grid, true);
}

const LOCK_CHANCE = 0.65;
const LOCK_COOLDOWN_MS = 6000;

function maybeSpawn() {
  if (!S.run || S.run.lock || S.run.movesUsed < 2 || S.run.state.status !== "playing" || S.run.state.movesLeft < 3) return;
  // Pop-ups come more often (65% of moves, was 45%), but never within LOCK_COOLDOWN_MS of the last one closing.
  if (Date.now() - (S.run.lockClosedAt || 0) < LOCK_COOLDOWN_MS) return;
  const early = S.run.level.easyStart || (S.run.level.kingdom === "angles" && S.run.level.n <= 2);
  if (!early && Math.random() > LOCK_CHANCE) return;
  if (early && S.run.movesUsed > 2 && Math.random() > LOCK_CHANCE) return;
  const cells = S.run.state.grid.flat();
  const cell = cells[Math.floor(Math.random() * cells.length)];
  const power = ["bomb", "line", "color", "shuffle", "moves"][Math.floor(Math.random() * 5)];
  S.run.lock = { cellId: cell.id, power };
  placeLock();
  toast(`A locked ${POWER_LABEL[power].toLowerCase()} appeared. Tap it!`);
}

function shuffle(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function openQuestion(forced, options = {}) {
  if (!S.run || S.question) return;
  const pool = questionsFor(S.run.level.skills, S.run.level.difficulties);
  const fresh = pool.filter((q) => !S.run.used.has(q.id));
  const allowed = forced && S.run.level.skills.includes(forced.skill) ? forced : null;
  const source = fresh.length ? fresh : pool;
  const q = allowed || source[Math.floor(Math.random() * source.length)];
  S.run.used.add(q.id);
  const choices = options.order === "given" ? [...(q.choices || [])] : shuffle(q.choices || []);
  S.question = { q, power: S.run.lock?.power || "bomb", total: TIME_LIMIT[q.difficulty] * 1000, left: TIME_LIMIT[q.difficulty] * 1000, choices, draft: "", done: false, picked: null, wasCorrect: false };
  audio.harp();
  paintQuestion(false);
  startTimer(() => resolvePlay(null));
}

function paintQuestion(mode) {
  const host = document.getElementById("qcard");
  if (!host || !S.question) return;
  const power = POWER_LABEL[S.question.power] || "POWER-UP";
  host.className = "qcard";
  document.querySelector(".level-screen")?.classList.add("asking");
  const explained = mode === "wrong" || mode === "correct";
  host.innerHTML = `<h3>Solve to unlock the ${power}!</h3>${questionInner(S.question.q, explained, false)}`;
  fillHintSlots();
  if (S.run) requestAnimationFrame(() => S.run && syncBoard(S.run.state.grid, true));
}

function startTimer(onDone) {
  stopTimer();
  const bucket = () => (S.question ? S.question : S.review);
  S.timer = setInterval(() => {
    const item = bucket();
    if (!item || item.phase === "explain" || item.done) return stopTimer();
    item.left -= 100;
    const timer = document.querySelector(".timer");
    if (timer) {
      const total = item.total;
      const circ = 201;
      const offset = circ * (1 - Math.max(0, item.left) / total);
      const prog = timer.querySelector(".prog");
      if (prog) prog.setAttribute("stroke-dashoffset", String(offset));
      const label = timer.querySelector("b");
      if (label) label.textContent = `${Math.max(0, Math.ceil(item.left / 1000))}s`;
      timer.classList.toggle("warn", item.left / total < 0.45);
      timer.classList.toggle("danger", item.left / total < 0.2);
    }
    if (item.left <= 0) onDone();
  }, 100);
}

function resolvePlay(raw) {
  if (!S.question || S.question.done) return;
  S.question.done = true;
  stopTimer();
  const q = S.question.q;
  const correct = answersMatch(q, raw);
  const speedy = correct && S.question.left / S.question.total >= 0.5;
  S.question.picked = raw;
  S.question.wasCorrect = correct;
  const badges = noteAnswer(S.profile, q.skill, correct, speedy, false);
  S.question.badges = badges;
  recordProgress(S.profile, correct ? { quizCorrect: 1 } : { quizWrong: true });
  save();
  if (correct) {
    audio.good();
    audio.cheer();
    paintQuestion("correct");
    return;
  }
  audio.bad();
  paintQuestion("wrong");
}

async function activate(power) {
  if (!S.run) return;
  const state = S.run.state;
  const pos = S.run.lock ? findCell(S.run.lock.cellId) : null;
  S.run.lock = null;
  S.run.lockClosedAt = Date.now();
  placeLock();
  if (power === "moves") {
    S.run.state = grantMoves(state, 5);
    updateHUD();
    toast("+5 moves!");
    return;
  }
  if (power === "shuffle") {
    S.run.state = shuffleState(state);
    syncBoard(S.run.state.grid);
    toast("Shuffled!");
    return;
  }
  if (!pos) return;
  const ids = cellsInBurst(state, pos.r, pos.c, power);
  const blasts = power === "bomb" || power === "line" ? 1 : 0;
  await playResult(clearCells(state, ids), { blasts });
}

function closeWrongPower() {
  S.question = null;
  if (S.run) {
    S.run.lock = null;
    S.run.lockClosedAt = Date.now();
    placeLock();
  }
  const host = document.getElementById("qcard");
  if (host) host.innerHTML = "";
  document.querySelector(".level-screen")?.classList.remove("asking");
  if (S.run) requestAnimationFrame(() => S.run && syncBoard(S.run.state.grid, true));
  toast("The power-up fizzled.");
}

function onWin() {
  overlay("");
  audio.win();
  const level = S.run.level;
  const stars = starsFor(level, S.run.state);
  const reward = grantLevel(S.profile, level, stars, S.run.state.score);
  syncTitles(S.profile);
  S.titleFanfare = null;
  audio.star(stars);
  if (reward.item || reward.streak) audio.bell();
  S.celebrate = { ...reward, level, score: S.run.state.score };
  S.question = null;
  S.run = null;
  S.screen = "win";
  save();
  submitBoard();
  render();
}


function winHTML() {
  const profile = S.profile;
  const reward = S.celebrate;
  if (!reward) return `${topbar()}<section class="sheet"><h1>Nice work!</h1><button class="btn pink wide" type="button" data-action="planets">Back to the planets</button></section>${dock("planets")}`;
  const kingdom = reward.level?.kingdom ? kingdomById(reward.level.kingdom) : null;
  const ending = reward.level?.n === 10 ? kingdom?.ending || "" : "";
  const shrink = reward.level?.n === 10;
  const pipLine = ending ? `Pip: Yes! ${ending}` : "Pip: Sparkle time! You got it!";
  const itemNote = reward.item ? `New prize: ${itemLabel(S.profile, reward.item)}!` : reward.gems ? "Gems added to your pouch!" : "You did it!";
  const streakNote = reward.streak ? `Daily streak: ${reward.streak.days} day${reward.streak.days === 1 ? "" : "s"}! +${reward.streak.gems} gems` : "";
  return `${topbar()}<section class="win-show">
    ${confettiHTML()}
    ${castRow(pipLine, { fog: true, shrink })}
    <h1>You did it, ${esc(profile.name)}!</h1>
    ${winStars(reward.stars || 1)}
    <p class="win-line">${esc(kingdom ? `${kingdom.name} · ${reward.level.name}` : reward.level?.name || "Level complete")}</p>
    ${ending ? `<p class="win-ending">${esc(ending)}</p>` : ""}
    <div class="gem-count-up">${gemSVG(36)} <b data-gem-count>${reducedMotion() ? reward.gems : 0}</b> gems</div>
    ${streakNote ? `<p class="streak-win">${esc(streakNote)}${reward.streak.crown ? ` · ${esc(reward.streak.crown.name)}!` : ""}${reward.streak.rainbow ? " · Rainbow Streak Crown!" : ""}</p>` : ""}
    <p class="win-item">${esc(itemNote)}${reward.rankUp ? ` New rank: ${esc(reward.rank.name)}!` : ""}</p>
    <div class="win-actions">
      <button class="btn pink wide" type="button" data-action="next-level">Next</button>
      <div class="win-row">
        <button class="btn gold" type="button" data-action="replay">Replay</button>
        <button class="btn purple" type="button" data-action="kingdom-map">Map</button>
      </div>
      <button class="btn green wide" type="button" data-action="dress-up">Dress up</button>
    </div>
    <div class="win-chibi toon-pop">${chibiSVG(profile.avatar, 140, { scene: true, world: S.world })}</div>
  </section>${dock("shop")}`;
}

function showLose() {
  audio.lose();
  const level = S.run.level;
  overlay(`<div class="modal-back"><div class="modal"><h2>Out of moves</h2><p>${esc(S.profile.name)}, ${esc(level.name)} is still waiting. Your score was ${S.run.state.score.toLocaleString("en-US")}.</p><button class="btn pink wide" type="button" data-action="retry">Try again</button><button class="btn purple wide" type="button" data-action="give-up">Back to map</button></div></div>`);
}

function goNextLevel() {
  const level = S.celebrate?.level;
  if (!level?.id) return go("kingdoms");
  const following = nextLevel(level);
  if (following) return startLevel(following.id);
  const kingdom = kingdomById(level.kingdom);
  const next = kingdom && nextKingdom(kingdom);
  if (!next) return go("kingdoms");
  S.kingdom = next.id;
  S.world = next.world;
  openTale("kingdom");
}

function startLevel(id) {
  const level = LEVELS.find((item) => item.id === id);
  if (!level) return;
  const planet = worldById(level.world);
  if (planet?.locked) {
    toast("Coming soon.");
    return;
  }
  if (!planetOpen(S.profile, level.world)) {
    toast("Earn 8 Sugarnova stars, or clear 2 kingdoms, to unlock Fructara.");
    return;
  }
  const kingdom = kingdomById(level.kingdom);
  if (!kingdomOpen(S.profile, kingdom)) {
    toast("Finish all 10 levels in the previous kingdom.");
    return;
  }
  const levels = levelsInKingdom(level.kingdom);
  const previous = levels.find((item) => item.n === level.n - 1);
  if (previous && !(S.profile.levels[previous.id]?.stars > 0)) {
    toast("Clear the earlier level first.");
    return;
  }
  S.kingdom = level.kingdom;
  S.world = level.world;
  S.run = { level, state: createState(level, (Date.now() + level.n * 97) >>> 0), used: new Set(), lock: null, movesUsed: 0 };
  S.question = null;
  S.selected = null;
  S.celebrate = null;
  S.titleFanfare = null;
  S.screen = "level";
  overlay("");
  render();
}

function startReview(skillId) {
  const skill = SKILLS.find((item) => item.id === skillId);
  const pool = QUESTIONS.filter((q) => q.skill === skillId);
  const queue = shuffle(pool).slice(0, 8);
  S.review = { skill, queue, index: 0, phase: "ask", right: 0, choices: shuffle(queue[0].choices || []), draft: "", left: TIME_LIMIT[queue[0].difficulty] * 1000, total: TIME_LIMIT[queue[0].difficulty] * 1000, picked: null };
  S.screen = "review";
  render();
}

function answerReview(raw) {
  const session = S.review;
  if (!session || session.phase !== "ask") return;
  stopTimer();
  const q = session.queue[session.index];
  const correct = answersMatch(q, raw);
  session.picked = raw;
  session.phase = "explain";
  if (correct) session.right += 1;
  const speedy = correct && session.left / session.total >= 0.5;
  noteAnswer(S.profile, q.skill, correct, speedy, true);
  if (correct) addReviewGem();
  save();
  if (correct) audio.good();
  else audio.bad();
  render();
}

function addReviewGem() {
  awardReviewGems(S.profile);
  const streak = creditDailyProgress(S.profile, "review");
  if (streak) {
    audio.bell();
    toast(`Daily streak: ${streak.days} day${streak.days === 1 ? "" : "s"}! +${streak.gems} gems`);
  }
}

function nextReview() {
  const session = S.review;
  if (session.index + 1 >= session.queue.length) {
    session.phase = "done";
    collectBadges(S.profile);
    save();
    render();
    return;
  }
  session.index += 1;
  const q = session.queue[session.index];
  session.phase = "ask";
  session.choices = shuffle(q.choices || []);
  session.draft = "";
  session.picked = null;
  session.hintsUsed = 0;
  session.hintLog = [];
  session.gone = new Set();
  session.total = TIME_LIMIT[q.difficulty] * 1000;
  session.left = session.total;
  render();
}

async function loadOnline() {
  S.boardNote = "Loading the world board…";
  try {
    const result = await leaderboard.list(S.boardScope);
    S.boardRows = result.rows || [];
    S.boardNote = result.ok ? "" : (result.error || "Showing this device instead.");
    if (!result.ok) S.boardTab = "device";
  } catch (error) {
    S.boardNote = "The world board did not answer. Showing this device.";
    S.boardTab = "device";
  }
  if (S.screen === "board") render();
}

let boardChain = Promise.resolve();

function submitBoard() {
  const profile = S.profile;
  if (!profile || leaderboard.mode !== "supabase") return boardChain;
  boardChain = boardChain.then(async () => {
    if (S.profile !== profile) return;
    await leaderboard.submit(profile);
    save();
  }).catch((error) => {
    console.warn(error);
  });
  return boardChain;
}

function typeKey(key) {
  const bucket = S.question || (S.review && S.review.phase === "ask" ? S.review : null);
  if (!bucket || bucket.done) return;
  if (key === "back") bucket.draft = (bucket.draft || "").slice(0, -1);
  else if (key === "clear") bucket.draft = "";
  else if (key === "space") bucket.draft = `${bucket.draft || ""} `;
  else if ((bucket.draft || "").length < 12) bucket.draft = `${bucket.draft || ""}${key}`;
  const draft = document.querySelector(".draft");
  if (draft) draft.textContent = bucket.draft || " ";
}

function go(screen) {
  if (screen === "shop") S.profile.freshItem = null;
  S.screen = screen;
  if (screen !== "review") S.review = null;
  if (screen !== "shop" && screen !== "win") S.celebrate = null;
  S.titleFanfare = null;
  overlay("");
  save();
  render();
}

function animateGemCount(target) {
  const label = document.querySelector("[data-gem-count]");
  if (!label) return;
  if (reducedMotion() || target <= 0) {
    label.textContent = String(target);
    return;
  }
  const start = performance.now();
  const tick = (now) => {
    const t = Math.min(1, (now - start) / 700);
    label.textContent = String(Math.round(target * t));
    if (t < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

function onClick(event) {
  const tile = event.target.closest(".tile");
  if (tile) return;
  const choice = event.target.closest("[data-choice]");
  if (choice && !choice.disabled) {
    const index = Number(choice.dataset.choice);
    if (S.question) resolvePlay(S.question.choices[index]);
    else if (S.review) answerReview(S.review.choices[index]);
    return;
  }
  const key = event.target.closest("[data-key]");
  if (key) {
    typeKey(key.dataset.key);
    return;
  }
  const button = event.target.closest("[data-action]");
  if (!button) return;
  const action = button.dataset.action;
  audio.unlock();
  audio.tap();
  if (action === "login") {
    if (S.screen === "login") submitLogin();
    else switchPlayer();
  } else if (action === "pick-name") {
    S.draftName = button.dataset.name;
    render();
  } else if (action === "sound") {
    audio.toggle();
    render();
  } else if (action === "map") go("map");
  else if (action === "planets") go("planets");
  else if (action === "watch-story") {
    S.storyReplay = S.screen;
    S.storyStep = 0;
    S.screen = "story";
    render();
  } else if (action === "story-skip") finishStory();
  else if (action === "story-next") {
    const slide = STORY[S.storyStep];
    if (slide?.start || S.storyStep >= STORY.length - 1) finishStory();
    else {
      S.storyStep += 1;
      render();
    }
  } else if (action === "pick-planet") {
    const world = worldById(Number(button.dataset.world));
    if (!world || world.locked) {
      toast("Coming soon.");
      return;
    }
    if (!planetOpen(S.profile, world.id)) {
      toast("Earn 8 Sugarnova stars, or clear 2 kingdoms, to unlock Fructara.");
      return;
    }
    if (S.busy) return;
    zoomPlanetThen(button, () => {
      S.world = world.id;
      S.kingdom = kingdomsIn(world.id)[0].id;
      if (!S.profile.seenPlanets[world.id]) openTale("planet");
      else go("kingdoms");
    });
  } else if (action === "kingdoms") go("kingdoms");
  else if (action === "pick-kingdom") {
    const kingdom = kingdomById(button.dataset.id);
    if (!kingdom || !kingdomOpen(S.profile, kingdom)) {
      toast("Finish all 10 levels in the previous kingdom.");
      return;
    }
    S.kingdom = kingdom.id;
    S.world = kingdom.world;
    if (!S.profile.seenKingdoms[kingdom.id]) openTale("kingdom");
    else go("map");
  } else if (action === "planet-story") openTale("planet", "kingdoms");
  else if (action === "kingdom-story") openTale("kingdom", "map");
  else if (action === "tale-skip") finishTale();
  else if (action === "tale-next") {
    const slides = taleSlides();
    const slide = slides[S.tale?.step || 0];
    if (slide?.start || (S.tale?.step || 0) >= slides.length - 1) finishTale();
    else {
      S.tale.step += 1;
      render();
    }
  } else if (action === "next-level") goNextLevel();
  else if (action === "replay") {
    const id = S.celebrate?.level?.id;
    if (id) startLevel(id);
  } else if (action === "kingdom-map") {
    const level = S.celebrate?.level;
    if (level?.kingdom) {
      S.kingdom = level.kingdom;
      S.world = level.world;
    }
    go("map");
  }
  else if (action === "dress-up") {
    S.celebrate = null;
    S.screen = "shop";
    overlay("");
    render();
  }
  else if (action === "shop") go("shop");
  else if (action === "profile") go("profile");
  else if (action === "help") go("help");
  else if (action === "cert") go("cert");
  else if (action === "review") {
    S.review = null;
    go("review");
  } else if (action === "board") {
    S.screen = "board";
    S.boardNote = "";
    render();
  } else if (action === "board-tab") {
    S.boardTab = button.dataset.tab;
    S.boardRows = [];
    S.boardNote = "";
    render();
  } else if (action === "board-scope") {
    S.boardScope = button.dataset.scope;
    S.boardRows = [];
    render();
  } else if (action === "world") {
    const world = Number(button.dataset.world);
    if (world === 3) {
      toast("Coming soon.");
      return;
    }
    if (world === 2 && !planetOpen(S.profile, 2)) {
      toast("Earn 8 Sugarnova stars, or clear 2 kingdoms, to unlock Fructara.");
      return;
    }
    S.world = world;
    render();
  } else if (action === "level") startLevel(button.dataset.id);
  else if (action === "leave") {
    overlay(`<div class="modal-back"><div class="modal"><h2>Leave this level?</h2><p>Your moves on this try will not be saved.</p><button class="btn pink wide" type="button" data-action="give-up">Leave</button><button class="btn purple wide" type="button" data-action="stay">Keep playing</button></div></div>`);
  } else if (action === "stay") overlay("");
  else if (action === "give-up") {
    S.run = null;
    S.question = null;
    go("map");
  } else if (action === "retry") startLevel(S.run.level.id);
  else if (action === "close-tutorial") {
    S.profile.tutorial = true;
    save();
    overlay("");
  } else if (action === "hint") {
    if (!S.run || S.busy || S.question) return;
    const move = hint(S.run.state);
    if (!move) return toast("No move found. A shuffle would help.");
    S.selected = { r: move.r1, c: move.c1 };
    syncBoard(S.run.state.grid, true);
    toast("Try the glowing candy.");
  } else if (action === "show-me") {
    if (S.question) resolvePlay("__show__");
    else if (S.review) answerReview("__show__");
  } else if (action === "next-explain") {
    if (S.question) {
      if (S.question.wasCorrect) {
        if (!S.question.bonusGiven) {
          addGems(S.profile, 1);
          S.question.bonusGiven = true;
          save();
        }
        const power = S.question.power;
        const badges = S.question.badges || [];
        S.question = null;
        const host = document.getElementById("qcard");
        if (host) host.innerHTML = "";
        document.querySelector(".level-screen")?.classList.remove("asking");
        if (badges.length) toast(`Badge: ${BADGES.find((badge) => badge.id === badges[0])?.name || badges[0]}`);
        activate(power);
      } else closeWrongPower();
    } else nextReview();
  } else if (action === "submit-number") {
    if (S.question) resolvePlay(S.question.draft);
    else if (S.review) answerReview(S.review.draft);
  } else if (action === "tab") {
    S.shopTab = button.dataset.tab;
    render();
  } else if (action === "base") {
    S.draftBase = button.dataset.base === "boy" ? "boy" : "girl";
    render();
  } else if (action === "base-equip") {
    S.profile.avatar.base = button.dataset.base === "boy" ? "boy" : "girl";
    save();
    render();
  } else if (action === "skin") {
    S.profile.avatar.skin = button.dataset.skin;
    save();
    render();
  } else if (action === "item") {
    const item = ITEMS.find((entry) => entry.id === button.dataset.id);
    const result = buyItem(S.profile, item);
    save();
    render();
    if (!result.ok) toast(`You need ${item.price - S.profile.gems} more gems.`);
    else if (!result.equipped) {
      toast(`${itemLabel(S.profile, item)} is yours!`);
      if (item.price > 0) submitBoard();
    }
  } else if (action === "practice") startReview(button.dataset.skill);
  else if (action === "invite") inviteFriends(toast);
  else if (action === "install") installApp(toast);
  else if (action === "pick-title") {
    if (button.disabled) return;
    if (selectTitle(S.profile, button.dataset.id)) {
      save();
      render();
      const title = selectedTitle(S.profile);
      if (title) toast(`${title.name} is showing!`);
    }
  } else if (action === "dismiss-title") {
    S.titleFanfare = [];
    document.querySelector(".title-pop")?.remove();
  }
  else if (action === "pet-hint") askPetHint();
  else if (action === "pet-rename") renamePet(button.dataset.id, document.querySelector(`[data-pet-input="${button.dataset.id}"]`));
  else if (action === "pet-reset") {
    resetPetName(S.profile, button.dataset.id);
    save();
    render();
    toast("Name reset.");
  } else if (action === "skin-save") saveSkinFromPad();
  else if (action === "skin-pick") {
    pickSkin(S.profile, button.dataset.id);
    save();
    render();
  } else if (action === "skin-del") {
    removeSkin(S.profile, button.dataset.id);
    save();
    render();
  }
}

function onInput(event) {
  const field = event.target.closest("[data-bind]");
  if (!field) return;
  S[field.dataset.bind] = field.value;
}

function submitLogin() {
  const name = cleanName(S.draftName);
  if (!kindName(name)) {
    S.formError = "Please pick a kind name, 2 to 16 letters.";
    render();
    return;
  }
  const existing = Object.values(S.db.profiles).find((profile) => profile.name.toLowerCase() === name.toLowerCase());
  if (existing) {
    if (hashPin(S.draftPin, existing.id) !== existing.pinHash) {
      S.formError = "That PIN does not match. Try again.";
      render();
      return;
    }
    enter(existing);
    return;
  }
  if (!/^\d{4}$/.test(S.draftPin) || S.draftPin !== S.draftPin2) {
    S.formError = "New explorers need a 4-digit PIN, typed twice.";
    render();
    return;
  }
  const profile = createProfile(name, S.draftPin, S.draftBase);
  S.db.profiles[profile.id] = profile;
  enter(profile);
}

function switchPlayer() {
  S.draftName = "";
  S.draftPin = "";
  S.draftPin2 = "";
  S.formError = "";
  S.profile = null;
  S.run = null;
  S.question = null;
  S.review = null;
  S.db.currentId = null;
  S.screen = "login";
  save();
  render();
}

function rememberThisDevice() {
  if (S.db.persistAsked) return;
  S.db.persistAsked = true;
  const storage = navigator.storage;
  if (storage && typeof storage.persist === "function") storage.persist().catch(() => {});
}

function enter(profile) {
  S.profile = profile;
  S.db.currentId = profile.id;
  S.firstVisit = profile.visits === 0;
  profile.visits += 1;
  S.formError = "";
  S.storyStep = 0;
  S.storyReplay = "";
  S.screen = profile.seenStory ? "greet" : "story";
  notePlayDay(profile);
  rememberThisDevice();
  save();
  render();
  submitBoard();
}

function resumeSession() {
  const profile = S.db.currentId && S.db.profiles[S.db.currentId];
  if (!profile) return;
  S.profile = profile;
  notePlayDay(profile);
  S.screen = "planets";
  save();
}

function boot() {
  const app = document.getElementById("app");
  document.addEventListener("click", onClick);
  app.addEventListener("input", onInput);
  app.addEventListener("pointerdown", (event) => {
    audio.unlock();
    if (event.target.closest(".qcard, .modal, .modal-back")) return;
    const tile = event.target.closest(".tile");
    if (!tile || S.screen !== "level" || S.busy || S.question) return;
    S.pointer = { id: event.pointerId, x: event.clientX, y: event.clientY, r: Number(tile.dataset.r), c: Number(tile.dataset.c) };
  });
  app.addEventListener("pointerup", (event) => {
    if (!S.pointer || event.pointerId !== S.pointer.id) return;
    const start = S.pointer;
    S.pointer = null;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (Math.hypot(dx, dy) < 18) selectTile(start.r, start.c);
    else {
      const horizontal = Math.abs(dx) > Math.abs(dy);
      const dr = horizontal ? 0 : Math.sign(dy);
      const dc = horizontal ? Math.sign(dx) : 0;
      onSwap(start.r, start.c, start.r + dr, start.c + dc);
    }
  });
  window.addEventListener("resize", () => {
    if (S.screen === "level" && S.run) syncBoard(S.run.state.grid, true);
  });
  document.addEventListener("keydown", (event) => {
    const petField = event.target.closest?.("[data-pet-input]");
    if (petField && event.key === "Enter") {
      event.preventDefault();
      renamePet(petField.dataset.petInput, petField);
      return;
    }
    if (petField) return;
    if (event.key === "Enter" && S.screen === "login") {
      submitLogin();
      return;
    }
    const bucket = S.question || (S.review?.phase === "ask" ? S.review : null);
    if (!bucket) return;
    const q = bucket.q || bucket.queue[bucket.index];
    if (!q || q.type !== "numeric") return;
    if (/^\d$/.test(event.key)) typeKey(event.key);
    if (event.key === "/" && q.answerFormat === "fraction") typeKey("/");
    if (event.key === "Backspace") typeKey("back");
    if (event.key === "Enter") {
      if (S.question) resolvePlay(S.question.draft);
      else answerReview(S.review.draft);
    }
  });
  const persist = () => save();
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") persist();
  });
  window.addEventListener("pagehide", persist);
  if (location.search.includes("shot=1")) window.__CMQ = shotAPI();
  resumeSession();
  setupPWA();
  render();
}

function shotAPI() {
  return {
    login(name = "Maya") {
      let profile = Object.values(S.db.profiles).find((item) => item.name === name);
      if (!profile) {
        profile = createProfile(name, "1234");
        S.db.profiles[profile.id] = profile;
      }
      enter(profile);
    },
    goto(screen) {
      S.screen = screen;
      if (screen !== "review") S.review = null;
      render();
    },
    open(id = "k-angles-1") { startLevel(id); },
    // Demo/testing helpers (only exist with ?shot=1): read the board, make a swap, set up a locked power-up.
    board() { return S.run ? S.run.state.grid.map((row) => row.map((cell) => `${cell.type}:${cell.special || ""}`)) : null; },
    swap(r1, c1, r2, c2) { return onSwap(r1, c1, r2, c2); },
    score() { return S.run ? S.run.state.score : null; },
    busy() { return S.busy || !!S.question; },
    answerRight() { if (S.question) resolvePlay(S.question.q.answer); },
    lockAt(r, c, power) { S.run.lock = { cellId: S.run.state.grid[r][c].id, power }; placeLock(); },
    ask() {
      if (S.screen !== "level") startLevel("k-angles-1");
      S.run.lock = { cellId: S.run.state.grid[3][3].id, power: "bomb" };
      S.question = null;
      openQuestion();
    },
    miss() {
      if (!S.question) this.ask();
      resolvePlay("1");
    },
    win() {
      if (S.screen !== "level") startLevel("k-angles-1");
      S.run.state.score = S.run.level.goal.target;
      S.run.state.movesLeft = 8;
      S.run.state.status = "won";
      onWin();
    },
    streak(days = 3) {
      if (!S.profile) this.login();
      const crowns = DAILY_CROWNS.slice(0, Math.min(7, days)).map((crown) => crown.id);
      if (days >= 7) crowns.push(RAINBOW_CROWN.id);
      S.profile.streak = { days, lastYmd: "2026-11-30", best: Math.max(days, S.profile.streak?.best || 0) };
      S.profile.crowns = crowns;
      S.screen = "greet";
      save();
      render();
    },
    setGems(n) {
      S.profile.gems = n;
      save();
      render();
    },
    wear(partial) {
      Object.assign(S.profile.avatar, partial);
      save();
      render();
    },
    prize(id, base) {
      const item = findItem(id);
      if (base) S.profile.avatar.base = base === "boy" ? "boy" : "girl";
      if (item && !S.profile.owned.includes(item.id)) S.profile.owned.push(item.id);
      if (item) buyItem(S.profile, item);
      S.celebrate = { gems: 30, item, stars: 3, rank: rankOf(S.profile), rankUp: false, level: { name: "Triangle Trail" } };
      S.screen = "shop";
      S.shopTab = item ? item.slot : "hat";
      save();
      render();
    },
    practice(skill = "addition") { startReview(skill); },
    async play() {
      if (S.screen !== "level") startLevel("k-angles-1");
      const move = hint(S.run.state);
      if (!move) return 0;
      await onSwap(move.r1, move.c1, move.r2, move.c2);
      return S.run ? S.run.state.score : "over";
    },
  };
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
else boot();
