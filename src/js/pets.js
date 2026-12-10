// Pet names and pet hints. Pure functions, no DOM, so they can be unit tested.
import { ITEMS } from "./chibi.js";
import { cleanName, kindName } from "./storage.js";

export const MAX_PET_NAME = 16;
export const EXTRA_HINT_PRICE = 100; // pets that cost this much or more give a second hint

const VOICE = {
  puppy: { icon: "🐶", say: ["Woof! ", "Woof woof! "] },
  kitty: { icon: "🐱", say: ["Meow! ", "Purr... "] },
  cloud: { icon: "☁️", say: ["Poof! ", "Fluff fluff! "] },
};

export function petItems() {
  return ITEMS.filter((item) => item.slot === "pet" && item.id !== "pet-none" && !item.retired);
}

export function petItem(id) {
  return petItems().find((item) => item.id === id) || null;
}

export function ownedPets(profile) {
  const owned = new Set(profile?.owned || []);
  return petItems().filter((item) => owned.has(item.id));
}

export function petName(profile, item) {
  const id = typeof item === "string" ? item : item?.id;
  const base = petItem(id) || ITEMS.find((entry) => entry.id === id);
  const custom = profile?.petNames && typeof profile.petNames[id] === "string" ? cleanName(profile.petNames[id]) : "";
  return custom || base?.name || "Pet";
}

// Name used in lists, toasts, and prizes: pets show their nickname, everything else its own name.
export function itemLabel(profile, item) {
  return item && item.slot === "pet" && item.id !== "pet-none" ? petName(profile, item) : item?.name || "";
}

// The pet that helps: the one being worn if it is owned, else the priciest owned pet.
export function activePet(profile) {
  const worn = profile?.avatar?.pet;
  const owned = ownedPets(profile);
  if (worn && worn !== "none") {
    const hit = owned.find((item) => item.key === worn);
    if (hit) return hit;
  }
  return owned.sort((a, b) => b.price - a.price)[0] || null;
}

export function setPetName(profile, id, raw) {
  const item = petItem(id);
  if (!item || !profile.owned.includes(id)) return { ok: false, reason: "not-owned" };
  const name = cleanName(raw);
  if (!name) return { ok: false, reason: "empty" };
  if (!kindName(name)) return { ok: false, reason: "unkind" };
  profile.petNames = { ...(profile.petNames || {}) };
  if (name === item.name) delete profile.petNames[id];
  else profile.petNames[id] = name;
  return { ok: true, name };
}

export function resetPetName(profile, id) {
  if (!petItem(id)) return false;
  profile.petNames = { ...(profile.petNames || {}) };
  delete profile.petNames[id];
  return true;
}

export function hintBudget(pet) {
  if (!pet) return 0;
  return pet.price >= EXTRA_HINT_PRICE ? 2 : 1;
}

function voice(pet, step) {
  const v = VOICE[pet.key] || { icon: "🐾", say: [""] };
  return v.icon + " " + v.say[step % v.say.length];
}

const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
const smallestPrime = (n) => { for (let p = 2; p <= n; p++) if (n % p === 0) return p; return n; };
const fmt = (n) => Number(n).toLocaleString("en-US");
const op = (spec) => String(spec?.op || "").replace(/-fill(-time)?$/, "");
const SYM = { "*": "×", "/": "÷", "+": "+", "-": "−" };

// A strategy tip that explains the idea without saying the answer.
export function tipFor(q) {
  const s = q.spec || {};
  switch (op(s)) {
    case "angle-type": case "which-angle": case "angle-type-fill":
      return "Right angle = exactly 90°. Acute is smaller than 90°. Obtuse is bigger than 90°.";
    case "tri-sides": case "tri-sides-fill":
      return "Count the equal sides. All 3 equal is equilateral. Exactly 2 equal is isosceles. None equal is scalene.";
    case "tri-angles": case "tri-angles-fill":
      return "Look for a 90° angle (right), an angle bigger than 90° (obtuse), or all angles smaller than 90° (acute).";
    case "triangle-missing":
      return "The three angles of a triangle always add up to 180°. Add the two you know, then take that away from 180.";
    case "peri": return "Perimeter is the distance all the way around. Add up every side!";
    case "fact": case "quad-fact": case "quad-hard":
      return "Picture the shape in your head. Count its sides, its corners, and which sides are equal or parallel.";
    case "words": return "Say the number out loud in chunks. Thousands first, then hundreds, tens, and ones.";
    case "place": return "Start from the right: ones, tens, hundreds, thousands. Find the digit's spot first.";
    case "compare": return "Line up the digits and compare from the left. The first digit that is different decides!";
    case "round": return "Look at the digit just to the right of the place you round to. 5 or more rounds up. 4 or less stays.";
    case "estimate-sum": case "estimate-diff": case "estimate-prod": case "estimate-quot":
      return "Round each number first, then do the math with the easy numbers.";
    case "add": return "Add in pieces. Start with the ones, then the tens, then the hundreds.";
    case "sub": return "Subtract place by place and borrow when the top digit is smaller. Then add back to check!";
    case "mul": return "Break one number into easy parts and multiply each part. Then add the parts.";
    case "div": return "Ask how many times the divisor fits. Multiply to check your guess.";
    case "divrem": return "The remainder must always be smaller than the number you divide by.";
    case "expr": return "MDAS! Multiply and divide first, left to right. Then add and subtract.";
    case "sentence": case "story":
      return "Find the action words. Groups of or each means multiply. Gives away means subtract. More means add.";
    case "convert": {
      const f = s.factor ? ` Remember: 1 bigger unit is ${fmt(s.factor)} of the smaller unit.` : "";
      return `Going to a smaller unit? Multiply. Going to a bigger unit? Divide.${f}`;
    }
    case "elapsed": return "Count up from the start time. First reach the next hour, then add the leftover minutes.";
    case "frac-kind": return "Proper: the top is smaller than the bottom. Improper: the top is bigger or equal. Mixed: a whole number AND a fraction.";
    case "to-mixed": return "Divide the top by the bottom. The whole number is how many times it fits. The leftover becomes the new top.";
    case "to-improper": return "Multiply the whole number by the bottom, then add the top. Keep the same bottom.";
    case "numline": return `Count the equal parts between 0 and 1. The bottom number (${s.den}) tells you how many.`;
    case "add-frac": case "sub-frac": case "add-mixed": case "sub-mixed":
      return "Same bottom number? Add or subtract only the tops and keep the bottom. Then simplify.";
    case "add-whole": case "sub-whole":
      return `A whole number can be a fraction: 1 = ${s.d}/${s.d}. For subtracting, borrow 1 from the whole number.`;
    case "cmp-frac": return "Make the bottoms the same, or think of pizza slices: a bigger bottom number means smaller slices.";
    case "order-frac": return "Change them so the bottoms match, then put the tops in order.";
    case "equiv": return "Multiply (or divide) the top AND the bottom by the same number.";
    case "simplify": return "Find a number that divides both the top and the bottom. Keep going until you can't.";
    case "factor-count": case "factor-list": return "Factors come in pairs that multiply to make the number. Start at 1 and go up!";
    case "not-factor": case "which-factor":
      return "Divide the number by each choice. If nothing is left over, it is a factor.";
    case "nth-multiple": {
      const run = Array.from({ length: Math.max(1, Math.min(3, s.k - 1)) }, (_, i) => s.n * (i + 1)).join(", ");
      return `Try counting by ${s.n}s: ${run}...`;
    }
    case "multiple-list": return `Multiples are what you get when you count by ${s.n}s. Skip count and check each list!`;
    case "which-multiple": case "yes-multiple":
      return `Count by ${s.n}s, or divide. If nothing is left over, it is a multiple.`;
    default: return "Read the question slowly. Find the numbers and the key words, then try a small step.";
  }
}

// A first step for typed answers. Never the answer itself.
export function stepFor(q) {
  const s = q.spec || {};
  switch (op(s)) {
    case "add": return `Start with the ones: ${s.a % 10} + ${s.b % 10}.`;
    case "sub": return `Start with the ones: ${s.a % 10} − ${s.b % 10}. Do you need to borrow?`;
    case "mul": return `Start with the ones digit of ${fmt(s.b)}: ${fmt(s.a)} × ${s.b % 10}.`;
    case "div": {
      let lead = s.a; while (lead >= s.b * 10) lead = Math.floor(lead / 10);
      return `How many ${fmt(s.b)}s fit into ${fmt(lead)}?`;
    }
    case "expr": {
      const flat = (s.tokens || []).flat(Infinity);
      let i = flat.findIndex((t) => t === "*" || t === "/");
      if (i < 0) i = flat.findIndex((t) => t === "+" || t === "-");
      if (i > 0 && typeof flat[i - 1] === "number" && typeof flat[i + 1] === "number") return `Do this part first: ${flat[i - 1]} ${SYM[flat[i]]} ${flat[i + 1]}.`;
      return null;
    }
    case "simplify": {
      const g = gcd(s.n, s.d);
      return g > 1 ? `Try dividing both ${s.n} and ${s.d} by ${smallestPrime(g)}.` : null;
    }
    case "to-mixed": return `How many whole ${s.d}s fit into ${s.n}?`;
    case "to-improper": return `Start with ${s.w} × ${s.d}.`;
    case "place": return `The number is ${fmt(s.n)}. Find the digit in that spot, then say what it is worth.`;
    default: return null;
  }
}

function numberBounds(q) {
  const n = Number(q.answer);
  if (!Number.isFinite(n) || q.answerFormat === "fraction" || String(q.answer).includes("/")) return null;
  const digits = String(Math.abs(Math.trunc(n))).length;
  if (digits === 1) return `The answer is a number from ${Math.max(0, n - 3)} to ${n + 3}.`;
  return `The answer has ${digits} digits.`;
}

function pickWrong(q, state) {
  const gone = state.gone || new Set();
  const wrong = (state.choices || q.choices || []).filter((c) => c !== q.answer && !gone.has(c));
  return wrong.length ? wrong[Math.floor(Math.random() * wrong.length)] : null;
}

// state: the live question state ({ choices, gone:Set, hintsUsed }). Returns { text, gone? } or null.
export function nextHint(q, pet, state, petDisplay, show = (c) => c) {
  const used = state.hintsUsed || 0;
  if (!pet || used >= hintBudget(pet)) return null;
  const who = petDisplay || pet.name;
  if (used === 0) return { text: `${voice(pet, 0)}${who} says: ${tipFor(q)}` };
  if (q.type === "mc" && (state.choices || q.choices || []).length - (state.gone?.size || 0) > 2) {
    const choice = pickWrong(q, state);
    if (choice != null) return { text: `${voice(pet, 1)}${who} says: I don't think it's “${show(choice)}”. I crossed it out!`, gone: choice };
  }
  const step = q.type !== "mc" ? stepFor(q) || numberBounds(q) : null;
  return { text: `${voice(pet, 1)}${who} says: ${step || "Go one small step at a time. You can do it!"}` };
}
