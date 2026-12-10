import { SKILLS } from "./questions.js";

export const WORLDS = [
  {
    id: 1,
    name: "Sugarnova",
    title: "Planet 1: Sugarnova",
    term: 1,
    tagline: "Term 1 · the candy planet",
    art: "planet-1-sugarnova.jpg",
  },
  {
    id: 2,
    name: "Fructara",
    title: "Planet 2: Fructara",
    term: 2,
    tagline: "Term 2 · the fruit-forest planet",
    art: "planet-2-fructara.jpg",
  },
  {
    id: 3,
    name: "Crystallis",
    title: "Planet 3: Crystallis",
    term: 3,
    tagline: "Term 3 · coming soon",
    art: "planet-3-crystallis.jpg",
    locked: true,
  },
];

const LINES = {
  angles: ["The Angle Arch is full of square corners and wide bends.", "Spot acute, right, and obtuse angles to sweep the fog off the arch.", "The Angle Arch shines again. Every corner is clear!"],
  triangles: ["Triangle Tower leans three ways: equal sides, two matching sides, or all different.", "Name each triangle to stack the tower back up.", "Triangle Tower stands tall. You know every kind!"],
  quads: ["Quad Court is a playground of four-sided shapes.", "Sort squares, rectangles, rhombuses, parallelograms, and trapezoids.", "Quad Court is open. Four sides, all sorted!"],
  perimeter: ["The Perimeter Path walks all the way around the candy fences.", "Add every outer side. Only the outside counts.", "You walked the whole Perimeter Path. The fences glow!"],
  words: ["The Name Nest hides giant numbers written in words.", "Read them up to one million and the nest lights up.", "The Name Nest can speak every big number again!"],
  place: ["Place Peak stacks ones, tens, hundreds, and beyond.", "Find the digit and what it is worth to climb the peak.", "Place Peak is clear. Every digit knows its worth!"],
  compare: ["Compare Cove has two number boats racing.", "Choose greater than, less than, or equal.", "Compare Cove is calm. You can tell which number wins!"],
  round: ["Roundabout Ridge rolls numbers to the nearest hundred thousand.", "Look at the next digit and decide which way to roll.", "Roundabout Ridge is smooth. Huge numbers snap into place!"],
  estimate: ["Estimate Orchard has too much fruit to count one by one.", "Round first, then add, subtract, multiply, or divide.", "The orchard is close enough and shining. Nice estimating!"],
  addition: ["Addition Arcade stacks scores up to a million.", "Line up the digits and add from the ones place.", "Addition Arcade rings its bell. Those huge sums are yours!"],
  subtraction: ["Subtraction Slide starts high and zooms down.", "Regroup when a digit is too small.", "You slid through every difference. The slide sparkles!"],
  multiplication: ["Multiply Market sells candy in equal groups.", "Find products that can reach one million.", "Multiply Market is stocked. Equal groups, huge products!"],
  division: ["Division Docks split cargo into equal boats.", "Divide big numbers by one or two digits.", "The docks are tidy. Every share is fair!"],
  "word-problems": ["Story Square tells candy-shop tales with more than one step.", "Read carefully, then add, multiply, or divide.", "Story Square is bright. You solved the whole tale!"],
  mdas: ["MDAS Grove has signs that must be read in order.", "Multiply or divide first, then add or subtract.", "The grove follows the right order again!"],
  sentences: ["Sentence Stream matches stories to number sentences.", "Pick the sentence that tells the same story.", "The stream runs clear. Stories and sentences match!"],
  convert: ["Measure Meadow stretches in meters, grams, and liters.", "Change units without losing the amount.", "Measure Meadow agrees on every unit!"],
  time: ["Time Tree rings with hours, minutes, and seconds.", "Convert time and find how long something lasted.", "Time Tree chimes on the hour. You found the elapsed time!"],
  "frac-types": ["Fraction Falls has proper, improper, and mixed drops.", "Name each kind of fraction as it falls.", "The falls sparkle. You know every fraction type!"],
  mixed: ["Mixed Mill turns improper fractions into wholes plus a part.", "Rewrite them both ways.", "Mixed Mill is humming. Wholes and parts fit together!"],
  numline: ["Line Lagoon marks fractions along a rope of numbers.", "Find the mark that matches the fraction.", "Line Lagoon is marked. Every fraction has a spot!"],
  similar: ["Same-Slice Orchard adds pieces with the same denominator.", "Add or subtract, then simplify if you can.", "The orchard shares equal slices again!"],
  dissimilar: ["Unlike Grove compares pieces that are different sizes.", "Order them from smallest to largest.", "Unlike Grove is sorted. Different sizes, clear order!"],
  equivalent: ["Twin Berry Patch hides fractions that look different but match.", "Find equivalents and the simplest form.", "The twins match. Equivalent fractions are found!"],
  factors: ["Factor Fen lists the numbers that divide evenly.", "Find every factor up to 100.", "Factor Fen is complete. Nothing was left out!"],
  multiples: ["Multiple Meadow hops by the same step again and again.", "Find multiples up to 100.", "Multiple Meadow hops in a perfect pattern!"],
};

const DIFFICULTIES = [
  ["easy"],
  ["easy"],
  ["easy"],
  ["easy", "medium"],
  ["easy", "medium"],
  ["medium"],
  ["medium"],
  ["medium", "hard"],
  ["medium", "hard"],
  ["hard"],
];
// Score = candies that vanish (1 point each). Level 1 needs about 50 candies; rises steadily. Same curve in every kingdom.
const MOVES = [13, 13, 14, 14, 15, 15, 16, 16, 17, 18];
const TARGETS = [50, 54, 58, 62, 66, 70, 74, 78, 82, 88];

export const KINGDOMS = SKILLS.map((skill) => {
  const termSkills = SKILLS.filter((item) => item.term === skill.term);
  return {
    id: skill.id,
    world: skill.term,
    n: termSkills.findIndex((item) => item.id === skill.id) + 1,
    name: skill.name,
    lesson: skill.lesson,
    intro: LINES[skill.id].slice(0, 2),
    ending: LINES[skill.id][2],
  };
});

export const LEVELS = KINGDOMS.flatMap((kingdom) => DIFFICULTIES.map((difficulties, index) => {
  const earlyArch = kingdom.id === "angles" && index < 2;
  const target = TARGETS[index];
  return {
    id: `k-${kingdom.id}-${index + 1}`,
    world: kingdom.world,
    kingdom: kingdom.id,
    n: index + 1,
    name: `Level ${index + 1}`,
    blurb: kingdom.lesson,
    skills: [kingdom.id],
    difficulties: earlyArch ? ["easy"] : difficulties,
    moves: MOVES[index],
    goal: { type: "score", target, label: `Clear ${target.toLocaleString("en-US")} candies` },
    easyStart: earlyArch,
  };
}));

export const LEGACY_LEVELS = {
  "nk-1": ["angles"],
  "nk-2": ["triangles"],
  "nk-3": ["quads"],
  "nk-4": ["perimeter"],
  "nk-5": ["words", "place"],
  "nk-6": ["compare", "round"],
  "nk-7": ["addition", "subtraction"],
  "nk-8": ["multiplication", "estimate"],
  "nk-9": ["division"],
  "nk-10": ["word-problems"],
  "ff-1": ["mdas", "sentences"],
  "ff-2": ["convert"],
  "ff-3": ["time"],
  "ff-4": ["frac-types", "mixed", "numline"],
  "ff-5": ["similar"],
  "ff-6": ["dissimilar"],
  "ff-7": ["equivalent"],
  "ff-8": ["factors", "multiples"],
};

export function candyName(type) {
  return ["hearts", "suns", "blue stars", "clovers", "grapes", "drops"][type];
}

export const CANDY_LABEL = ["Heart", "Sun", "Blue star", "Clover", "Grape", "Drop"];

export function levelsIn(world) {
  return LEVELS.filter((level) => level.world === world);
}

export function kingdomsIn(world) {
  return KINGDOMS.filter((kingdom) => kingdom.world === world);
}

export function levelsInKingdom(id) {
  return LEVELS.filter((level) => level.kingdom === id);
}

export function worldById(id) {
  return WORLDS.find((world) => world.id === id);
}

export function kingdomById(id) {
  return KINGDOMS.find((kingdom) => kingdom.id === id);
}

export function nextLevel(level) {
  return levelsInKingdom(level.kingdom).find((item) => item.n === level.n + 1) || null;
}

export function nextKingdom(kingdom) {
  return kingdomsIn(kingdom.world).find((item) => item.n === kingdom.n + 1) || null;
}

export function kingdomCleared(profile, kingdom) {
  return levelsInKingdom(kingdom.id).every((level) => (profile.levels[level.id]?.stars || 0) >= 1);
}

export function kingdomOpen(profile, kingdom) {
  if (!kingdom) return false;
  if (kingdom.n === 1) return true;
  if ((profile.levels[`k-${kingdom.id}-1`]?.stars || 0) > 0) return true;
  const previous = kingdomsIn(kingdom.world).find((item) => item.n === kingdom.n - 1);
  return previous ? kingdomCleared(profile, previous) : false;
}

export function sugarnovaStars(profile) {
  return levelsIn(1).reduce((sum, level) => sum + (profile.levels[level.id]?.stars || 0), 0);
}

export function sugarnovaKingdomsCleared(profile) {
  return kingdomsIn(1).filter((kingdom) => kingdomCleared(profile, kingdom)).length;
}

export function planetOpen(profile, worldId) {
  if (worldId === 1) return true;
  if (worldId !== 2) return false;
  if (profile.fructaraOpen) return true;
  return sugarnovaStars(profile) >= 8 || sugarnovaKingdomsCleared(profile) >= 2;
}

export function planetSlides(worldId) {
  if (worldId === 2) {
    return [
      { image: "planet-2-fructara.jpg", sky: true, text: "{name}, welcome to Fructara, the fruit-forest planet. A kingdom grows here for every Term 2 topic." },
      { image: "story-2-fog.jpg", text: "MDAS, measures, time, fractions, factors, and multiples each lost their color to the Muddle Fog." },
      { image: "story-1-galaxy.jpg", start: true, text: "The forest is waking. MDAS Grove is first." },
    ];
  }
  return [
    { image: "story-1-galaxy.jpg", text: "{name}, this is Sugarnova, the candy planet. The fog hid a kingdom for every Term 1 topic." },
    { image: "planet-1-sugarnova.jpg", sky: true, text: "Angles, shapes, big numbers, and word problems each have ten levels of their own." },
    { image: "story-3-launch.jpg", start: true, text: "Kingdom 1, the Angle Arch, is open. Match, solve, and bring its color back!" },
  ];
}

export function kingdomSlides(kingdom) {
  const planet = kingdom.world === 2 ? "planet-2-fructara.jpg" : "planet-1-sugarnova.jpg";
  const alt = ["story-3-launch.jpg", "story-1-galaxy.jpg", "story-2-fog.jpg"][kingdom.n % 3];
  return [
    { image: planet, sky: true, text: kingdom.intro[0] },
    { image: alt, text: kingdom.intro[1] },
    { image: "story-2-fog.jpg", start: true, text: "Pip: Match candies, solve the lock, and shoo the fog away!" },
  ];
}

export function starsFor(level, state) {
  if (state.status !== "won") return 0;
  const ratio = state.movesLeft / level.moves;
  if (ratio >= 0.34) return 3;
  if (ratio >= 0.15) return 2;
  return 1;
}
