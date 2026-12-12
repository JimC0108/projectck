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
  profile.avatar.outfit = "plaid-picnic";
  profile.avatar.hat = "panda";
  profile.avatar.shoes = "velcro";
  migrateProfile(profile);
  assert.equal(profile.avatar.outfit, "explorer");
  assert.equal(profile.avatar.hat, "none");
  assert.equal(profile.avatar.shoes, "sneakers");
  const svg = chibiSVG(profile.avatar, 120);
  assert.match(svg, /girl_body_outfit-explorer\.webp/);
  assert.match(svg, /girl_head_hat-none\.webp/);
  assert.doesNotMatch(svg, /plaid-picnic|hat-panda|shoes-velcro/);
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
  assert.match(svg, /girl_head_hat-bunny\.webp/);
  assert.match(svg, /background:#ff7eb6/);
  assert.match(svg, /girl_body_outfit-cloud-hoodie\.webp/);
  assert.match(svg, /girl_shoes_shoes-clogs\.webp/);
  assert.doesNotMatch(svg, /girl_head_hat-none\.webp/);
  const boy = chibiSVG({ ...profile.avatar, base: "boy" }, 160);
  assert.match(boy, /boy_head_base\.webp/);
  assert.match(boy, /boy_hairstyle_short\.webp/);
  assert.match(boy, /boy_head_hat-bunny\.webp/);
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
    "girl_head_hat-bunny.webp",
    "boy_head_hat-bunny.webp",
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
  const files = readdirSync(new URL("layers/", root));
  for (const id of ["outfit-plaid-picnic", "hat-panda", "shoes-velcro"]) {
    assert.equal(files.some((file) => file.includes(id)), false, id);
    assert.equal(ITEMS.some((item) => item.id === id), false, id);
  }
});

console.log(`${passed} tests passed`);
