// Grade 4 math bank for Term 1 and Term 2 of the Revised K to 10
// (DepEd three-term budget of work). Every prompt is original.
// Each question carries a spec so tests can recompute the answer.

export const TIME_LIMIT = { easy: 20, medium: 40, hard: 75 };

export const SKILLS = [
  { id: "angles", term: 1, name: "Angles", lesson: "Right, acute, and obtuse angles" },
  { id: "triangles", term: 1, name: "Triangles", lesson: "Classify triangles by sides and angles" },
  { id: "quads", term: 1, name: "Quadrilaterals", lesson: "Squares, rectangles, rhombuses, parallelograms, trapezoids" },
  { id: "perimeter", term: 1, name: "Perimeter", lesson: "Perimeter of quadrilaterals and composite figures" },
  { id: "words", term: 1, name: "Number Names", lesson: "Read and write numbers up to 1,000,000" },
  { id: "place", term: 1, name: "Place Value", lesson: "Place and value of a digit in a 6-digit number" },
  { id: "compare", term: 1, name: "Compare Numbers", lesson: "Compare numbers up to 1,000,000" },
  { id: "round", term: 1, name: "Rounding", lesson: "Round to the nearest hundred thousand" },
  { id: "estimate", term: 1, name: "Estimates", lesson: "Estimate by rounding to the largest place" },
  { id: "addition", term: 1, name: "Addition", lesson: "Add numbers with sums up to 1,000,000" },
  { id: "subtraction", term: 1, name: "Subtraction", lesson: "Subtract numbers less than 1,000,000" },
  { id: "multiplication", term: 1, name: "Multiplication", lesson: "Multiply whole numbers with products up to 1,000,000" },
  { id: "division", term: 1, name: "Division", lesson: "Divide up to 4-digit numbers by up to 2-digit numbers" },
  { id: "word-problems", term: 1, name: "Word Problems", lesson: "Multi-step problems, including money" },
  { id: "mdas", term: 2, name: "MDAS", lesson: "Multiply or divide before you add or subtract" },
  { id: "sentences", term: 2, name: "Number Sentences", lesson: "Match a story to a number sentence" },
  { id: "convert", term: 2, name: "Unit Conversions", lesson: "Length, mass, and capacity" },
  { id: "time", term: 2, name: "Time", lesson: "Convert time and find elapsed time" },
  { id: "frac-types", term: 2, name: "Fraction Types", lesson: "Proper, improper, and mixed numbers" },
  { id: "mixed", term: 2, name: "Mixed Numbers", lesson: "Rewrite improper fractions and mixed numbers" },
  { id: "numline", term: 2, name: "Number Line", lesson: "Find a fraction on a number line" },
  { id: "similar", term: 2, name: "Similar Fractions", lesson: "Add and subtract fractions with the same denominator" },
  { id: "dissimilar", term: 2, name: "Dissimilar Fractions", lesson: "Compare and order unlike fractions" },
  { id: "equivalent", term: 2, name: "Equivalent Fractions", lesson: "Equivalent fractions and simplest form" },
  { id: "factors", term: 2, name: "Factors", lesson: "Factors of numbers up to 100" },
  { id: "multiples", term: 2, name: "Multiples", lesson: "Multiples of numbers up to 100" },
];

export function fmt(n) {
  return Number(n).toLocaleString("en-US");
}

export function displayChoice(question, canonical) {
  if (question.answerFormat === "integer" && /^-?\d+$/.test(String(canonical))) {
    return fmt(canonical);
  }
  return String(canonical);
}

const ONES = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];

function chunkWords(n) {
  let s = "";
  if (n >= 100) {
    s += ONES[Math.floor(n / 100)] + " hundred";
    n %= 100;
    if (n) s += " ";
  }
  if (n >= 20) {
    s += TENS[Math.floor(n / 10)];
    if (n % 10) s += "-" + ONES[n % 10];
  } else if (n > 0) s += ONES[n];
  return s;
}

export function numberToWords(n) {
  if (n === 0) return "zero";
  if (n === 1000000) return "one million";
  const parts = [];
  if (n >= 1000) {
    parts.push(chunkWords(Math.floor(n / 1000)) + " thousand");
    n %= 1000;
  }
  if (n) parts.push(chunkWords(n));
  return parts.join(" ");
}

function roundTo(n, place) {
  const up = Math.floor(n / place);
  const rem = n % place;
  if (rem * 2 >= place) return (up + 1) * place;
  return up * place;
}

function roundLargest(n) {
  const place = 10 ** (String(Math.trunc(n)).length - 1);
  return roundTo(n, place);
}

function gcd(a, b) {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) {
    const t = a % b;
    a = b;
    b = t;
  }
  return a || 1;
}

function fracStr(n, d) {
  if (d < 0) {
    n = -n;
    d = -d;
  }
  const g = gcd(n, d);
  n /= g;
  d /= g;
  if (d === 1) return String(n);
  const w = Math.floor(n / d);
  const r = n % d;
  if (w <= 0) return `${r}/${d}`;
  if (r === 0) return String(w);
  return `${w} ${r}/${d}`;
}

function improperStr(n, d) {
  const g = gcd(n, d);
  return `${n / g}/${d / g}`;
}

function evalExpr(tokens) {
  const flat = tokens.map((t) => (Array.isArray(t) ? evalExpr(t) : t));
  const stack = [];
  for (let i = 0; i < flat.length; i++) {
    const t = flat[i];
    if (t === "*" || t === "/") {
      const b = flat[++i];
      const a = stack.pop();
      if (t === "/" && a % b !== 0) throw new Error("non-integer division");
      stack.push(t === "*" ? a * b : a / b);
    } else stack.push(t);
  }
  let result = stack[0];
  for (let i = 1; i < stack.length; i += 2) {
    const op = stack[i];
    const b = stack[i + 1];
    result = op === "+" ? result + b : result - b;
  }
  return result;
}

function formatExpr(tokens) {
  return tokens
    .map((t) => {
      if (Array.isArray(t)) return `(${formatExpr(t)})`;
      if (t === "*") return "×";
      if (t === "/") return "÷";
      if (t === "-") return "−";
      if (t === "+") return "+";
      return fmt(t);
    })
    .join(" ");
}

function fmtTime(h, m) {
  const suffix = h >= 12 ? "p.m." : "a.m.";
  let hr = h % 12;
  if (hr === 0) hr = 12;
  return `${hr}:${String(m).padStart(2, "0")} ${suffix}`;
}

const PLACE_NAME = {
  1: "ones",
  10: "tens",
  100: "hundreds",
  1000: "thousands",
  10000: "ten thousands",
  100000: "hundred thousands",
};

const questions = [];
let seq = 0;

function push(entry) {
  if (!entry.explain || entry.explain.length < 12) throw new Error(`short explain ${entry.id}`);
  if (!entry.answer && entry.answer !== 0) throw new Error(`missing answer ${entry.id}`);
  entry.answer = String(entry.answer);
  if (entry.type === "mc") {
    entry.choices = entry.choices.map(String);
    if (!entry.choices.includes(entry.answer)) throw new Error(`answer missing ${entry.id}`);
    if (new Set(entry.choices).size !== entry.choices.length) throw new Error(`dup choice ${entry.id}`);
    if (entry.choices.length < 2 || entry.choices.length > 4) throw new Error(`choice count ${entry.id}`);
  }
  questions.push(entry);
}


function ordinal(k) {
  const n = Number(k);
  const v = n % 100;
  const suffix = v >= 11 && v <= 13 ? "th" : (["th", "st", "nd", "rd"][n % 10] || "th");
  return `${n}${suffix}`;
}

function intChoices(n) {
  const deltas = [10, -10, 100, -100, 1000, -1000, 9, -9, 20, -20, 2, -1, 50, -50];
  const out = [n];
  for (const d of deltas) {
    const v = n + d;
    if (v >= 0 && !out.includes(v)) out.push(v);
    if (out.length === 4) break;
  }
  if (out.length < 4) throw new Error("choices for " + n);
  return out.map(String);
}

function digitChoices(d) {
  const out = [d];
  for (const v of [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]) {
    if (!out.includes(v)) out.push(v);
    if (out.length === 4) break;
  }
  return out.map(String);
}

function base(skill, difficulty, spec) {
  return {
    id: `${skill}-${++seq}`,
    term: SKILLS.find((s) => s.id === skill).term,
    skill,
    difficulty,
    spec,
  };
}

function addCalc(skill, difficulty, spec, prompt, answer, explain, type, choices, format) {
  const row = {
    ...base(skill, difficulty, spec),
    type,
    prompt,
    answer: String(answer),
    explain,
    answerFormat: format || (type === "numeric" ? "integer" : "text"),
  };
  if (type === "mc") row.choices = choices || intChoices(Number(answer));
  push(row);
}

function angleKind(deg) {
  if (deg === 90) return "right";
  if (deg < 90) return "acute";
  if (deg < 180) return "obtuse";
  throw new Error("angle " + deg);
}

const ANGLE_WHY = {
  acute: "less than 90°. A right angle is a square corner.",
  right: "exactly 90°, like the corner of a book.",
  obtuse: "greater than 90° and less than 180°.",
};

[15, 45, 60, 89, 90, 91, 100, 120, 135, 150, 170, 35].forEach((deg, i) => {
  const kind = angleKind(deg);
  const difficulty = deg === 89 || deg === 91 || deg === 170 ? "medium" : "easy";
  addCalc(
    "angles",
    difficulty,
    { op: "angle-type", deg },
    `What kind of angle measures ${deg}°?`,
    kind,
    `A ${deg}° angle is ${kind} because it is ${ANGLE_WHY[kind]}`,
    "mc",
    ["acute", "right", "obtuse"],
    "text",
  );
});

[
  { want: "obtuse", options: [30, 90, 137, 80] },
  { want: "acute", options: [95, 90, 20, 110] },
  { want: "right", options: [80, 90, 100, 45] },
  { want: "acute", options: [179, 90, 1, 91] },
].forEach(({ want, options }) => {
  const hit = options.find((d) => angleKind(d) === want);
  addCalc(
    "angles",
    "easy",
    { op: "which-angle", want, options },
    `Which measure is ${/^[aeiou]/.test(want) ? "an" : "a"} ${want} angle?`,
    `${hit}°`,
    `${hit}° is ${want} because it is ${ANGLE_WHY[want]}`,
    "mc",
    options.map((d) => `${d}°`),
    "text",
  );
});

[
  ["right-angle-degrees", "How many degrees are in a right angle?", "90", ["45", "90", "180", "360"], "A right angle is a square corner. It measures 90°."],
  ["triangle-angle-sum", "What is the sum of the interior angles of any triangle?", "180", ["90", "180", "270", "360"], "The three angles inside every triangle add up to 180°."],
  ["quad-sides", "How many sides does every quadrilateral have?", "4", ["3", "4", "5", "6"], "Quad means four. Every quadrilateral has 4 sides."],
  ["square-id", "Which shape has 4 equal sides and 4 right angles?", "square", ["square", "rectangle", "trapezoid", "rhombus"], "A square has equal sides and square corners. A rhombus has equal sides but not always right angles."],
  ["rectangle-id", "Which shape has 4 right angles and opposite sides equal, but not all four sides equal?", "rectangle", ["square", "rectangle", "trapezoid", "triangle"], "A rectangle has four square corners. If all sides were equal it would be a square."],
  ["rhombus-id", "Which shape has 4 equal sides and does not need right angles?", "rhombus", ["rhombus", "trapezoid", "rectangle", "triangle"], "A rhombus has 4 equal sides. Its corners do not have to be 90°."],
  ["trapezoid-id", "Which shape has exactly one pair of parallel sides?", "trapezoid", ["square", "rectangle", "parallelogram", "trapezoid"], "A trapezoid has exactly one pair of parallel sides."],
  ["parallelogram-id", "Which shape has two pairs of parallel sides and no right angles required?", "parallelogram", ["parallelogram", "trapezoid", "triangle", "circle"], "Both pairs of sides in a parallelogram are parallel."],
  ["equilateral-id", "What do we call a triangle with all three sides equal?", "equilateral", ["equilateral", "isosceles", "scalene", "right"], "Equilateral means all sides are equal."],
  ["isosceles-id", "What do we call a triangle with exactly two sides equal?", "isosceles", ["equilateral", "isosceles", "scalene", "obtuse"], "Isosceles means exactly two sides match."],
  ["scalene-id", "What do we call a triangle with all sides different lengths?", "scalene", ["equilateral", "isosceles", "scalene", "right"], "Scalene means no sides are the same length."],
  ["acute-tri", "What do we call a triangle whose angles are all less than 90°?", "acute", ["acute", "right", "obtuse", "scalene"], "If every angle is less than 90°, the triangle is acute."],
  ["right-tri", "What do we call a triangle with one 90° angle?", "right", ["acute", "right", "obtuse", "equilateral"], "One right angle makes a right triangle."],
  ["obtuse-tri", "What do we call a triangle with one angle greater than 90°?", "obtuse", ["acute", "right", "obtuse", "equilateral"], "One obtuse angle makes an obtuse triangle."],
  ["mdas-order", "In MDAS, which operations do you do first?", "multiplication and division", ["addition and subtraction", "multiplication and division", "only the first number", "only subtraction"], "MDAS: multiply or divide from left to right first, then add or subtract from left to right."],
  ["rect-right-angles", "How many right angles does a rectangle have?", "4", ["2", "3", "4", "6"], "Every corner of a rectangle is a right angle, so there are 4."],
  ["trap-parallel-pairs", "How many pairs of parallel sides does a trapezoid have?", "1", ["0", "1", "2", "4"], "A trapezoid has exactly one pair of parallel sides."],
  ["para-parallel-pairs", "How many pairs of parallel sides does a parallelogram have?", "2", ["0", "1", "2", "4"], "A parallelogram has two pairs of parallel sides."],
  ["which-quad", "Which of these shapes is a quadrilateral?", "trapezoid", ["triangle", "trapezoid", "circle", "pentagon"], "A trapezoid has 4 sides, so it is a quadrilateral."],
].forEach(([key, prompt, answer, choices, explain]) => {
  const skill = key.startsWith("mdas") ? "mdas" : key.includes("tri") || key.startsWith("equilateral") || key.startsWith("iso") || key.startsWith("scalene") || key === "triangle-angle-sum" ? "triangles" : key.includes("square") || key.includes("rect") || key.includes("rhomb") || key.includes("trap") || key.includes("para") || key === "quad-sides" || key === "which-quad" ? "quads" : "angles";
  addCalc(skill, "easy", { op: "fact", key }, prompt, answer, explain, "mc", choices, "text");
});

function triBySides(sides) {
  const [a, b, c] = [...sides].sort((x, y) => x - y);
  if (a + b <= c) return "not a triangle";
  if (sides[0] === sides[1] && sides[1] === sides[2]) return "equilateral";
  if (sides[0] === sides[1] || sides[1] === sides[2] || sides[0] === sides[2]) return "isosceles";
  return "scalene";
}

[
  [5, 5, 5],
  [6, 6, 6],
  [7, 7, 10],
  [5, 5, 6],
  [5, 6, 7],
  [4, 5, 6],
  [8, 8, 4],
  [3, 4, 5],
  [4, 6, 7],
  [6, 8, 8],
  [5, 7, 9],
  [6, 7, 8],
  [10, 10, 12],
  [9, 9, 9],
].forEach((sides) => {
  const answer = triBySides(sides);
  if (answer === "not a triangle") throw new Error(`invalid triangle ${sides}`);
  const why =
    answer === "not a triangle"
      ? `The two shorter sides must add up to more than the longest side. ${sides.join(" cm, ")} cm cannot close.`
      : `Sides ${sides.join(" cm, ")} cm make a ${answer} triangle.`;
  addCalc(
    "triangles",
    answer === "not a triangle" ? "medium" : "easy",
    { op: "tri-sides", sides },
    `What kind of triangle has sides ${sides[0]} cm, ${sides[1]} cm, and ${sides[2]} cm?`,
    answer,
    why,
    "mc",
    ["equilateral", "isosceles", "scalene"],
    "text",
  );
});

function triByAngles(angles) {
  if (angles.some((a) => a === 90)) return "right";
  if (angles.some((a) => a > 90)) return "obtuse";
  return "acute";
}

[
  [60, 60, 60],
  [50, 60, 70],
  [90, 45, 45],
  [90, 30, 60],
  [110, 40, 30],
  [120, 35, 25],
  [80, 80, 20],
  [91, 44, 45],
  [89, 46, 45],
  [70, 55, 55],
].forEach((angles) => {
  const answer = triByAngles(angles);
  addCalc(
    "triangles",
    angles.some((a) => a === 89 || a === 91) ? "medium" : "easy",
    { op: "tri-angles", angles },
    `A triangle has angles ${angles[0]}°, ${angles[1]}°, and ${angles[2]}°. What kind of triangle is it?`,
    answer,
    `The angles add to ${angles[0] + angles[1] + angles[2]}°. This triangle is ${answer}.`,
    "mc",
    ["acute", "right", "obtuse"],
    "text",
  );
});

function peri(skill, difficulty, parts, prompt, explain) {
  const answer = parts.reduce((s, n) => s + n, 0);
  addCalc(skill, difficulty, { op: "peri", parts }, prompt, answer, explain, difficulty === "easy" ? "mc" : "numeric", difficulty === "easy" ? intChoices(answer) : null, "integer");
}

peri("perimeter", "easy", [7, 7, 7, 7], "A square has sides of 7 cm. What is its perimeter in centimeters?", "A square has 4 equal sides. 7 + 7 + 7 + 7 = 28 cm.");
peri("perimeter", "easy", [12, 12, 12, 12], "A square tile is 12 cm on each side. What is its perimeter in centimeters?", "4 × 12 = 48 cm.");
peri("perimeter", "easy", [9, 9, 9, 9], "A rhombus has sides of 9 cm. What is its perimeter in centimeters?", "All 4 sides match. 4 × 9 = 36 cm.");
peri("perimeter", "medium", [8, 3, 8, 3], "A rectangle is 8 cm long and 3 cm wide. What is its perimeter in centimeters?", "Add all four sides: 8 + 3 + 8 + 3 = 22 cm.");
peri("perimeter", "medium", [15, 6, 15, 6], "A rectangle is 15 m long and 6 m wide. What is its perimeter in meters?", "15 + 6 + 15 + 6 = 42 m.");
peri("perimeter", "medium", [20, 10, 20, 10], "The school garden is a rectangle 20 m by 10 m. What is its perimeter in meters?", "Go around the garden: 20 + 10 + 20 + 10 = 60 m.");
peri("perimeter", "medium", [6, 4, 6, 4], "A parallelogram has side lengths 6 cm and 4 cm. What is its perimeter in centimeters?", "Opposite sides match. 6 + 4 + 6 + 4 = 20 cm.");
peri("perimeter", "medium", [13, 13, 13, 13], "Each side of a rhombus poster is 13 cm. What is its perimeter in centimeters?", "4 × 13 = 52 cm.");
peri("perimeter", "medium", [5, 8, 5, 12], "A trapezoid has sides 5 cm, 8 cm, 5 cm, and 12 cm. What is its perimeter in centimeters?", "Add every side: 5 + 8 + 5 + 12 = 30 cm.");
peri("perimeter", "hard", [8, 8, 8, 5, 5], "A house shape is a square of side 8 cm with a triangular roof. The two roof slopes are 5 cm each. The roof base is shared with the square, so it is not part of the outside. What is the perimeter in centimeters?", "Walk the outside only: three sides of the square and two roof slopes. 8 + 8 + 8 + 5 + 5 = 34 cm.");
peri("perimeter", "hard", [10, 10, 10, 6, 6], "A bigger house shape has a square of side 10 cm and two roof slopes of 6 cm. The shared base is not part of the perimeter. What is the perimeter in centimeters?", "10 + 10 + 10 + 6 + 6 = 42 cm.");
peri("perimeter", "hard", [9, 4, 3, 5, 6, 9], "The outer sides of an L-shaped figure are 9 cm, 4 cm, 3 cm, 5 cm, 6 cm, and 9 cm. What is the perimeter in centimeters?", "Add the outer sides: 9 + 4 + 3 + 5 + 6 + 9 = 36 cm.");
peri("perimeter", "hard", [8, 3, 5, 4, 3, 7], "An L-shaped path has outer sides 8 m, 3 m, 5 m, 4 m, 3 m, and 7 m. What is the perimeter in meters?", "8 + 3 + 5 + 4 + 3 + 7 = 30 m.");
peri("perimeter", "medium", [25, 14, 25, 14], "Andrea's garden is 25 m long and 14 m wide. What is the perimeter in meters?", "25 + 14 + 25 + 14 = 78 m.");

const WORD_NUMS = [233930, 48029, 1000000, 1000, 25000, 104, 500000, 618, 7004, 12045];
WORD_NUMS.forEach((n, i) => {
  const words = numberToWords(n);
  const nearby = [n, n === 1000000 ? 999000 : n + 1000, n >= 100 ? n - 20 : n + 7, n >= 1000 ? n + 100 : n + 11];
  const uniq = [...new Set(nearby)].slice(0, 4).map(String);
  while (uniq.length < 4) uniq.push(String(n + uniq.length * 3));
  if (i % 2 === 0) {
    const wordChoices = [...new Set([words, numberToWords(nearby[1]), numberToWords(Math.max(0, nearby[2])), numberToWords(nearby[3])])];
    addCalc("words", n >= 100000 ? "medium" : "easy", { op: "words", n, mode: "to-words" }, `How do you write ${fmt(n)} in words?`, words, `${fmt(n)} is written "${words}".`, "mc", wordChoices, "text");
  } else {
    addCalc("words", n >= 100000 ? "medium" : "easy", { op: "words", n, mode: "to-num" }, `Which number is written "${words}"?`, String(n), `"${words}" is ${fmt(n)}.`, "mc", uniq, "integer");
  }
});

[
  [482039, 1000, "value"],
  [482039, 10000, "digit"],
  [105280, 10000, "digit"],
  [105280, 1000, "value"],
  [760014, 100000, "value"],
  [760014, 100000, "digit"],
  [333333, 1, "digit"],
  [333333, 10, "value"],
  [254819, 100, "value"],
  [617452, 10000, "digit"],
  [840263, 1000, "value"],
  [125000, 100000, "digit"],
].forEach(([n, place, ask]) => {
  const digit = Math.floor(n / place) % 10;
  const value = digit * place;
  const answer = ask === "digit" ? digit : value;
  const name = PLACE_NAME[place];
  const prompt = ask === "digit" ? `In ${fmt(n)}, what digit is in the ${name} place?` : `In ${fmt(n)}, what is the value of the digit in the ${name} place?`;
  const explain = ask === "digit" ? `The ${name} digit in ${fmt(n)} is ${digit}.` : `The ${name} digit is ${digit}, so its value is ${fmt(value)}.`;
  addCalc("place", n >= 100000 ? "medium" : "easy", { op: "place", n, place, ask }, prompt, answer, explain, ask === "digit" ? "mc" : "numeric", ask === "digit" ? digitChoices(digit) : null, "integer");
});

[
  [100000, 99999],
  [250000, 250000],
  [48029, 48092],
  [105000, 150000],
  [999999, 1000000],
  [320450, 320449],
  [70000, 69999],
  [618000, 618000],
  [48215, 48251],
  [800000, 799999],
].forEach(([a, b]) => {
  const answer = a === b ? "=" : a > b ? ">" : "<";
  const word = answer === "=" ? "equal to" : answer === ">" ? "greater than" : "less than";
  addCalc("compare", a >= 100000 ? "medium" : "easy", { op: "compare", a, b }, `Compare. Choose <, >, or =.  ${fmt(a)}  ?  ${fmt(b)}`, answer, `${fmt(a)} is ${word} ${fmt(b)}.`, "mc", ["<", ">", "="], "text");
});

[
  [148029, 100000],
  [150000, 200000],
  [864200, 900000],
  [34999, 0],
  [950000, 1000000],
  [449999, 400000],
  [50000, 100000],
  [120000, 100000],
  [275000, 300000],
  [99999, 100000],
].forEach(([n, expected], i) => {
  const got = roundTo(n, 100000);
  if (got !== expected) throw new Error(`round check ${n} got ${got}`);
  const explain =
    n === 34999
      ? "34,999 is less than halfway to 100,000, so it rounds down to 0."
      : `Look at the ten-thousands place. ${fmt(n)} rounds to ${fmt(got)}.`;
  addCalc("round", n < 100000 ? "hard" : "medium", { op: "round", n, place: 100000 }, `Round ${fmt(n)} to the nearest hundred thousand.`, got, explain, i % 2 === 0 ? "mc" : "numeric", i % 2 === 0 ? intChoices(got) : null, "integer");
});

let estimateCount = 0;
function addEstimate(kind, a, b, difficulty) {
  let answer;
  let prompt;
  let explain;
  if (kind === "sum") {
    const ra = roundLargest(a);
    const rb = roundLargest(b);
    answer = ra + rb;
    prompt = `Estimate ${fmt(a)} + ${fmt(b)} by rounding each number to its largest place value.`;
    explain = `${fmt(a)} rounds to ${fmt(ra)} and ${fmt(b)} rounds to ${fmt(rb)}. ${fmt(ra)} + ${fmt(rb)} = ${fmt(answer)}.`;
  } else if (kind === "diff") {
    const ra = roundLargest(a);
    const rb = roundLargest(b);
    answer = ra - rb;
    prompt = `Estimate ${fmt(a)} − ${fmt(b)} by rounding each number to its largest place value.`;
    explain = `${fmt(a)} rounds to ${fmt(ra)} and ${fmt(b)} rounds to ${fmt(rb)}. ${fmt(ra)} − ${fmt(rb)} = ${fmt(answer)}.`;
  } else if (kind === "prod") {
    const ra = roundLargest(a);
    const rb = roundLargest(b);
    answer = ra * rb;
    prompt = `Estimate ${fmt(a)} × ${fmt(b)} by rounding each number to its largest place value.`;
    explain = `${fmt(a)} rounds to ${fmt(ra)} and ${fmt(b)} rounds to ${fmt(rb)}. ${fmt(ra)} × ${fmt(rb)} = ${fmt(answer)}.`;
  } else {
    const ra = roundTo(a, 10);
    const rb = roundTo(b, 10);
    answer = ra / rb;
    prompt = `Estimate ${fmt(a)} ÷ ${fmt(b)}. Round each number to the nearest ten, then divide.`;
    explain = `${fmt(a)} rounds to ${fmt(ra)} and ${fmt(b)} rounds to ${fmt(rb)}. ${fmt(ra)} ÷ ${fmt(rb)} = ${fmt(answer)}.`;
  }
  const mc = estimateCount++ % 2 === 0;
  addCalc("estimate", difficulty, { op: `estimate-${kind}`, a, b }, prompt, answer, explain, mc ? "mc" : "numeric", mc ? intChoices(answer) : null, "integer");
}

addEstimate("sum", 48029, 233930, "medium");
addEstimate("sum", 62415, 19387, "medium");
addEstimate("sum", 148200, 362450, "hard");
addEstimate("diff", 233930, 48029, "medium");
addEstimate("diff", 864200, 148029, "hard");
addEstimate("prod", 6742, 23, "medium");
addEstimate("prod", 482, 21, "medium");
addEstimate("prod", 864, 75, "hard");

(() => {
  const seen = new Set();
  let added = 0;
  for (let b = 18; b <= 96 && added < 6; b++) {
    for (let q = 12; q <= 160 && added < 6; q++) {
      const a = b * q;
      if (a < 300 || a > 8000) continue;
      const ra = roundTo(a, 10);
      const rb = roundTo(b, 10);
      if (rb < 10 || ra % rb !== 0) continue;
      if (a % 10 === 0 && b % 10 === 0) continue;
      const key = `${ra}/${rb}`;
      if (seen.has(key)) continue;
      seen.add(key);
      addEstimate("quot", a, b, a >= 4000 ? "hard" : "medium");
      added++;
      break;
    }
  }
  if (added < 4) throw new Error("not enough quotient estimates");
})();

[
  [1250, 340, "easy"],
  [2408, 1571, "easy"],
  [5036, 2964, "easy"],
  [8420, 1305, "easy"],
  [48029, 233930, "medium"],
  [62415, 19387, "medium"],
  [104250, 86749, "medium"],
  [250608, 149392, "medium"],
  [375864, 428157, "hard"],
  [506780, 293465, "hard"],
  [812346, 154789, "hard"],
  [99000, 88000, "medium"],
].forEach(([a, b, difficulty], i) => {
  const sum = a + b;
  const explain = `${fmt(a)} + ${fmt(b)} = ${fmt(sum)}. Line the digits up and add from the ones place.`;
  const sample = a === 48029 && b === 233930;
  addCalc(
    "addition",
    difficulty,
    { op: "add", a, b },
    `${fmt(a)} + ${fmt(b)} = ?`,
    sum,
    sample ? "Line up the digits and add from the ones. 48,029 + 233,930 = 281,959." : explain,
    i % 2 === 0 ? "mc" : "numeric",
    i % 2 === 0 ? intChoices(sum) : null,
    "integer",
  );
});

[
  [5000, 2750, "easy"],
  [8042, 3567, "easy"],
  [90000, 45821, "medium"],
  [233930, 48029, "medium"],
  [500000, 125640, "medium"],
  [760014, 259386, "medium"],
  [999999, 100001, "hard"],
  [820450, 367895, "hard"],
  [105280, 94765, "medium"],
  [64000, 18543, "easy"],
].forEach(([a, b, difficulty], i) => {
  const diff = a - b;
  addCalc("subtraction", difficulty, { op: "sub", a, b }, `${fmt(a)} − ${fmt(b)} = ?`, diff, `${fmt(a)} − ${fmt(b)} = ${fmt(diff)}. Regroup when a digit is too small.`, i % 2 === 0 ? "numeric" : "mc", i % 2 === 0 ? null : intChoices(diff), "integer");
});

[
  [304, 2, "easy"],
  [512, 4, "easy"],
  [2175, 3, "easy"],
  [4086, 5, "medium"],
  [126, 24, "medium"],
  [235, 16, "medium"],
  [482, 21, "medium"],
  [6742, 23, "medium"],
  [3642, 8, "medium"],
  [2508, 32, "hard"],
  [1975, 46, "hard"],
  [864, 75, "hard"],
].forEach(([a, b, difficulty], i) => {
  const prod = a * b;
  const sample = a === 6742 && b === 23;
  const explain = sample
    ? "Multiply 6,742 × 20 = 134,840 and 6,742 × 3 = 20,226. Add them: 134,840 + 20,226 = 155,066."
    : `${fmt(a)} × ${fmt(b)} = ${fmt(prod)}.`;
  const choices = sample ? ["155066", "154966", "156066", "145066"] : intChoices(prod);
  addCalc("multiplication", difficulty, { op: "mul", a, b }, `${fmt(a)} × ${fmt(b)} = ?`, prod, explain, sample || i % 2 === 1 ? "mc" : "numeric", sample || i % 2 === 1 ? choices : null, "integer");
});

[
  [42, 171, "medium"],
  [4, 241, "easy"],
  [8, 321, "easy"],
  [6, 148, "easy"],
  [5, 1357, "medium"],
  [12, 420, "medium"],
  [15, 246, "medium"],
  [24, 315, "hard"],
  [25, 184, "medium"],
  [36, 125, "hard"],
  [18, 407, "hard"],
  [7, 986, "medium"],
].forEach(([b, q, difficulty], i) => {
  const a = b * q;
  const explain = b === 42 && q === 171 ? "42 × 171 = 7,182, so 7,182 ÷ 42 = 171." : `${fmt(a)} ÷ ${fmt(b)} = ${fmt(q)} because ${fmt(b)} × ${fmt(q)} = ${fmt(a)}.`;
  addCalc("division", difficulty, { op: "div", a, b }, `${fmt(a)} ÷ ${fmt(b)} = ?`, q, explain, i % 2 === 0 ? "numeric" : "mc", i % 2 === 0 ? null : intChoices(q), "integer");
});

[
  [100, 6],
  [250, 9],
  [1000, 6],
  [58, 5],
  [200, 12],
  [75, 8],
].forEach(([a, b]) => {
  const q = Math.floor(a / b);
  const r = a % b;
  const answer = `${q} r ${r}`;
  const alts = [`${q + 1} r ${r}`, `${q} r ${r + 1}`, `${q - 1} r ${r}`, answer].filter((v, i, arr) => arr.indexOf(v) === i).slice(0, 4);
  if (!alts.includes(answer)) alts[0] = answer;
  addCalc("division", "medium", { op: "divrem", a, b }, `${fmt(a)} ÷ ${fmt(b)} = ? Choose the quotient and remainder.`, answer, `${fmt(b)} × ${q} = ${fmt(b * q)}, and ${fmt(a)} − ${fmt(b * q)} = ${r}. So the answer is ${answer}.`, "mc", alts, "text");
});

const MDAS = [
  { idHint: "m1", tokens: [18, "+", 6, "*", 3, "-", 4], difficulty: "medium", expect: 32 },
  { idHint: "m2", tokens: [7, "*", 8, "-", 5, "*", 4], difficulty: "medium", expect: 36 },
  { idHint: "m3", tokens: [48, "/", 6, "+", 5], difficulty: "easy", expect: 13 },
  { idHint: "m4", tokens: [9, "+", 12, "/", 3, "*", 2], difficulty: "hard", expect: 17 },
  { idHint: "m5", tokens: [100, "-", 4, "*", 15, "+", 6], difficulty: "medium", expect: 46 },
  { idHint: "m6", tokens: [[8, "+", 4], "*", 5], difficulty: "easy", expect: 60 },
  { idHint: "m7", tokens: [3, "*", [15, "-", 7], "+", 4], difficulty: "medium", expect: 28 },
  { idHint: "m8", tokens: [72, "/", [3, "*", 4]], difficulty: "medium", expect: 6 },
  { idHint: "m9", tokens: [20, "-", 8, "/", 2, "+", 6, "*", 3], difficulty: "hard", expect: 34 },
  { idHint: "m10", tokens: [5, "*", 5, "+", 12, "/", 4, "-", 3], difficulty: "medium", expect: 25 },
  { idHint: "m11", tokens: [4, "+", 4, "*", 4, "-", 4], difficulty: "easy", expect: 16 },
  { idHint: "m12", tokens: [[9, "-", 3], "*", [2, "+", 5]], difficulty: "medium", expect: 42 },
];

MDAS.forEach((row, i) => {
  const value = evalExpr(row.tokens);
  if (value !== row.expect) throw new Error(`mdas ${row.idHint} ${value}`);
  const shown = formatExpr(row.tokens);
  addCalc("mdas", row.difficulty, { op: "expr", tokens: row.tokens }, `Use MDAS. ${shown} = ?`, value, `Do × and ÷ from left to right before + and −. ${shown} = ${fmt(value)}.`, i % 2 === 0 ? "numeric" : "mc", i % 2 === 0 ? null : intChoices(value), "integer");
});

const STORIES = [
  {
    prompt: "There are 8 boxes with 6 mangoes each. Liza gives away 10 mangoes. Which number sentence shows how many are left?",
    tokens: [8, "*", 6, "-", 10],
    alts: [[8, "+", 6, "-", 10], [8, "*", 6, "+", 10], [8, "*", 10, "-", 6]],
    explain: "8 boxes × 6 mangoes is 48, then give away 10. The sentence is 8 × 6 − 10.",
  },
  {
    prompt: "Carlo buys 12 notebooks at ₱45 each and pays with ₱600. Which number sentence shows his change?",
    tokens: [600, "-", 12, "*", 45],
    alts: [[600, "-", 12, "-", 45], [12, "*", 45, "+", 600], [600, "+", 12, "*", 45]],
    explain: "The notebooks cost 12 × 45. Change is 600 − 12 × 45.",
  },
  {
    prompt: "A jeepney ride costs ₱15. Paolo rides 24 times. Which number sentence shows the total fare?",
    tokens: [15, "*", 24],
    alts: [[15, "+", 24], [24, "-", 15], [15, "*", 20]],
    explain: "Same fare many times is multiplication: 15 × 24.",
  },
  {
    prompt: "The fair earns ₱3,500 on Friday and ₱2,750 on Saturday, then spends ₱1,200. Which sentence shows the money left?",
    tokens: [3500, "+", 2750, "-", 1200],
    alts: [[3500, "+", 2750, "+", 1200], [3500, "+", 1200, "-", 2750], [3500, "*", 2]],
    explain: "Add the two days, then subtract the spending: 3,500 + 2,750 − 1,200.",
  },
  {
    prompt: "Bea reads 18 pages a day for 15 days, then reads 20 more pages. Which sentence matches?",
    tokens: [18, "*", 15, "+", 20],
    alts: [[18, "+", 15, "+", 20], [18, "*", 15, "-", 20], [18, "*", 20, "+", 15]],
    explain: "18 × 15 pages, plus 20 more.",
  },
  {
    prompt: "The class needs 240 sticks and has 9 packs of 24. Which sentence shows how many more sticks they need?",
    tokens: [240, "-", 9, "*", 24],
    alts: [[240, "-", 9, "-", 24], [9, "*", 24], [240, "+", 9, "*", 24]],
    explain: "They already have 9 × 24. Still needed is 240 − 9 × 24.",
  },
  {
    prompt: "Sofia sells 36 cups at ₱25 each and spends ₱180. Which sentence shows the profit?",
    tokens: [36, "*", 25, "-", 180],
    alts: [[36, "*", 25, "+", 180], [36, "*", 180], [25, "*", 180]],
    explain: "Money in is 36 × 25. Profit is that amount minus 180.",
  },
  {
    prompt: "Diego shares ₱5,000 equally among 8 cousins. Which sentence shows one cousin's share?",
    tokens: [5000, "/", 8],
    alts: [[5000, "-", 8], [5000, "/", 5], [8, "*", 500]],
    explain: "Sharing equally is division: 5,000 ÷ 8.",
  },
];

STORIES.forEach((story) => {
  const choices = [story.tokens, ...story.alts].map((tokens) => formatExpr(tokens));
  addCalc("sentences", "medium", { op: "sentence", tokens: story.tokens, alts: story.alts }, story.prompt, formatExpr(story.tokens), story.explain, "mc", choices, "text");
});

[
  {
    skill: "word-problems",
    difficulty: "medium",
    tokens: [2450, "-", 875, "-", 260],
    prompt: "Mia has ₱2,450. She buys a bag for ₱875 and a book for ₱260. How much money is left?",
    explain: "₱2,450 − ₱875 = ₱1,575, then ₱1,575 − ₱260 = ₱1,315.",
  },
  {
    skill: "word-problems",
    difficulty: "easy",
    tokens: [15, "*", 24],
    prompt: "A jeepney ride costs ₱15. Paolo takes 24 rides this month. How much does he pay in pesos?",
    explain: "24 rides × ₱15 = ₱360.",
  },
  {
    skill: "word-problems",
    difficulty: "medium",
    tokens: [8, "*", 6, "-", 10],
    prompt: "Liza packs 8 boxes of 6 mangoes, then gives away 10 mangoes. How many mangoes are left?",
    explain: "8 × 6 = 48, and 48 − 10 = 38 mangoes.",
  },
  {
    skill: "word-problems",
    difficulty: "hard",
    tokens: [3500, "+", 2750, "-", 1200],
    prompt: "A school fair collects ₱3,500 on Friday and ₱2,750 on Saturday. Prizes cost ₱1,200. How much money is left?",
    explain: "₱3,500 + ₱2,750 = ₱6,250, then ₱6,250 − ₱1,200 = ₱5,050.",
  },
  {
    skill: "word-problems",
    difficulty: "medium",
    tokens: [600, "-", 12, "*", 45],
    prompt: "Carlo buys 12 notebooks at ₱45 each. He pays with ₱600. How much change does he get?",
    explain: "12 × ₱45 = ₱540. Change is ₱600 − ₱540 = ₱60.",
  },
  {
    skill: "word-problems",
    difficulty: "medium",
    tokens: [18, "*", 15, "+", 20],
    prompt: "Bea reads 18 pages a day for 15 days, then 20 more pages. How many pages does she read?",
    explain: "18 × 15 = 270, and 270 + 20 = 290 pages.",
  },
  {
    skill: "word-problems",
    difficulty: "hard",
    tokens: [240, "-", 9, "*", 24],
    prompt: "A class needs 240 sticks. They have 9 packs of 24 sticks. How many more sticks do they need?",
    explain: "9 × 24 = 216. They still need 240 − 216 = 24 sticks.",
  },
  {
    skill: "word-problems",
    difficulty: "hard",
    tokens: [36, "*", 25, "-", 180],
    prompt: "Sofia sells 36 cups of juice at ₱25 each. Ingredients cost ₱180. What is her profit in pesos?",
    explain: "36 × ₱25 = ₱900. Profit is ₱900 − ₱180 = ₱720.",
  },
  {
    skill: "word-problems",
    difficulty: "medium",
    tokens: [5000, "/", 8],
    prompt: "Diego shares ₱5,000 equally among 8 cousins. How many pesos does each cousin get?",
    explain: "₱5,000 ÷ 8 = ₱625.",
  },
].forEach((row, i) => {
  const value = evalExpr(row.tokens);
  addCalc(row.skill, row.difficulty, { op: "expr", tokens: row.tokens }, row.prompt, value, row.explain, i % 2 === 0 ? "numeric" : "mc", i % 2 === 0 ? null : intChoices(value), "integer");
});

const CONVERTS = [
  ["3 m = how many centimeters?", 3, "mul", 100, "1 m = 100 cm, so 3 × 100 = 300 cm.", "easy"],
  ["8 meters = how many centimeters?", 8, "mul", 100, "8 × 100 = 800 cm.", "easy"],
  ["2 kilometers = how many meters?", 2, "mul", 1000, "1 km = 1,000 m, so 2 × 1,000 = 2,000 m.", "easy"],
  ["5 km = how many meters?", 5, "mul", 1000, "5 × 1,000 = 5,000 m.", "medium"],
  ["400 centimeters = how many meters?", 400, "div", 100, "100 cm = 1 m, so 400 ÷ 100 = 4 m.", "medium"],
  ["3,000 meters = how many kilometers?", 3000, "div", 1000, "1,000 m = 1 km, so 3,000 ÷ 1,000 = 3 km.", "medium"],
  ["2 kilograms = how many grams?", 2, "mul", 1000, "1 kg = 1,000 g, so 2 × 1,000 = 2,000 g.", "easy"],
  ["4 kg = how many grams?", 4, "mul", 1000, "4 × 1,000 = 4,000 g.", "easy"],
  ["3 grams = how many milligrams?", 3, "mul", 1000, "1 g = 1,000 mg, so 3 × 1,000 = 3,000 mg.", "medium"],
  ["5,000 grams = how many kilograms?", 5000, "div", 1000, "1,000 g = 1 kg, so 5,000 ÷ 1,000 = 5 kg.", "medium"],
  ["8,000 milligrams = how many grams?", 8000, "div", 1000, "1,000 mg = 1 g, so 8,000 ÷ 1,000 = 8 g.", "medium"],
  ["2 liters = how many milliliters?", 2, "mul", 1000, "1 L = 1,000 mL, so 2 × 1,000 = 2,000 mL.", "easy"],
  ["7 L = how many milliliters?", 7, "mul", 1000, "7 × 1,000 = 7,000 mL.", "medium"],
  ["4,000 milliliters = how many liters?", 4000, "div", 1000, "1,000 mL = 1 L, so 4,000 ÷ 1,000 = 4 L.", "medium"],
];

CONVERTS.forEach(([prompt, value, dir, factor, explain, difficulty], i) => {
  const answer = dir === "mul" ? value * factor : value / factor;
  addCalc("convert", difficulty, { op: "convert", value, dir, factor }, prompt, answer, explain, i % 2 === 0 ? "mc" : "numeric", i % 2 === 0 ? intChoices(answer) : null, "integer");
});

const TIMES = [
  ["2 minutes = how many seconds?", 2, "mul", 60, "1 minute = 60 seconds, so 2 × 60 = 120 seconds.", "easy"],
  ["3 minutes = how many seconds?", 3, "mul", 60, "3 × 60 = 180 seconds.", "easy"],
  ["2 hours = how many minutes?", 2, "mul", 60, "1 hour = 60 minutes, so 2 × 60 = 120 minutes.", "easy"],
  ["4 days = how many hours?", 4, "mul", 24, "1 day = 24 hours, so 4 × 24 = 96 hours.", "medium"],
  ["2 weeks = how many days?", 2, "mul", 7, "1 week = 7 days, so 2 × 7 = 14 days.", "easy"],
  ["3 months = how many weeks? Use 4 weeks = 1 month.", 3, "mul", 4, "Use 4 weeks = 1 month. 3 × 4 = 12 weeks.", "medium"],
  ["2 years = how many months?", 2, "mul", 12, "1 year = 12 months, so 2 × 12 = 24 months.", "easy"],
  ["120 seconds = how many minutes?", 120, "div", 60, "60 seconds = 1 minute, so 120 ÷ 60 = 2 minutes.", "medium"],
  ["180 minutes = how many hours?", 180, "div", 60, "60 minutes = 1 hour, so 180 ÷ 60 = 3 hours.", "medium"],
  ["48 hours = how many days?", 48, "div", 24, "24 hours = 1 day, so 48 ÷ 24 = 2 days.", "medium"],
  ["21 days = how many weeks?", 21, "div", 7, "7 days = 1 week, so 21 ÷ 7 = 3 weeks.", "easy"],
  ["8 weeks = how many months? Use 4 weeks = 1 month.", 8, "div", 4, "Use 4 weeks = 1 month. 8 ÷ 4 = 2 months.", "medium"],
  ["36 months = how many years?", 36, "div", 12, "12 months = 1 year, so 36 ÷ 12 = 3 years.", "medium"],
];

TIMES.forEach(([prompt, value, dir, factor, explain, difficulty]) => {
  const answer = dir === "mul" ? value * factor : value / factor;
  addCalc("time", difficulty, { op: "convert", value, dir, factor }, prompt, answer, explain, difficulty === "hard" ? "numeric" : "mc", difficulty === "hard" ? null : intChoices(answer), "integer");
});

[
  [8, 15, 9, 0, "A class starts at 8:15 a.m. and ends at 9:00 a.m. How many minutes long is it?"],
  [10, 40, 12, 15, "A program runs from 10:40 a.m. to 12:15 p.m. How many minutes is that?"],
  [13, 20, 14, 5, "Paolo reads from 1:20 p.m. to 2:05 p.m. How many minutes does he read?"],
  [7, 5, 7, 50, "Breakfast is from 7:05 a.m. to 7:50 a.m. How many minutes is that?"],
  [9, 30, 11, 0, "A trip starts at 9:30 a.m. and ends at 11:00 a.m. How many minutes is the trip?"],
  [14, 15, 15, 0, "Practice runs from 2:15 p.m. to 3:00 p.m. How many minutes is practice?"],
  [8, 0, 10, 20, "The market is open from 8:00 a.m. to 10:20 a.m. How many minutes is that?"],
  [11, 10, 13, 0, "A movie starts at 11:10 a.m. and ends at 1:00 p.m. How many minutes long is it?"],
  [15, 40, 16, 25, "A game starts at 3:40 p.m. and ends at 4:25 p.m. How many minutes is the game?"],
  [6, 50, 8, 5, "Isla walks from 6:50 a.m. to 8:05 a.m. How many minutes does she walk?"],
].forEach(([sh, sm, eh, em, prompt], i) => {
  const answer = eh * 60 + em - (sh * 60 + sm);
  addCalc("time", answer >= 90 ? "hard" : "medium", { op: "elapsed", sh, sm, eh, em }, prompt, answer, `From ${fmtTime(sh, sm)} to ${fmtTime(eh, em)} is ${answer} minutes.`, i % 2 === 0 ? "numeric" : "mc", i % 2 === 0 ? null : intChoices(answer), "integer");
});

function kindOf(n, d, mixed) {
  if (mixed) return "mixed";
  if (n < d) return "proper";
  return "improper";
}

[
  { n: 7, d: 4 },
  { n: 3, d: 5 },
  { mixed: true, w: 1, n: 3, d: 4 },
  { n: 8, d: 8 },
  { n: 2, d: 2 },
  { n: 9, d: 10 },
  { n: 5, d: 3 },
  { mixed: true, w: 2, n: 1, d: 5 },
  { n: 4, d: 5 },
  { n: 11, d: 4 },
  { n: 1, d: 8 },
  { mixed: true, w: 3, n: 2, d: 7 },
].forEach((row) => {
  const mixed = Boolean(row.mixed);
  const d = row.d;
  const num = mixed ? row.n : row.n;
  const shown = mixed ? `${row.w} ${row.n}/${d}` : `${row.n}/${d}`;
  const answer = kindOf(mixed ? row.w * d + row.n : row.n, d, mixed);
  const explain = mixed
    ? `${shown} has a whole number and a fraction, so it is a mixed number.`
    : answer === "proper"
      ? `${shown} is proper because the numerator is less than the denominator.`
      : `${shown} is improper because the numerator is not less than the denominator.`;
  addCalc(
    "frac-types",
    "easy",
    { op: "frac-kind", n: mixed ? row.w * d + num : num, d, mixed, whole: mixed ? row.w : 0, num },
    `What kind of number is ${shown}?`,
    answer,
    explain,
    "mc",
    ["proper", "improper", "mixed"],
    "text",
  );
});

[
  [7, 4],
  [11, 5],
  [8, 3],
  [9, 4],
  [13, 2],
  [10, 10],
].forEach(([n, d], i) => {
  const answer = fracStr(n, d);
  addCalc("mixed", "medium", { op: "to-mixed", n, d }, `Rewrite the improper fraction ${n}/${d} as a mixed number or a whole number.`, answer, `${n} ÷ ${d} gives ${answer}.`, i % 2 ? "mc" : "numeric", i % 2 ? [answer, fracStr(n + 1, d), fracStr(n, d + 1), `${n}/${d}`].filter((v, idx, arr) => arr.indexOf(v) === idx).slice(0, 4) : null, "fraction");
});

[
  [2, 1, 5],
  [3, 1, 4],
  [1, 2, 3],
  [4, 1, 2],
  [5, 3, 5],
  [6, 1, 4],
].forEach(([w, n, d], i) => {
  const answer = improperStr(w * d + n, d);
  addCalc("mixed", "medium", { op: "to-improper", w, n, d }, `Rewrite the mixed number ${w} ${n}/${d} as an improper fraction.`, answer, `${w} × ${d} + ${n} = ${w * d + n}, so the improper fraction is ${answer}.`, i % 2 === 0 ? "numeric" : "mc", i % 2 === 0 ? null : [answer, `${w * d + n}/${d + 1}`, `${w + n}/${d}`, `${w * n}/${d}`], "fraction");
});

[
  { den: 4, max: 1, target: [1, 4], points: [["A", [1, 4]], ["B", [2, 4]], ["C", [3, 4]], ["D", [4, 4]]] },
  { den: 4, max: 1, target: [3, 4], points: [["A", [1, 4]], ["B", [1, 2]], ["C", [3, 4]], ["D", [1, 1]]] },
  { den: 4, max: 1, target: [2, 4], points: [["A", [1, 4]], ["B", [2, 4]], ["C", [3, 4]], ["D", [4, 4]]] },
  { den: 5, max: 1, target: [3, 5], points: [["A", [1, 5]], ["B", [2, 5]], ["C", [3, 5]], ["D", [4, 5]]] },
  { den: 5, max: 1, target: [1, 5], points: [["A", [1, 5]], ["B", [2, 5]], ["C", [3, 5]], ["D", [5, 5]]] },
  { den: 2, max: 1, target: [1, 2], points: [["A", [0, 2]], ["B", [1, 2]], ["C", [2, 2]], ["D", [1, 4]]] },
  { den: 10, max: 1, target: [5, 10], points: [["A", [1, 10]], ["B", [5, 10]], ["C", [7, 10]], ["D", [9, 10]]] },
  { den: 4, max: 2, target: [5, 4], points: [["A", [3, 4]], ["B", [4, 4]], ["C", [5, 4]], ["D", [7, 4]]] },
].forEach((row) => {
  const hit = row.points.find(([, fr]) => fr[0] * row.target[1] === row.target[0] * fr[1]);
  const label = fracStr(row.target[0], row.target[1]);
  addCalc("numline", "medium", { op: "numline", den: row.den, max: row.max, target: row.target, points: row.points }, `Which letter marks ${row.target[0]}/${row.target[1]} on the number line?`, hit[0], `${row.target[0]}/${row.target[1]} is the same as ${label}. That point is letter ${hit[0]}.`, "mc", row.points.map(([letter]) => letter), "text");
});

function fracQuestion(skill, difficulty, spec, prompt, answer, explain, numeric) {
  const wrongs = ["1/2", "3/4", "2/3", "5/6", "1/3", "3/5", "4/5", "1", "2", "1 1/2", "2 1/2", "3/8"].filter((w) => w !== answer);
  const choices = [answer, ...wrongs].slice(0, 4);
  addCalc(skill, difficulty, spec, prompt, answer, explain, numeric ? "numeric" : "mc", numeric ? null : choices, "fraction");
}

[
  [[1, 5], [2, 5]],
  [[2, 7], [3, 7]],
  [[3, 8], [1, 8]],
  [[1, 6], [1, 6]],
  [[3, 10], [1, 10]],
  [[2, 4], [1, 4]],
  [[4, 9], [2, 9]],
  [[1, 2], [1, 2]],
].forEach(([a, b], i) => {
  const answer = fracStr(a[0] + b[0], a[1]);
  fracQuestion("similar", i > 5 ? "medium" : "easy", { op: "add-frac", a, b }, `Add. Give the answer in simplest form. ${a[0]}/${a[1]} + ${b[0]}/${b[1]} = ?`, answer, `The denominators match, so add the numerators: ${a[0] + b[0]}/${a[1]} = ${answer}.`, i % 2 === 0);
});

[
  [[5, 6], [1, 6]],
  [[7, 8], [3, 8]],
  [[4, 5], [1, 5]],
  [[9, 10], [3, 10]],
  [[6, 7], [2, 7]],
  [[8, 9], [5, 9]],
].forEach(([a, b], i) => {
  const answer = fracStr(a[0] - b[0], a[1]);
  fracQuestion("similar", "easy", { op: "sub-frac", a, b }, `Subtract. Give the answer in simplest form. ${a[0]}/${a[1]} − ${b[0]}/${b[1]} = ?`, answer, `Subtract the numerators: ${a[0] - b[0]}/${a[1]} = ${answer}.`, i % 2 === 1);
});

[
  [[1, 1, 4], [2, 2, 4]],
  [[1, 3, 4], [2, 2, 4]],
  [[2, 1, 3], [1, 1, 3]],
  [[3, 1, 5], [2, 2, 5]],
  [[1, 1, 2], [2, 1, 2]],
  [[5, 2, 8], [1, 2, 8]],
].forEach(([a, b], i) => {
  const av = a[0] * a[2] + a[1];
  const bv = b[0] * b[2] + b[1];
  const answer = fracStr(av + bv, a[2]);
  fracQuestion("similar", "hard", { op: "add-mixed", a, b }, `Add. Give the answer in simplest form. ${a[0]} ${a[1]}/${a[2]} + ${b[0]} ${b[1]}/${b[2]} = ?`, answer, `Change to improper fractions, add, then simplify. The sum is ${answer}.`, i % 2 === 0);
});

[
  [[3, 3, 4], [1, 1, 4]],
  [[5, 1, 5], [2, 3, 5]],
  [[4, 1, 6], [1, 5, 6]],
  [[6, 2, 3], [2, 1, 3]],
].forEach(([a, b], i) => {
  const av = a[0] * a[2] + a[1];
  const bv = b[0] * b[2] + b[1];
  const answer = fracStr(av - bv, a[2]);
  fracQuestion("similar", "hard", { op: "sub-mixed", a, b }, `Subtract. Give the answer in simplest form. ${a[0]} ${a[1]}/${a[2]} − ${b[0]} ${b[1]}/${b[2]} = ?`, answer, `Change both to improper fractions, subtract, then simplify. The difference is ${answer}.`, i % 2 === 1);
});

[
  [5, 2, 5],
  [3, 1, 4],
  [6, 5, 8],
  [2, 3, 10],
].forEach(([w, n, d], i) => {
  const answer = fracStr(w * d - n, d);
  fracQuestion("similar", "medium", { op: "sub-whole", w, n, d }, `Subtract. Give the answer in simplest form. ${w} − ${n}/${d} = ?`, answer, `${w} = ${w - 1} ${d}/${d}. Then ${w - 1} ${d}/${d} − ${n}/${d} = ${answer}.`, i % 2 === 0);
});

[
  [2, 3, 8],
  [4, 2, 4],
  [5, 1, 2],
  [3, 4, 10],
].forEach(([w, n, d], i) => {
  const answer = fracStr(w * d + n, d);
  fracQuestion("similar", "medium", { op: "add-whole", w, n, d }, `Add. Give the answer in simplest form. ${w} + ${n}/${d} = ?`, answer, `Keep the whole number and simplify the fraction. ${w} + ${n}/${d} = ${answer}.`, i % 2 === 1);
});

[
  [[1, 2], [1, 3]],
  [[1, 2], [3, 4]],
  [[2, 5], [1, 2]],
  [[3, 5], [2, 4]],
  [[2, 4], [1, 2]],
  [[4, 10], [2, 5]],
  [[2, 3], [3, 5]],
  [[3, 4], [5, 6]],
  [[1, 4], [2, 8]],
  [[5, 8], [3, 5]],
  [[2, 3], [3, 4]],
  [[7, 10], [3, 4]],
].forEach(([a, b], i) => {
  const left = a[0] * b[1];
  const right = b[0] * a[1];
  const answer = left === right ? "=" : left > right ? ">" : "<";
  const word = answer === "=" ? "equal to" : answer === ">" ? "greater than" : "less than";
  addCalc("dissimilar", "medium", { op: "cmp-frac", a, b }, `Compare. Choose <, >, or =.  ${a[0]}/${a[1]}  ?  ${b[0]}/${b[1]}`, answer, `${a[0]}/${a[1]} is ${word} ${b[0]}/${b[1]}. Cross-multiply: ${a[0]} × ${b[1]} = ${left} and ${b[0]} × ${a[1]} = ${right}.`, "mc", ["<", ">", "="], "text");
});

[
  { dir: "asc", fracs: [[1, 4], [1, 2], [3, 4]] },
  { dir: "asc", fracs: [[1, 5], [1, 2], [4, 5]] },
  { dir: "desc", fracs: [[2, 3], [1, 2], [3, 4]] },
  { dir: "asc", fracs: [[3, 10], [1, 2], [4, 5]] },
  { dir: "desc", fracs: [[1, 3], [5, 6], [1, 2]] },
  { dir: "asc", fracs: [[2, 5], [3, 5], [1, 5]] },
].forEach((row) => {
  const sorted = [...row.fracs].sort((p, q) => p[0] * q[1] - q[0] * p[1]);
  if (row.dir === "desc") sorted.reverse();
  const answer = sorted.map((f) => `${f[0]}/${f[1]}`).join(", ");
  const shown = row.fracs.map((f) => `${f[0]}/${f[1]}`).join(", ");
  const alts = new Set([answer]);
  alts.add([...row.fracs].map((f) => `${f[0]}/${f[1]}`).join(", "));
  alts.add([...sorted].reverse().map((f) => `${f[0]}/${f[1]}`).join(", "));
  const scrambled = [row.fracs[1], row.fracs[0], row.fracs[2]].map((f) => `${f[0]}/${f[1]}`).join(", ");
  alts.add(scrambled);
  addCalc("dissimilar", "hard", { op: "order-frac", fracs: row.fracs, dir: row.dir }, `Order these fractions from ${row.dir === "asc" ? "smallest to largest" : "largest to smallest"}: ${shown}`, answer, `The order is ${answer}. Compare by cross-multiplying or by making the same denominator.`, "mc", [...alts].slice(0, 4), "text");
});

[
  { target: [1, 2], choices: [[2, 4], [1, 3], [2, 5], [3, 4]] },
  { target: [1, 3], choices: [[2, 6], [2, 3], [3, 5], [1, 4]] },
  { target: [2, 5], choices: [[4, 10], [2, 10], [3, 5], [5, 2]] },
  { target: [3, 4], choices: [[6, 8], [3, 8], [4, 3], [2, 4]] },
  { target: [1, 4], choices: [[2, 8], [1, 2], [2, 4], [3, 4]] },
  { target: [2, 3], choices: [[4, 6], [2, 6], [3, 6], [4, 5]] },
  { target: [3, 5], choices: [[6, 10], [3, 10], [5, 3], [2, 5]] },
  { target: [4, 5], choices: [[8, 10], [4, 10], [2, 5], [5, 4]] },
].forEach((row) => {
  const good = row.choices.find((c) => c[0] * row.target[1] === row.target[0] * c[1]);
  addCalc("equivalent", "medium", { op: "equiv", target: row.target, choices: row.choices }, `Which fraction is equivalent to ${row.target[0]}/${row.target[1]}?`, `${good[0]}/${good[1]}`, `${good[0]}/${good[1]} = ${row.target[0]}/${row.target[1]} because you can multiply or divide the numerator and denominator by the same number.`, "mc", row.choices.map((c) => `${c[0]}/${c[1]}`), "fraction");
});

[
  [8, 12],
  [6, 8],
  [4, 10],
  [9, 12],
  [5, 10],
  [6, 9],
  [8, 10],
  [7, 7],
  [4, 6],
  [15, 20],
  [12, 18],
  [10, 15],
  [14, 21],
  [16, 20],
  [9, 15],
].forEach(([n, d], i) => {
  const answer = fracStr(n, d);
  fracQuestion("equivalent", n >= 12 ? "medium" : "easy", { op: "simplify", n, d }, `Write ${n}/${d} in simplest form.`, answer, `Divide the numerator and the denominator by ${gcd(n, d)}. ${n}/${d} = ${answer}.`, i % 2 === 0);
});

function factorList(n) {
  const out = [];
  for (let i = 1; i <= n; i++) if (n % i === 0) out.push(i);
  return out;
}

[12, 18, 20, 24, 36, 15, 7, 100, 16, 30].forEach((n, i) => {
  const list = factorList(n);
  if (i % 2 === 0) {
    addCalc("factors", "medium", { op: "factor-count", n }, `How many factors does ${n} have?`, list.length, `The factors of ${n} are ${list.join(", ")}. That is ${list.length} factors.`, "numeric", null, "integer");
  } else {
    const correct = list.join(", ");
    const wrong1 = list.filter((_, idx) => idx !== 1).join(", ");
    const wrong2 = [...list, n + 1].join(", ");
    const wrong3 = list.slice(0, Math.max(2, list.length - 2)).join(", ");
    const choices = [...new Set([correct, wrong1, wrong2, wrong3])].slice(0, 4);
    addCalc("factors", "hard", { op: "factor-list", n }, `Which list shows ALL the factors of ${n}?`, correct, `The factors of ${n} are ${correct}.`, "mc", choices, "text");
  }
});

[
  [24, [2, 3, 8, 10]],
  [36, [1, 6, 8, 9]],
  [20, [2, 4, 5, 6]],
  [15, [1, 3, 5, 6]],
  [100, [4, 10, 25, 30]],
].forEach(([n, choices]) => {
  const bad = choices.find((c) => n % c !== 0);
  addCalc("factors", "medium", { op: "not-factor", n, choices }, `Which number is NOT a factor of ${n}?`, String(bad), `${bad} does not divide ${n} evenly. The others do.`, "mc", choices.map(String), "integer");
});

[
  [48, [16, 18, 20, 14]],
  [36, [9, 8, 14, 16]],
  [100, [25, 30, 40, 35]],
].forEach(([n, choices]) => {
  const good = choices.find((c) => n % c === 0);
  addCalc("factors", "easy", { op: "which-factor", n, choices }, `Which number is a factor of ${n}?`, String(good), `${good} divides ${n} with no remainder, so it is a factor.`, "mc", choices.map(String), "integer");
});

[
  [7, 4],
  [8, 6],
  [6, 9],
  [12, 5],
  [9, 7],
  [15, 3],
  [7, 8],
  [10, 10],
].forEach(([n, k], i) => {
  const answer = n * k;
  addCalc("multiples", "easy", { op: "nth-multiple", n, k }, `What is the ${ordinal(k)} multiple of ${n}?`, answer, `The ${ordinal(k)} multiple of ${n} is ${n} × ${k} = ${answer}.`, i % 2 === 0 ? "numeric" : "mc", i % 2 === 0 ? null : intChoices(answer), "integer");
});

[
  [6, [24, 20, 15, 16]],
  [7, [35, 24, 16, 18]],
  [9, [45, 20, 16, 25]],
  [4, [28, 18, 22, 26]],
].forEach(([n, choices]) => {
  const good = choices.find((c) => c % n === 0);
  addCalc("multiples", "easy", { op: "which-multiple", n, choices }, `Which number is a multiple of ${n}?`, String(good), `${good} ÷ ${n} is a whole number, so ${good} is a multiple of ${n}.`, "mc", choices.map(String), "integer");
});

[
  [6, 36, true],
  [6, 40, false],
  [8, 72, true],
  [8, 50, false],
].forEach(([n, m, yes]) => {
  addCalc("multiples", "easy", { op: "yes-multiple", n, m }, `Is ${m} a multiple of ${n}?`, yes ? "Yes" : "No", yes ? `${m} ÷ ${n} = ${m / n}, a whole number, so yes.` : `${m} ÷ ${n} is not a whole number, so no.`, "mc", ["Yes", "No"], "text");
});

[3, 5, 6, 8].forEach((n) => {
  const list = [1, 2, 3, 4].map((k) => n * k);
  const answer = list.join(", ");
  const wrong = [list.map((v) => v + 1).join(", "), list.slice(1).concat(n * 5).join(", "), [n, n * 2, n * 4, n * 5].join(", ")];
  addCalc("multiples", "medium", { op: "multiple-list", n, k: 4 }, `Which list shows the first 4 multiples of ${n}?`, answer, `Multiply ${n} by 1, 2, 3, and 4: ${answer}.`, "mc", [answer, ...wrong], "text");
});

function needed(skill, difficulty, want) {
  return Math.max(0, want - questions.filter((q) => q.skill === skill && q.difficulty === difficulty).length);
}

function fillSkill(skill, difficulty, want, rows, make) {
  for (const row of rows) {
    if (needed(skill, difficulty, want) <= 0) return;
    make(row);
  }
  if (needed(skill, difficulty, want) > 0) throw new Error(`${skill} ${difficulty} still short`);
}

// Fill missing easy / medium / hard items so every skill can serve
// Level 8–10 without silently falling back to the whole bank.

fillSkill("angles", "medium", 6, [25, 70, 85, 95, 110, 160], (deg) => {
  const kind = angleKind(deg);
  addCalc("angles", "medium", { op: "angle-type-fill", deg }, `A candy slice is bent ${deg}°. What kind of angle is that?`, kind, `A ${deg}° angle is ${kind} because it is ${ANGLE_WHY[kind]}`, "mc", ["acute", "right", "obtuse"], "text");
});
fillSkill("angles", "hard", 4, [[40, 50], [25, 65], [70, 20], [15, 75]], ([a, b]) => {
  const missing = 180 - a - b;
  addCalc("angles", "hard", { op: "triangle-missing", a, b }, `A triangle has angles of ${a}° and ${b}°. How many degrees is the third angle?`, String(missing), `The angles of a triangle add up to 180°. ${a} + ${b} = ${a + b}, and 180 − ${a + b} = ${missing}.`, "numeric", null, "integer");
});

fillSkill("triangles", "medium", 6, [[9, 9, 4], [10, 6, 10], [8, 15, 17], [12, 12, 20], [7, 24, 25], [11, 11, 11]], (sides) => {
  const kind = triBySides(sides);
  addCalc("triangles", "medium", { op: "tri-sides-fill", sides }, `A triangle has sides ${sides[0]} cm, ${sides[1]} cm, and ${sides[2]} cm. What kind is it by its sides?`, kind, `Compare the three sides. This triangle is ${kind}.`, "mc", ["equilateral", "isosceles", "scalene"], "text");
});
fillSkill("triangles", "hard", 4, [[40, 60, 80], [90, 30, 60], [20, 30, 130], [70, 70, 40]], (angles) => {
  const kind = triByAngles(angles);
  addCalc("triangles", "hard", { op: "tri-angles-fill", angles }, `A triangle has angles ${angles[0]}°, ${angles[1]}°, and ${angles[2]}°. What kind is it by its angles?`, kind, `Look at the largest angle. This triangle is ${kind}.`, "mc", ["acute", "right", "obtuse"], "text");
});

fillSkill("quads", "medium", 6, [
  ["square-angles", "How many right angles does a square have?", "4", ["1", "2", "3", "4"], "A square has four square corners, so it has 4 right angles."],
  ["rect-sides", "A rectangle is 9 cm by 4 cm. Are all four sides equal?", "No", ["Yes", "No"], "Only a square has all four sides equal. This rectangle has two different side lengths."],
  ["rhombus-parallel", "How many pairs of parallel sides does a rhombus have?", "2", ["0", "1", "2", "4"], "A rhombus is a special parallelogram, so both pairs of sides are parallel."],
  ["square-vs-rect", "Every square is also a rectangle. Is that true?", "Yes", ["Yes", "No"], "A square has four right angles and opposite sides equal, so it is a special rectangle."],
  ["trap-right", "Does a trapezoid have to have right angles?", "No", ["Yes", "No"], "A trapezoid only needs exactly one pair of parallel sides. Its corners can be any size."],
  ["para-sides", "In a parallelogram, which sides are equal?", "opposite sides", ["all four sides", "opposite sides", "no sides", "only the short sides"], "Opposite sides of a parallelogram are equal and parallel."],
], ([key, prompt, answer, choices, explain]) => {
  addCalc("quads", "medium", { op: "quad-fact-fill", key }, prompt, answer, explain, "mc", choices, "text");
});
fillSkill("quads", "hard", 4, [
  ["name-square", "A tile has 4 equal sides and 4 right angles. What shape is it?", "square", ["rhombus", "rectangle", "square", "trapezoid"], "Equal sides plus four right angles make a square."],
  ["name-rhombus", "A tile has 4 equal sides and no right angles. What shape is it?", "rhombus", ["square", "rectangle", "rhombus", "trapezoid"], "Four equal sides without right angles describe a rhombus."],
  ["name-trap", "A flower bed has exactly one pair of parallel sides. What shape is it?", "trapezoid", ["parallelogram", "rectangle", "rhombus", "trapezoid"], "Exactly one pair of parallel sides makes a trapezoid."],
  ["not-quad", "Which shape is NOT a quadrilateral?", "triangle", ["square", "trapezoid", "rhombus", "triangle"], "A triangle has 3 sides. Quadrilaterals have 4 sides."],
], ([key, prompt, answer, choices, explain]) => {
  addCalc("quads", "hard", { op: "quad-hard-fill", key }, prompt, answer, explain, "mc", choices, "text");
});

fillSkill("perimeter", "easy", 8, [[5, 5, 5, 5], [6, 6, 6, 6], [10, 10, 10, 10], [4, 4, 4, 4], [11, 11, 11, 11]], (sides) => {
  peri("perimeter", "easy", sides, `A square sticker is ${sides[0]} cm on each side. What is its perimeter in centimeters?`, `A square has 4 equal sides. 4 × ${sides[0]} = ${4 * sides[0]} cm.`);
});

fillSkill("words", "easy", 8, [2400, 3050, 8120, 16000, 24500, 58000, 90000, 12000], (n) => {
  const words = numberToWords(n);
  const uniq = [String(n)];
  for (const d of [10, -10, 1000, -1000, 100, 20000, -20]) {
    const v = n + d;
    if (v > 0 && !uniq.includes(String(v))) uniq.push(String(v));
    if (uniq.length === 4) break;
  }
  addCalc("words", "easy", { op: "words-fill", n, mode: "to-num" }, `Which number is written "${words}"?`, String(n), `"${words}" is ${fmt(n)}.`, "mc", uniq, "integer");
});
fillSkill("words", "medium", 6, [120000, 205000, 340000, 418000], (n) => {
  const words = numberToWords(n);
  const uniq = [String(n)];
  for (const d of [1000, -1000, 10000, -10000, 100, 20]) {
    const v = n + d;
    if (v > 0 && !uniq.includes(String(v))) uniq.push(String(v));
    if (uniq.length === 4) break;
  }
  addCalc("words", "medium", { op: "words-fill", n, mode: "to-num" }, `Which number is written "${words}"?`, String(n), `"${words}" is ${fmt(n)}.`, "mc", uniq, "integer");
});
fillSkill("words", "hard", 4, [640000, 875000, 902000, 999000], (n) => {
  const words = numberToWords(n);
  const uniq = [String(n)];
  for (const d of [1000, -1000, 10000, -10000, 100000]) {
    const v = n + d;
    if (v > 0 && v <= 1000000 && !uniq.includes(String(v))) uniq.push(String(v));
    if (uniq.length === 4) break;
  }
  addCalc("words", "hard", { op: "words-fill", n, mode: "to-num" }, `Which number is written "${words}"?`, String(n), `"${words}" is ${fmt(n)}.`, "mc", uniq, "integer");
});

fillSkill("place", "easy", 8, [
  [4826, 100, "digit"], [7350, 10, "digit"], [9182, 1, "value"], [24680, 1000, "digit"],
  [35791, 10, "value"], [64012, 10000, "digit"], [81234, 100, "value"], [90567, 1, "digit"],
], ([n, place, ask]) => {
  const digit = Math.floor(n / place) % 10;
  const value = digit * place;
  const prompt = ask === "digit"
    ? `In ${fmt(n)}, what digit is in the ${PLACE_NAME[place]} place?`
    : `In ${fmt(n)}, what is the value of the digit in the ${PLACE_NAME[place]} place?`;
  const answer = ask === "digit" ? String(digit) : String(value);
  const explain = ask === "digit"
    ? `Look at the ${PLACE_NAME[place]} place in ${fmt(n)}. The digit is ${digit}.`
    : `The digit ${digit} is in the ${PLACE_NAME[place]} place, so its value is ${fmt(value)}.`;
  addCalc("place", "easy", { op: "place-fill", n, place, ask }, prompt, answer, explain, ask === "digit" ? "mc" : "numeric", ask === "digit" ? digitChoices(digit) : null, "integer");
});
fillSkill("place", "hard", 4, [
  [123456, 100000, "digit"], [234567, 10000, "value"], [345678, 100, "digit"], [456789, 1000, "value"],
], ([n, place, ask]) => {
  const digit = Math.floor(n / place) % 10;
  const value = digit * place;
  const prompt = ask === "digit"
    ? `In ${fmt(n)}, what digit is in the ${PLACE_NAME[place]} place?`
    : `In ${fmt(n)}, what is the value of the digit in the ${PLACE_NAME[place]} place?`;
  const answer = ask === "digit" ? String(digit) : String(value);
  const explain = ask === "digit"
    ? `Look at the ${PLACE_NAME[place]} place in ${fmt(n)}. The digit is ${digit}.`
    : `The digit ${digit} is in the ${PLACE_NAME[place]} place, so its value is ${fmt(value)}.`;
  addCalc("place", "hard", { op: "place-fill", n, place, ask }, prompt, answer, explain, ask === "digit" ? "mc" : "numeric", ask === "digit" ? digitChoices(digit) : null, "integer");
});

fillSkill("compare", "easy", 8, [[1200, 980], [4500, 4500], [8123, 8213], [9999, 10000], [15000, 14999]], ([a, b]) => {
  const answer = a === b ? "=" : a > b ? ">" : "<";
  const word = a === b ? "equal to" : a > b ? "greater than" : "less than";
  addCalc("compare", "easy", { op: "compare-fill", a, b }, `Compare. Choose <, >, or =.  ${fmt(a)}  ?  ${fmt(b)}`, answer, `${fmt(a)} is ${word} ${fmt(b)}.`, "mc", ["<", ">", "="], "text");
});
fillSkill("compare", "hard", 4, [[250000, 249000], [800000, 800000], [625000, 652000], [999000, 1000000]], ([a, b]) => {
  const answer = a === b ? "=" : a > b ? ">" : "<";
  const word = a === b ? "equal to" : a > b ? "greater than" : "less than";
  addCalc("compare", "hard", { op: "compare-fill", a, b }, `Compare. Choose <, >, or =.  ${fmt(a)}  ?  ${fmt(b)}`, answer, `${fmt(a)} is ${word} ${fmt(b)}.`, "mc", ["<", ">", "="], "text");
});

fillSkill("round", "easy", 8, [149000, 250000, 349999, 450000, 550000, 650000, 749000, 25000], (n) => {
  const got = roundTo(n, 100000);
  addCalc("round", "easy", { op: "round-fill", n, place: 100000 }, `Round ${fmt(n)} to the nearest hundred thousand.`, String(got), `Look at the ten-thousands digit of ${fmt(n)}. Rounded to the nearest hundred thousand, it becomes ${fmt(got)}.`, "numeric", null, "integer");
});
fillSkill("round", "hard", 4, [48000, 52000, 849000, 950000], (n) => {
  const got = roundTo(n, 100000);
  addCalc("round", "hard", { op: "round-fill", n, place: 100000 }, `Round ${fmt(n)} to the nearest hundred thousand.`, String(got), `Look at the ten-thousands digit of ${fmt(n)}. Rounded to the nearest hundred thousand, it becomes ${fmt(got)}.`, "numeric", null, "integer");
});

fillSkill("estimate", "easy", 8, [
  ["sum", 3400, 2100], ["sum", 12500, 4300], ["diff", 9800, 3200], ["diff", 15000, 6000],
  ["prod", 42, 19], ["prod", 58, 21], ["quot", 840, 19], ["quot", 960, 21],
], ([kind, a, b]) => addEstimate(kind, a, b, "easy"));
fillSkill("estimate", "hard", 4, [["sum", 812345, 190000]], ([kind, a, b]) => addEstimate(kind, a, b, "hard"));

fillSkill("addition", "easy", 8, [[125, 230], [408, 192], [1350, 2460], [5075, 1825]], ([a, b], i = 0) => {
  const sum = a + b;
  addCalc("addition", "easy", { op: "add-fill", a, b }, `${fmt(a)} + ${fmt(b)} = ?`, String(sum), `Line up the places and add. ${fmt(a)} + ${fmt(b)} = ${fmt(sum)}.`, "numeric", null, "integer");
});
fillSkill("addition", "medium", 6, [[24680, 13520]], ([a, b]) => {
  const sum = a + b;
  addCalc("addition", "medium", { op: "add-fill", a, b }, `${fmt(a)} + ${fmt(b)} = ?`, String(sum), `Line up the places and add. ${fmt(a)} + ${fmt(b)} = ${fmt(sum)}.`, "mc", intChoices(sum), "integer");
});
fillSkill("addition", "hard", 4, [[150000, 275000]], ([a, b]) => {
  const sum = a + b;
  addCalc("addition", "hard", { op: "add-fill", a, b }, `${fmt(a)} + ${fmt(b)} = ?`, String(sum), `Line up the places and add. ${fmt(a)} + ${fmt(b)} = ${fmt(sum)}.`, "numeric", null, "integer");
});

fillSkill("subtraction", "easy", 8, [[90, 27], [150, 68], [800, 245], [1200, 475], [5030, 1864]], ([a, b]) => {
  const diff = a - b;
  addCalc("subtraction", "easy", { op: "sub-fill", a, b }, `${fmt(a)} − ${fmt(b)} = ?`, String(diff), `${fmt(a)} − ${fmt(b)} = ${fmt(diff)}. Regroup when a digit is too small.`, "numeric", null, "integer");
});
fillSkill("subtraction", "medium", 6, [[20040, 8765]], ([a, b]) => {
  const diff = a - b;
  addCalc("subtraction", "medium", { op: "sub-fill", a, b }, `${fmt(a)} − ${fmt(b)} = ?`, String(diff), `${fmt(a)} − ${fmt(b)} = ${fmt(diff)}. Regroup when a digit is too small.`, "mc", intChoices(diff), "integer");
});
fillSkill("subtraction", "hard", 4, [[100000, 45678], [250000, 189999]], ([a, b]) => {
  const diff = a - b;
  addCalc("subtraction", "hard", { op: "sub-fill", a, b }, `${fmt(a)} − ${fmt(b)} = ?`, String(diff), `${fmt(a)} − ${fmt(b)} = ${fmt(diff)}. Regroup when a digit is too small.`, "numeric", null, "integer");
});

fillSkill("multiplication", "easy", 8, [[12, 8], [15, 6], [23, 4], [30, 7], [45, 8]], ([a, b]) => {
  const prod = a * b;
  addCalc("multiplication", "easy", { op: "mul-fill", a, b }, `${fmt(a)} × ${fmt(b)} = ?`, String(prod), `${fmt(a)} × ${fmt(b)} = ${fmt(prod)}. Think of ${b} equal groups of ${fmt(a)}.`, "numeric", null, "integer");
});
fillSkill("multiplication", "hard", 4, [[125, 8]], ([a, b]) => {
  const prod = a * b;
  addCalc("multiplication", "hard", { op: "mul-fill", a, b }, `${fmt(a)} × ${fmt(b)} = ?`, String(prod), `${fmt(a)} × ${fmt(b)} = ${fmt(prod)}. Think of ${b} equal groups of ${fmt(a)}.`, "numeric", null, "integer");
});

fillSkill("division", "easy", 8, [[48, 6], [81, 9], [96, 8], [144, 12], [225, 15]], ([a, b]) => {
  const q = a / b;
  addCalc("division", "easy", { op: "div-fill", a, b }, `${fmt(a)} ÷ ${fmt(b)} = ?`, String(q), `${fmt(b)} × ${q} = ${fmt(a)}, so ${fmt(a)} ÷ ${fmt(b)} = ${q}.`, "numeric", null, "integer");
});
fillSkill("division", "hard", 4, [[864, 24]], ([a, b]) => {
  const q = a / b;
  addCalc("division", "hard", { op: "div-fill", a, b }, `${fmt(a)} ÷ ${fmt(b)} = ?`, String(q), `${fmt(b)} × ${q} = ${fmt(a)}, so ${fmt(a)} ÷ ${fmt(b)} = ${q}.`, "numeric", null, "integer");
});

fillSkill("word-problems", "easy", 8, [
  [[12, 8], "Liza packed 12 bags of candy with 8 sweets in each bag. How many sweets did she pack?", 96, "Multiply: 12 × 8 = 96 sweets."],
  [[30, 6], "A stall had 30 cupcakes and sold 6. How many cupcakes are left?", 24, "Subtract: 30 − 6 = 24 cupcakes."],
  [[15, 15], "Marco saved 15 pesos on Monday and 15 pesos on Tuesday. How many pesos did he save in all?", 30, "Add: 15 + 15 = 30 pesos."],
  [[48, 4], "Four friends share 48 stickers equally. How many stickers does each friend get?", 12, "Divide: 48 ÷ 4 = 12 stickers."],
  [[9, 7], "A box holds 9 rows of 7 chocolates. How many chocolates are in the box?", 63, "Multiply: 9 × 7 = 63 chocolates."],
  [[100, 35], "Nia had 100 gems and spent 35 gems in the shop. How many gems does she have now?", 65, "Subtract: 100 − 35 = 65 gems."],
  [[20, 3], "A tray has 20 cookies. Ana bakes 3 more trays of the same size. How many cookies is that in all?", 80, "She now has 4 trays. 20 × 4 = 80 cookies."],
], ([nums, prompt, answer, explain]) => {
  addCalc("word-problems", "easy", { op: "story-fill", nums }, prompt, String(answer), explain, "numeric", null, "integer");
});
fillSkill("word-problems", "hard", 4, [
  [[24, 8, 15], "A shop sold 24 candy bags with 8 sweets each, then 15 more loose sweets. How many sweets were sold?", 207, "First 24 × 8 = 192. Then 192 + 15 = 207 sweets."],
], ([nums, prompt, answer, explain]) => {
  addCalc("word-problems", "hard", { op: "story-fill", nums }, prompt, String(answer), explain, "numeric", null, "integer");
});
fillSkill("word-problems", "medium", 6, [
  [[36, 9], "A baker made 36 cookies and put 9 on each plate. How many plates did the baker fill?", 4, "Divide: 36 ÷ 9 = 4 plates."],
], ([nums, prompt, answer, explain]) => {
  addCalc("word-problems", "medium", { op: "story-fill", nums }, prompt, String(answer), explain, "numeric", null, "integer");
});

fillSkill("mdas", "easy", 8, [
  [[3, "+", [4, "*", 5]], "3 + 4 × 5"],
  [[[12, "/", 3], "+", 6], "12 ÷ 3 + 6"],
  [[20, "−", [2, "*", 7]], "20 − 2 × 7"],
  [[[8, "*", 3], "−", 4], "8 × 3 − 4"],
], ([tokens, shown]) => {
  const value = evalExpr(tokens);
  addCalc("mdas", "easy", { op: "expr-fill", tokens }, `Use MDAS. ${shown} = ?`, String(value), `Do × and ÷ from left to right before + and −. ${shown} = ${fmt(value)}.`, "numeric", null, "integer");
});
fillSkill("mdas", "hard", 4, [
  [[6, "+", [18, "/", 3], "−", 2], "6 + 18 ÷ 3 − 2"],
  [[[5, "*", 6], "+", [12, "/", 4]], "5 × 6 + 12 ÷ 4"],
], ([tokens, shown]) => {
  const value = evalExpr(tokens);
  addCalc("mdas", "hard", { op: "expr-fill", tokens }, `Use MDAS. ${shown} = ?`, String(value), `Do × and ÷ from left to right before + and −. ${shown} = ${fmt(value)}.`, "numeric", null, "integer");
});

fillSkill("sentences", "easy", 8, [
  [[8, "+", 5], [8, "*", 5], "A jar had 8 candies, then 5 more were added. Which number sentence matches the story?", "Add the starting 8 candies and the 5 new ones."],
  [[20, "−", 6], [20, "/", 6], "There were 20 balloons and 6 popped. Which number sentence matches the story?", "Subtract the 6 popped balloons from 20."],
  [[4, "*", 7], [4, "+", 7], "There are 4 trays with 7 cookies on each tray. Which number sentence matches the story?", "Multiply 4 equal groups of 7."],
  [[18, "/", 3], [18, "−", 3], "18 stickers are shared equally among 3 children. Which number sentence matches the story?", "Divide 18 into 3 equal shares."],
  [[9, "+", 9], [9, "*", 9], "Lia scored 9 points, then scored 9 more. Which number sentence matches the story?", "Add the two scores of 9."],
  [[15, "−", 8], [15, "/", 8], "A box held 15 pencils and 8 were used. Which number sentence matches the story?", "Subtract the 8 used pencils from 15."],
  [[6, "*", 5], [6, "+", 5], "A pack has 6 rows of 5 erasers. Which number sentence matches the story?", "Multiply 6 rows of 5."],
  [[24, "/", 8], [24, "−", 8], "24 muffins are placed equally into 8 bags. Which number sentence matches the story?", "Divide 24 muffins into 8 bags."],
], ([tokens, alt, prompt, explain]) => {
  const answer = formatExpr(tokens);
  const choices = [...new Set([answer, formatExpr(alt), formatExpr([tokens[0], "+", tokens[2] || 1]), formatExpr([2, "*", 2])])].slice(0, 4);
  addCalc("sentences", "easy", { op: "sentence-fill", tokens, alts: [alt] }, prompt, answer, explain, "mc", choices, "text");
});
fillSkill("sentences", "hard", 4, [
  [[[12, "*", 3], "+", 4], [12, "*", [3, "+", 4]], "A shop sold 12 packs of 3 candies, then 4 extra candies. Which number sentence matches the story?", "Multiply first to find the packs, then add the 4 extras."],
  [[[40, "−", 10], "/", 5], [40, "−", [10, "/", 5]], "After giving away 10 of 40 stamps, the rest were split among 5 albums. Which number sentence matches the story?", "Subtract 10 first, then divide the remaining stamps by 5."],
  [[[5, "*", 6], "−", 8], [5, "*", [6, "−", 8]], "Five baskets held 6 apples each, then 8 apples were eaten. Which number sentence matches the story?", "Multiply to find all the apples, then subtract the 8 that were eaten."],
  [[[9, "+", 3], "*", 2], [9, "+", [3, "*", 2]], "A pair of gift boxes each holds 9 + 3 toys. Which number sentence matches the story?", "Add 9 and 3 first, then multiply by 2 boxes."],
], ([tokens, alt, prompt, explain]) => {
  const answer = formatExpr(tokens);
  const choices = [...new Set([answer, formatExpr(alt), formatExpr([9, "+", 3]), formatExpr([3, "*", 2])])].slice(0, 4);
  addCalc("sentences", "hard", { op: "sentence-fill", tokens, alts: [alt] }, prompt, answer, explain, "mc", choices, "text");
});

fillSkill("convert", "easy", 8, [
  [3, "m-cm", 100, "3 meters is how many centimeters?", 300, "1 meter = 100 centimeters, so 3 × 100 = 300 cm."],
  [5, "m-cm", 100, "5 meters is how many centimeters?", 500, "5 × 100 = 500 centimeters."],
], ([value, dir, factor, prompt, answer, explain]) => {
  addCalc("convert", "easy", { op: "convert-fill", value, dir, factor }, prompt, String(answer), explain, "numeric", null, "integer");
});
fillSkill("convert", "hard", 4, [
  [12, "km-m", 1000, "12 kilometers is how many meters?", 12000, "1 kilometer = 1,000 meters, so 12 × 1,000 = 12,000 m."],
  [25000, "m-km", 1000, "25,000 meters is how many kilometers?", 25, "25,000 ÷ 1,000 = 25 kilometers."],
  [8, "kg-g", 1000, "8 kilograms is how many grams?", 8000, "8 × 1,000 = 8,000 grams."],
  [6, "L-mL", 1000, "6 liters is how many milliliters?", 6000, "1 liter = 1,000 milliliters, so 6 × 1,000 = 6,000 mL."],
], ([value, dir, factor, prompt, answer, explain]) => {
  addCalc("convert", "hard", { op: "convert-fill", value, dir, factor }, prompt, String(answer), explain, "numeric", null, "integer");
});

fillSkill("time", "easy", 8, [
  [2, "h-min", 60, "2 hours is how many minutes?", 120, "1 hour = 60 minutes, so 2 × 60 = 120 minutes."],
  [3, "h-min", 60, "3 hours is how many minutes?", 180, "3 × 60 = 180 minutes."],
], ([value, dir, factor, prompt, answer, explain]) => {
  addCalc("time", "easy", { op: "convert-fill-time", value, dir, factor }, prompt, String(answer), explain, "mc", intChoices(answer), "integer");
});

fillSkill("frac-types", "medium", 6, [
  [3, 5, false, 0], [4, 4, false, 0], [9, 8, false, 0], [2, 2, false, 0], [1, 8, false, 0], [11, 5, false, 0],
], ([num, d, mixed, w]) => {
  const n = mixed ? w * d + num : num;
  const shown = `${num}/${d}`;
  const answer = kindOf(num, d, mixed);
  const explain = num < d
    ? `${shown} is proper because the numerator is less than the denominator.`
    : `${shown} is improper because the numerator is equal to or greater than the denominator.`;
  addCalc("frac-types", "medium", { op: "frac-kind-fill", n, d, mixed, whole: w, num }, `What kind of number is ${shown}?`, answer, explain, "mc", ["proper", "improper", "mixed"], "text");
});
fillSkill("frac-types", "hard", 4, [
  [3, 4, true, 2], [1, 2, true, 5], [5, 6, true, 1], [3, 5, true, 4],
], ([num, d, mixed, w]) => {
  const n = w * d + num;
  const shown = `${w} ${num}/${d}`;
  addCalc("frac-types", "hard", { op: "frac-kind-fill", n, d, mixed, whole: w, num }, `What kind of number is ${shown}?`, "mixed", `${shown} has a whole number and a proper fraction, so it is a mixed number.`, "mc", ["proper", "improper", "mixed"], "text");
});

fillSkill("mixed", "easy", 8, [
  ["to-mixed", 5, 2], ["to-mixed", 9, 4], ["to-mixed", 11, 3], ["to-mixed", 15, 5],
  ["to-improper", 2, 3, 4], ["to-improper", 1, 1, 5], ["to-improper", 3, 2, 5], ["to-improper", 4, 1, 3],
], (row) => {
  if (row[0] === "to-mixed") {
    const n = row[1], d = row[2];
    const answer = fracStr(n, d);
    addCalc("mixed", "easy", { op: "to-mixed-fill", n, d }, `Rewrite the improper fraction ${n}/${d} as a mixed number or a whole number.`, answer, `${n} ÷ ${d} gives ${answer}.`, "numeric", null, "fraction");
  } else {
    const w = row[1], n = row[2], d = row[3];
    const answer = improperStr(w * d + n, d);
    addCalc("mixed", "easy", { op: "to-improper-fill", w, n, d }, `Rewrite the mixed number ${w} ${n}/${d} as an improper fraction.`, answer, `${w} × ${d} + ${n} = ${w * d + n}, so the improper fraction is ${answer}.`, "numeric", null, "fraction");
  }
});
fillSkill("mixed", "hard", 4, [
  ["to-mixed", 17, 5], ["to-mixed", 22, 6], ["to-improper", 6, 3, 4], ["to-improper", 7, 2, 5],
], (row) => {
  if (row[0] === "to-mixed") {
    const n = row[1], d = row[2];
    const answer = fracStr(n, d);
    addCalc("mixed", "hard", { op: "to-mixed-fill", n, d }, `Rewrite the improper fraction ${n}/${d} as a mixed number or a whole number.`, answer, `${n} ÷ ${d} gives ${answer}.`, "numeric", null, "fraction");
  } else {
    const w = row[1], n = row[2], d = row[3];
    const answer = improperStr(w * d + n, d);
    addCalc("mixed", "hard", { op: "to-improper-fill", w, n, d }, `Rewrite the mixed number ${w} ${n}/${d} as an improper fraction.`, answer, `${w} × ${d} + ${n} = ${w * d + n}, so the improper fraction is ${answer}.`, "numeric", null, "fraction");
  }
});

fillSkill("numline", "easy", 8, [
  { den: 3, max: 1, target: [1, 3], points: [["A", [1, 3]], ["B", [2, 3]], ["C", [3, 3]]] },
  { den: 3, max: 1, target: [2, 3], points: [["A", [1, 3]], ["B", [2, 3]], ["C", [3, 3]]] },
  { den: 6, max: 1, target: [1, 6], points: [["A", [1, 6]], ["B", [3, 6]], ["C", [5, 6]]] },
  { den: 6, max: 1, target: [3, 6], points: [["A", [1, 6]], ["B", [3, 6]], ["C", [5, 6]]] },
  { den: 8, max: 1, target: [2, 8], points: [["A", [2, 8]], ["B", [4, 8]], ["C", [6, 8]]] },
  { den: 8, max: 1, target: [6, 8], points: [["A", [2, 8]], ["B", [4, 8]], ["C", [6, 8]]] },
  { den: 2, max: 1, target: [2, 2], points: [["A", [0, 2]], ["B", [1, 2]], ["C", [2, 2]]] },
  { den: 5, max: 1, target: [4, 5], points: [["A", [1, 5]], ["B", [2, 5]], ["C", [4, 5]]] },
], (data) => {
  const hit = data.points.find(([, fr]) => fr[0] * data.target[1] === data.target[0] * fr[1]);
  const label = fracStr(data.target[0], data.target[1]);
  addCalc("numline", "easy", { op: "numline-fill", ...data }, `Which letter marks ${data.target[0]}/${data.target[1]} on the number line?`, hit[0], `${data.target[0]}/${data.target[1]} is the same as ${label}. That point is letter ${hit[0]}.`, "mc", data.points.map(([letter]) => letter), "text");
});
fillSkill("numline", "hard", 4, [
  { den: 8, max: 2, target: [9, 8], points: [["A", [7, 8]], ["B", [8, 8]], ["C", [9, 8]], ["D", [12, 8]]] },
  { den: 6, max: 2, target: [7, 6], points: [["A", [5, 6]], ["B", [6, 6]], ["C", [7, 6]], ["D", [11, 6]]] },
  { den: 5, max: 2, target: [6, 5], points: [["A", [4, 5]], ["B", [5, 5]], ["C", [6, 5]], ["D", [8, 5]]] },
  { den: 4, max: 2, target: [7, 4], points: [["A", [5, 4]], ["B", [6, 4]], ["C", [7, 4]], ["D", [8, 4]]] },
], (data) => {
  const hit = data.points.find(([, fr]) => fr[0] * data.target[1] === data.target[0] * fr[1]);
  const label = fracStr(data.target[0], data.target[1]);
  addCalc("numline", "hard", { op: "numline-fill", ...data }, `Which letter marks ${data.target[0]}/${data.target[1]} on the number line?`, hit[0], `${data.target[0]}/${data.target[1]} is the same as ${label}. That point is letter ${hit[0]}.`, "mc", data.points.map(([letter]) => letter), "text");
});

fillSkill("dissimilar", "easy", 8, [
  [[1, 2], [1, 4]], [[1, 3], [1, 6]], [[2, 5], [1, 5]], [[3, 4], [1, 2]],
  [[2, 3], [3, 4]], [[1, 2], [2, 2]], [[3, 8], [1, 4]], [[5, 6], [2, 3]],
], ([a, b]) => {
  const left = a[0] * b[1];
  const right = b[0] * a[1];
  const answer = left === right ? "=" : left > right ? ">" : "<";
  const word = answer === "=" ? "equal to" : answer === ">" ? "greater than" : "less than";
  addCalc("dissimilar", "easy", { op: "cmp-frac-fill", a, b }, `Compare. Choose <, >, or =.  ${a[0]}/${a[1]}  ?  ${b[0]}/${b[1]}`, answer, `${a[0]}/${a[1]} is ${word} ${b[0]}/${b[1]}.`, "mc", ["<", ">", "="], "text");
});

fillSkill("equivalent", "hard", 4, [
  [9, 12], [14, 21], [18, 24], [20, 25],
], ([n, d]) => {
  const answer = fracStr(n, d);
  fracQuestion("equivalent", "hard", { op: "simplify-fill", n, d }, `Write ${n}/${d} in simplest form.`, answer, `Divide the numerator and the denominator by ${gcd(n, d)}. ${n}/${d} = ${answer}.`, true);
});

fillSkill("factors", "easy", 8, [
  [14, [1, 2, 7, 9]], [21, [3, 5, 7, 8]], [27, [3, 4, 5, 8]], [32, [4, 5, 6, 9]], [45, [5, 8, 9, 11]],
], ([n, choices]) => {
  const good = choices.find((c) => n % c === 0);
  addCalc("factors", "easy", { op: "which-factor-fill", n, choices }, `Which number is a factor of ${n}?`, String(good), `${good} divides ${n} with no remainder, so it is a factor.`, "mc", choices.map(String), "integer");
});

fillSkill("multiples", "medium", 6, [7, 9], (n) => {
  const list = [1, 2, 3, 4].map((k) => n * k);
  const answer = list.join(", ");
  const wrong = [list.map((v) => v + 1).join(", "), list.slice(1).concat(n * 5).join(", "), [n, n * 2, n * 4, n * 5].join(", ")];
  addCalc("multiples", "medium", { op: "multiple-list-fill", n, k: 4 }, `Which list shows the first 4 multiples of ${n}?`, answer, `Multiply ${n} by 1, 2, 3, and 4: ${answer}.`, "mc", [answer, ...wrong], "text");
});
fillSkill("multiples", "hard", 4, [11, 12, 14, 16], (n) => {
  const list = [1, 2, 3, 4].map((k) => n * k);
  const answer = list.join(", ");
  const wrong = [list.map((v) => v + 1).join(", "), list.slice(0, 3).concat(n * 6).join(", "), [n, n * 3, n * 5, n * 7].join(", ")];
  addCalc("multiples", "hard", { op: "multiple-list-fill", n, k: 4 }, `Which list shows the first 4 multiples of ${n}?`, answer, `Multiply ${n} by 1, 2, 3, and 4: ${answer}.`, "mc", [answer, ...wrong], "text");
});


for (const skill of SKILLS) {
  const count = questions.filter((q) => q.skill === skill.id).length;
  if (count < 8) throw new Error(`${skill.id} only has ${count}`);
}

for (const q of questions) {
  if (q.spec?.op === "tri-sides") {
    const [a, b, c] = [...q.spec.sides].sort((x, y) => x - y);
    if (a <= 0 || a + b <= c) throw new Error(`impossible triangle ${q.spec.sides}`);
  }
  if (q.spec?.op === "tri-angles") {
    const sum = q.spec.angles.reduce((total, n) => total + n, 0);
    if (sum !== 180 || q.spec.angles.some((n) => n <= 0)) throw new Error(`impossible angles ${q.spec.angles}`);
  }
  if (q.spec?.op === "sub" && q.spec.a < q.spec.b) throw new Error(`negative difference ${q.spec.a}-${q.spec.b}`);
  if (q.type === "mc") {
    const choices = (q.choices || []).map(String);
    if (!choices.includes(String(q.answer))) throw new Error(`answer missing from choices: ${q.prompt}`);
    if (new Set(choices).size !== choices.length) throw new Error(`duplicate choices: ${q.prompt}`);
  }
}

export const QUESTIONS = questions;

export function questionsFor(skills, difficulties) {
  const wanted = new Set(difficulties);
  let pool = QUESTIONS.filter((q) => skills.includes(q.skill) && wanted.has(q.difficulty));
  if (pool.length < 4) pool = QUESTIONS.filter((q) => skills.includes(q.skill));
  return pool;
}
