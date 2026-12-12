// Phase C wardrobe proof of concept: saves, stacking, and layer contract.
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { createProfile, migrateProfile, applyItem, buyItem } from "../src/js/storage.js";
import { chibiSVG, itemById, ITEMS, DEFAULT_OWNED } from "../src/js/chibi.js";

let passed = 0;
const test = (name, fn) => { fn(); passed++; console.log("ok -", name); };

test("old cmq-profiles-v1 saves keep earned items and gain no broken slots", () => {
  const old = {
    id: "x",
    name: "Maya",
    gems: 77,
    owned: ["pet-puppy", "pet-cloud", "acc-scarf", "acc-glasses", "acc-bow", "acc-wand", "hat-red", "outfit-star"],
    avatar: {
      pet: "cloud",
      hat: "red",
      outfit: "star",
      shoes: "boots",
      neck: "scarf",
      face: "glasses",
      hair: "bow",
      hand: "wand",
      accessory: "crown",
    },
    levels: {},
    skills: {},
    stats: {},
  };
  migrateProfile(old);
  assert.equal(old.gems, 77);
  assert.equal(old.avatar.pet, "cloud");
  assert.equal(old.avatar.hat, "red");
  assert.equal(old.avatar.outfit, "star");
  assert.equal(old.avatar.shoes, "boots");
  assert.equal(old.avatar.neck, "scarf");
  assert.equal(old.avatar.face, "glasses");
  assert.equal(old.avatar.hair, "bow");
  assert.equal(old.avatar.hand, "wand");
  assert.equal(old.avatar.back, "none");
  for (const id of ["pet-puppy", "pet-cloud", "acc-scarf", "hat-red", ...DEFAULT_OWNED]) {
    assert.ok(old.owned.includes(id), id);
  }
  const svg = chibiSVG(old.avatar, 160);
  assert.match(svg, /girl_head_hat-red\.webp/);
  assert.match(svg, /girl_body_outfit-star\.webp/);
  assert.match(svg, /girl_cape-back_outfit-star\.webp/);
  assert.match(svg, /girl_neck_acc-scarf\.webp/);
  assert.match(svg, /girl_face_acc-glasses\.webp/);
  assert.match(svg, /girl_hair_acc-bow\.webp/);
  assert.match(svg, /girl_hand_acc-wand\.webp/);
  assert.match(svg, /_pet_pet-cloud\.webp/);
  assert.doesNotMatch(svg, /undefined/);
});

test("unknown wardrobe ids fall back instead of pointing at a missing file", () => {
  const profile = createProfile("Maya", "1234");
  profile.avatar.outfit = "not-a-real-outfit";
  profile.avatar.hat = "not-a-real-hat";
  profile.avatar.shoes = "not-a-real-shoe";
  migrateProfile(profile);
  assert.equal(profile.avatar.outfit, "explorer");
  assert.equal(profile.avatar.hat, "none");
  assert.equal(profile.avatar.shoes, "sneakers");
  const svg = chibiSVG(profile.avatar, 120);
  assert.match(svg, /girl_body_outfit-explorer\.webp/);
  assert.match(svg, /girl_head_hat-none\.webp/);
  assert.doesNotMatch(svg, /not-a-real/);
});

test("painted wardrobe saves keep their outfit, hat, and shoes", () => {
  const profile = createProfile("Maya", "1234");
  profile.avatar.outfit = "plaid-picnic";
  profile.avatar.hat = "tiger";
  profile.avatar.shoes = "velcro";
  profile.avatar.hairColor = "pink";
  profile.avatar.back = "pip-pack";
  migrateProfile(profile);
  assert.equal(profile.avatar.outfit, "plaid-picnic");
  assert.equal(profile.avatar.hat, "tiger");
  assert.equal(profile.avatar.shoes, "velcro");
  assert.equal(profile.avatar.back, "pip-pack");
  const svg = chibiSVG(profile.avatar, 120);
  assert.match(svg, /girl_body_outfit-plaid-picnic\.webp/);
  assert.match(svg, /girl_hat_hat-tiger\.webp/);
  assert.match(svg, /girl_shoes_shoes-velcro\.webp/);
  assert.match(svg, /girl_hairstyle_waves\.webp/);
  assert.match(svg, /girl_straps_acc-pip-pack\.webp/);
});

test("Pip Pack is purchasable and draws back plus straps over both outfits", () => {
  const item = itemById("acc-pip-pack");
  assert.equal(item.retired, undefined);
  assert.equal(item.price, 100);
  const profile = createProfile("Leo", "1234", "boy");
  profile.gems = 100;
  const bought = buyItem(profile, item);
  assert.equal(bought.ok, true);
  assert.equal(profile.avatar.back, "pip-pack");
  for (const outfit of ["explorer", "cloud-hoodie"]) {
    profile.avatar.outfit = outfit;
    const svg = chibiSVG(profile.avatar, 160);
    assert.match(svg, /boy_back_acc-pip-pack\.webp/);
    assert.match(svg, /boy_straps_acc-pip-pack\.webp/);
    const backAt = svg.indexOf("boy_back_acc-pip-pack.webp");
    const bodyAt = svg.indexOf(`boy_body_outfit-${outfit}.webp`);
    const strapsAt = svg.indexOf("boy_straps_acc-pip-pack.webp");
    assert.ok(backAt < bodyAt && bodyAt < strapsAt, outfit);
  }
  applyItem(profile, itemById("acc-none"));
  assert.equal(profile.avatar.back, "none");
  assert.doesNotMatch(chibiSVG(profile.avatar, 80), /acc-pip-pack/);
});

test("bunny hat uses the split head and stays above the eyes", () => {
  const profile = createProfile("Maya", "1234");
  profile.owned.push("hat-bunny", "outfit-cloud-hoodie", "shoes-clogs");
  applyItem(profile, itemById("hat-bunny"));
  applyItem(profile, itemById("outfit-cloud-hoodie"));
  applyItem(profile, itemById("shoes-clogs"));
  profile.avatar.hairColor = "pink";
  const svg = chibiSVG(profile.avatar, 160);
  assert.match(svg, /girl_head_base\.webp/);
  assert.match(svg, /girl_hairstyle_waves\.webp/);
  assert.match(svg, /girl_hat_hat-bunny\.webp/);
  assert.match(svg, /background:#ff7eb6/);
  assert.match(svg, /girl_body_outfit-cloud-hoodie\.webp/);
  assert.match(svg, /girl_shoes_shoes-clogs\.webp/);
  assert.doesNotMatch(svg, /girl_head_hat-none\.webp/);
  const boy = chibiSVG({ ...profile.avatar, base: "boy" }, 160);
  assert.match(boy, /boy_head_base\.webp/);
  assert.match(boy, /boy_hairstyle_short\.webp/);
  assert.match(boy, /boy_hat_hat-bunny\.webp/);
});

test("default avatar still uses the painted head", () => {
  const svg = chibiSVG({ base: "girl" }, 80);
  assert.match(svg, /girl_head_hat-none\.webp/);
  assert.doesNotMatch(svg, /head_base|hairstyle_/);
});

test("candy hair colors stay locked until enough stars", () => {
  const profile = createProfile("Maya", "1234");
  profile.gems = 500;
  const pink = itemById("color-pink");
  assert.equal(buyItem(profile, pink).reason, "stars");
  assert.equal(profile.avatar.hairColor, "brown");
});

function webpSize(buf) {
  // Lossless VP8L: 14-bit width and height follow the 0x2f signature.
  const mark = buf.indexOf(Buffer.from("VP8L"));
  assert.ok(mark >= 0);
  assert.equal(buf[mark + 8], 0x2f);
  const bits = buf.readUInt32LE(mark + 9);
  return [(bits & 0x3fff) + 1, ((bits >> 14) & 0x3fff) + 1];
}

test("proof-of-concept layers are 600x1000 and shop icons exist", () => {
  const root = new URL("../src/art/", import.meta.url);
  const names = [
    "girl_body_outfit-cloud-hoodie.webp",
    "boy_body_outfit-cloud-hoodie.webp",
    "girl_hat_hat-bunny.webp",
    "boy_hat_hat-bunny.webp",
    "girl_shoes_shoes-clogs.webp",
    "boy_shoes_shoes-clogs.webp",
    "girl_back_acc-pip-pack.webp",
    "boy_back_acc-pip-pack.webp",
    "girl_straps_acc-pip-pack.webp",
    "boy_straps_acc-pip-pack.webp",
    "girl_head_base.webp",
    "boy_head_base.webp",
    "girl_hairstyle_waves.webp",
    "boy_hairstyle_short.webp",
  ];
  for (const name of names) {
    const buf = readFileSync(new URL(`layers/${name}`, root));
    assert.deepEqual(webpSize(buf), [600, 1000], name);
    const alpha = buf.length;
    assert.ok(alpha > 1000, name);
  }
  for (const icon of ["outfit-cloud-hoodie.png", "hat-bunny.png", "shoes-clogs.png", "acc-pip-pack.png"]) {
    const buf = readFileSync(new URL(`sprites/${icon}`, root));
    assert.ok(buf.length > 500, icon);
  }
});

test("the rest of the painted wardrobe is in the shop for both bases", () => {
  const root = new URL("../src/art/", import.meta.url);
  const outfits = ["plaid-picnic", "stripe-denim", "overalls", "checker", "frog-garden", "sailor", "rose", "midnight"];
  const hats = ["panda", "fox", "tiger", "owl", "pompom", "trapper", "newsboy", "snowflake"];
  const shoes = ["velcro", "bow", "hikers", "star-slipper", "heart-slipper", "rainbow-velcro"];
  const expectFile = (name) => {
    const buf = readFileSync(new URL(name, root));
    if (name.endsWith(".webp")) assert.deepEqual(webpSize(buf), [600, 1000], name);
    else assert.ok(buf.length > 500, name);
  };
  for (const key of outfits) {
    const item = itemById(`outfit-${key}`);
    assert.ok(item && item.painted && item.price > 0, key);
    for (const base of ["girl", "boy"]) {
      expectFile(`layers/${base}_body_outfit-${key}.webp`);
      const svg = chibiSVG({ base, outfit: key, hairColor: "pink" }, 80);
      assert.match(svg, new RegExp(`${base}_body_outfit-${key}\\.webp`));
      assert.match(svg, new RegExp(`${base}_hairstyle_`));
      assert.doesNotMatch(svg, /undefined/);
    }
  }
  for (const key of hats) {
    const item = itemById(`hat-${key}`);
    assert.ok(item && !item.hideHair, key);
    expectFile(`sprites/hat-${key}.png`);
    for (const base of ["girl", "boy"]) {
      expectFile(`layers/${base}_hat_hat-${key}.webp`);
      const svg = chibiSVG({ base, hat: key, hairColor: "pink", back: "pip-pack", outfit: "cloud-hoodie" }, 80);
      assert.match(svg, new RegExp(`${base}_hat_hat-${key}\\.webp`));
      assert.match(svg, new RegExp(`${base}_head_base\\.webp`));
      assert.match(svg, new RegExp(`${base}_hairstyle_`));
      assert.match(svg, new RegExp(`${base}_back_acc-pip-pack\\.webp`));
      assert.match(svg, new RegExp(`${base}_straps_acc-pip-pack\\.webp`));
    }
  }
  for (const key of shoes) {
    assert.ok(itemById(`shoes-${key}`));
    expectFile(`sprites/shoes-${key}.png`);
    for (const base of ["girl", "boy"]) {
      expectFile(`layers/${base}_shoes_shoes-${key}.webp`);
      assert.match(chibiSVG({ base, shoes: key }, 80), new RegExp(`${base}_shoes_shoes-${key}\\.webp`));
    }
  }
  for (const key of outfits) expectFile(`sprites/outfit-${key}.png`);
  const tiger = chibiSVG({ base: "girl", hat: "tiger", hairColor: "pink" }, 80);
  assert.match(tiger, /girl_hairstyle_waves\.webp/);
  assert.match(tiger, /background:#ff7eb6/);
  const hood = chibiSVG({ base: "girl", hat: "kitty", hairColor: "pink" }, 80);
  assert.doesNotMatch(hood, /hairstyle_/);
});

console.log(`${passed} tests passed`);
