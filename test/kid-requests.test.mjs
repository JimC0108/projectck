// Tests for pet names, pet hints, button skins, and old-save migration.
import assert from "node:assert/strict";
import { QUESTIONS } from "../src/js/questions.js";
import { answersMatch } from "../src/js/answers.js";
import { createProfile, migrateProfile } from "../src/js/storage.js";
import { activePet, hintBudget, itemLabel, nextHint, petName, resetPetName, setPetName, petItem } from "../src/js/pets.js";
import { MAX_SKINS, addSkin, pickSkin, removeSkin, skinList, activeSkin } from "../src/js/skins.js";

let passed = 0;
const test = (name, fn) => { fn(); passed++; console.log("ok -", name); };
const png = "data:image/png;base64,iVBORw0KGgo=";

test("old saves migrate with no data loss and get no new required fields", () => {
  const old = { id: "x", name: "Maya", gems: 77, owned: ["pet-puppy"], avatar: { pet: "puppy", hat: "red" }, levels: {}, skills: {}, stats: {} };
  migrateProfile(old);
  assert.equal(old.gems, 77);
  assert.ok(old.owned.includes("pet-puppy"));
  assert.equal(petName(old, "pet-puppy"), "Puppy Pal");
  assert.deepEqual(skinList(old), []);
});

test("pet rename: trims, sanitizes, caps at 16, rejects empty and unowned, resets", () => {
  const p = createProfile("Maya", "1234");
  p.owned.push("pet-cloud");
  assert.equal(setPetName(p, "pet-kitty", "Nope").ok, false);
  assert.equal(setPetName(p, "pet-cloud", "   ").reason, "empty");
  assert.equal(setPetName(p, "pet-cloud", "<b>x</b>").ok, true);
  assert.equal(petName(p, "pet-cloud"), "bxb");
  const r = setPetName(p, "pet-cloud", "  Fluffy   McCloudface The Great ");
  assert.ok(r.ok && r.name.length <= 16 && r.name === r.name.trim());
  assert.equal(r.name, "Fluffy McCloudfa");
  assert.equal(itemLabel(p, petItem("pet-cloud")), r.name);
  assert.equal(setPetName(p, "pet-cloud", "fuck").reason, "unkind");
  resetPetName(p, "pet-cloud");
  assert.equal(petName(p, "pet-cloud"), "Cloudy");
});

test("hint budget: 1 for 80-gem pets, 2 for Cloudy; active pet falls back to priciest owned", () => {
  const p = createProfile("Maya", "1234");
  assert.equal(activePet(p), null);
  p.owned.push("pet-puppy", "pet-cloud");
  assert.equal(hintBudget(petItem("pet-puppy")), 1);
  assert.equal(hintBudget(petItem("pet-cloud")), 2);
  assert.equal(activePet(p).id, "pet-cloud");
  p.avatar.pet = "puppy";
  assert.equal(activePet(p).id, "pet-puppy");
});

test("hints exist for every question, never contain the answer, and respect the budget", () => {
  const cloud = petItem("pet-cloud");
  const puppy = petItem("pet-puppy");
  let bad = [];
  for (const q of QUESTIONS) {
    const st = { hintsUsed: 0, gone: new Set(), choices: q.choices };
    const h1 = nextHint(q, cloud, st, "Fluffy");
    assert.ok(h1 && h1.text.includes("Fluffy"), q.id);
    st.hintsUsed = 1;
    const h2 = nextHint(q, cloud, st, "Fluffy");
    assert.ok(h2, q.id);
    if (h2.gone != null) { assert.notEqual(h2.gone, q.answer, q.id); assert.ok(!answersMatch(q, h2.gone), q.id); }
    st.hintsUsed = 2;
    assert.equal(nextHint(q, cloud, st, "Fluffy"), null);
    st.hintsUsed = 1;
    assert.equal(nextHint(q, puppy, st, "Rex"), null);
    // The answer itself should not be handed over in a hint (numeric answers with 3+ digits or fractions).
    const ans = String(q.answer);
    if (q.type === "numeric" && ans.length >= 3) for (const h of [h1, h2]) if (h.text.replace(/,/g, "").includes(ans)) bad.push(q.id);
  }
  assert.deepEqual(bad, []);
});

test("button skins: cap of 6, bad data rejected, pick/remove work", () => {
  const p = createProfile("Maya", "1234");
  assert.equal(addSkin(p, "javascript:alert(1)").ok, false);
  assert.equal(addSkin(p, "data:image/png;base64," + "A".repeat(200000)).ok, false);
  for (let i = 0; i < MAX_SKINS; i++) assert.ok(addSkin(p, png).ok);
  assert.equal(addSkin(p, png).reason, "full");
  const id = skinList(p)[2].id;
  assert.ok(pickSkin(p, id));
  assert.equal(activeSkin(p).id, id);
  assert.equal(pickSkin(p, "nope"), false);
  removeSkin(p, id);
  assert.equal(p.skinId, null);
  assert.equal(skinList(p).length, MAX_SKINS - 1);
});

console.log(`${passed} tests passed`);
