import { QUESTIONS, SKILLS, questionsFor } from "../src/js/questions.js";
import { canonAnswer, answersMatch } from "../src/js/answers.js";
import { planetOpen, LEVELS, levelsInKingdom } from "../src/js/levels.js";
import { addGems, awardReviewGems, REVIEW_GEMS, CERT_GOAL, createProfile } from "../src/js/storage.js";

let passed = 0;
let failed = 0;

function test(name, fn) {
  try {
    fn();
    passed += 1;
  } catch (error) {
    failed += 1;
    console.error(`FAIL ${name}: ${error.message}`);
  }
}

function assert(condition, message) {
  if (!condition) throw new Error(message || "assertion failed");
}

test("every official multiple-choice answer passes canonAnswer", () => {
  const mc = QUESTIONS.filter((q) => q.type === "mc");
  assert(mc.length > 0, "expected multiple-choice items");
  for (const q of mc) {
    assert(q.choices.includes(q.answer), `${q.id} is missing its official choice`);
    assert(answersMatch(q, q.answer), `${q.id} official answer should match itself`);
    const choice = q.choices.find((item) => item === q.answer);
    assert(answersMatch(q, choice), `${q.id} official choice should score as correct`);
  }
});

test("text answers keep commas and stay case-insensitive", () => {
  const withComma = QUESTIONS.find((q) => q.type === "mc" && String(q.answer).includes(",") && q.answerFormat === "text");
  assert(withComma, "expected a comma text answer");
  assert(answersMatch(withComma, withComma.answer), "comma list should match");
  assert(canonAnswer(withComma, withComma.answer).includes(","), "commas must stay on text answers");
  const yesNo = QUESTIONS.find((q) => q.answer === "Yes" || q.answer === "No");
  assert(yesNo, "expected a Yes/No item");
  assert(answersMatch(yesNo, yesNo.answer.toLowerCase()), "Yes/No should be case-insensitive");
  const letter = QUESTIONS.find((q) => q.skill === "numline" && /^[A-D]$/.test(q.answer));
  assert(letter, "expected a number-line letter item");
  assert(answersMatch(letter, letter.answer.toLowerCase()), "letter choices should be case-insensitive");
});

test("no 3th typo remains in explanations", () => {
  const typo = QUESTIONS.filter((q) => q.explain.includes("3th"));
  assert(typo.length === 0, typo.map((q) => q.id).join(", "));
});

test("questionsFor hard pools have at least 4 real hard items", () => {
  for (const skill of SKILLS) {
    const hard = QUESTIONS.filter((q) => q.skill === skill.id && q.difficulty === "hard");
    assert(hard.length >= 4, `${skill.id} hard=${hard.length}`);
    const pool = questionsFor([skill.id], ["hard"]);
    assert(pool.length >= 4, `${skill.id} questionsFor hard=${pool.length}`);
    assert(pool.every((q) => q.difficulty === "hard"), `${skill.id} still falling back to mixed difficulties`);
  }
});

test("every skill has at least 8 easy, 6 medium, and 4 hard items", () => {
  for (const skill of SKILLS) {
    const counts = { easy: 0, medium: 0, hard: 0 };
    for (const q of QUESTIONS) if (q.skill === skill.id) counts[q.difficulty] += 1;
    assert(counts.easy >= 8 && counts.medium >= 6 && counts.hard >= 4, `${skill.id} ${JSON.stringify(counts)}`);
  }
});

test("planetOpen after 8 Sugarnova stars", () => {
  const profile = createProfile("Maya", "1234");
  assert(planetOpen(profile, 1), "Sugarnova is always open");
  assert(!planetOpen(profile, 2), "Fructara starts locked");
  const first = LEVELS.filter((level) => level.world === 1 && level.kingdom === "angles");
  for (let i = 0; i < 8; i += 1) profile.levels[first[i].id] = { stars: 1, best: 10, rewarded: true };
  assert(planetOpen(profile, 2), "8 stars should open Fructara");
});

test("planetOpen after clearing 2 Sugarnova kingdoms", () => {
  const profile = createProfile("Lia", "1234");
  for (const kingdom of ["angles", "triangles"]) {
    for (const level of levelsInKingdom(kingdom)) profile.levels[level.id] = { stars: 1, best: 10, rewarded: true };
  }
  assert(planetOpen(profile, 2), "two cleared kingdoms should open Fructara");
});

test("review gems use the same addGems helper as level rewards", () => {
  assert(REVIEW_GEMS >= 1 && REVIEW_GEMS <= 2, "review pays 1–2 gems");
  const profile = createProfile("Aya", "1234");
  const stale = Date.now() - 15 * 86400000;
  profile.challenge = { start: stale, earned: 100, goal: CERT_GOAL, days: 14, done: false };
  profile.gems = 10;
  awardReviewGems(profile, Date.now());
  assert(profile.gems === 10 + REVIEW_GEMS, `gems ${profile.gems}`);
  assert(profile.challenge.start !== stale, "expired challenge should reset");
  assert(profile.challenge.earned === REVIEW_GEMS, `earned ${profile.challenge.earned} after reset`);
  const same = createProfile("Ben", "1234");
  addGems(same, REVIEW_GEMS);
  assert(same.gems === REVIEW_GEMS && same.challenge.earned === REVIEW_GEMS, "level helper should move gems the same way");
});

test("new profiles use the 400-gem certificate goal", () => {
  assert(createProfile("Zed", "1234").challenge.goal === CERT_GOAL);
  assert(CERT_GOAL === 400, "goal should be 400");
});

test("Angle Arch levels 1–2 use the shared curve and easy questions only", () => {
  const one = LEVELS.find((level) => level.id === "k-angles-1");
  const two = LEVELS.find((level) => level.id === "k-angles-2");
  // Scoring rebalance: every kingdom now uses the same moves/target curve (see scoring.test.mjs).
  assert(one.moves === 11 && two.moves === 12, "level 1 = 11 moves, level 2 = 12 moves");
  assert(one.goal.target === 1000 && two.goal.target === 1300, "targets 1000 and 1300");
  assert(one.difficulties.join() === "easy" && two.difficulties.join() === "easy", "easy only");
});

console.log(`${passed} passed, ${failed} failed`);
if (failed) process.exit(1);
