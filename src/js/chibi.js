// Mix-and-match character. Layers share one 600x1000 canvas and stack in
// the same order as compositor.py: no offsets and no arm erase.

export const TABS = [
  { id: "hat", label: "Hats" },
  { id: "outfit", label: "Outfits" },
  { id: "shoes", label: "Shoes" },
  { id: "accessory", label: "Accessories" },
  { id: "pet", label: "Pets" },
  { id: "background", label: "Backgrounds" },
];

export const ITEMS = [
  { id: "hat-none", slot: "hat", key: "none", name: "No Hat", price: 0 },
  { id: "hat-starlight", slot: "hat", key: "starlight", name: "Starlight Hat", price: 50, painted: true },
  { id: "hat-kitty", slot: "hat", key: "kitty", name: "Kitty Hood", price: 50, painted: true },
  { id: "hat-galaxy", slot: "hat", key: "galaxy", name: "Galaxy Wizard", price: 120, painted: true },
  { id: "hat-frog", slot: "hat", key: "frog", name: "Froggy Hood", price: 50, painted: true },
  { id: "hat-red", slot: "hat", key: "red", name: "Red Hat", price: 80, painted: true },
  { id: "hat-cap", slot: "hat", key: "cap", name: "Explorer Cap", price: 40, painted: true },
  { id: "outfit-explorer", slot: "outfit", key: "explorer", name: "Explorer Cape", price: 0 },
  { id: "outfit-star", slot: "outfit", key: "star", name: "Star Cape", price: 50, painted: true },
  { id: "outfit-knight", slot: "outfit", key: "knight", name: "Knight Tunic", price: 80, painted: true },
  { id: "outfit-forest", slot: "outfit", key: "forest", name: "Forest Wrap", price: 80, painted: true },
  { id: "outfit-rainbow", slot: "outfit", key: "rainbow", name: "Rainbow Robe", price: 120, painted: true },
  { id: "outfit-pink", slot: "outfit", key: "pink", name: "Pink Hero", price: 50, painted: true },
  { id: "shoes-sneakers", slot: "shoes", key: "sneakers", name: "Sneakers", price: 0 },
  { id: "shoes-boots", slot: "shoes", key: "boots", name: "Rain Boots", price: 60, painted: true },
  { id: "shoes-sparkle", slot: "shoes", key: "sparkle", name: "Sparkle Shoes", price: 80, painted: true },
  { id: "shoes-star", slot: "shoes", key: "star", name: "Star Sneakers", price: 100, painted: true },
  { id: "acc-none", slot: "accessory", key: "none", name: "No Extra", price: 0 },
  { id: "acc-scarf", slot: "accessory", wear: "neck", key: "scarf", name: "Rainbow Scarf", price: 50, painted: true },
  { id: "acc-crown", slot: "accessory", wear: "hair", key: "crown", name: "Princess Crown", price: 120, painted: true },
  { id: "acc-flower", slot: "accessory", wear: "hair", key: "flower", name: "Flower Power", price: 200, painted: true },
  { id: "acc-wand", slot: "accessory", wear: "hand", key: "wand", name: "Star Wand", price: 80, painted: true },
  { id: "acc-glasses", slot: "accessory", wear: "face", key: "glasses", name: "Round Glasses", price: 40, painted: true },
  { id: "acc-bow", slot: "accessory", wear: "hair", key: "bow", name: "Hair Bow", price: 50, painted: true },
  { id: "pet-none", slot: "pet", key: "none", name: "No Pet", price: 0 },
  { id: "pet-puppy", slot: "pet", key: "puppy", name: "Puppy Pal", price: 80, painted: true },
  { id: "pet-kitty", slot: "pet", key: "kitty", name: "Kitty Friend", price: 80, painted: true },
  { id: "pet-cloud", slot: "pet", key: "cloud", name: "Cloudy", price: 120, painted: true },
  { id: "pet-dragon", slot: "pet", key: "dragon", name: "Tiny Dragon", price: 150, retired: true },
  { id: "pet-bird", slot: "pet", key: "bird", name: "Blue Bird", price: 50, retired: true },
];

// Add a background by appending one line: id, name, price, and image file.
// An empty file means "use the current world's own scene".
export const SCENES = [
  { id: "bg-world", name: "World default", price: 0, file: "" },
  { id: "bg-cloud-kingdom", name: "Cloud Kingdom", price: 50, file: "bg-cloud-kingdom.jpg" },
  { id: "bg-sunset-beach", name: "Sunset Beach", price: 80, file: "bg-sunset-beach.jpg" },
  { id: "bg-candy-reef", name: "Candy Reef", price: 120, file: "bg-candy-reef.jpg" },
  { id: "bg-gingerbread-snow", name: "Gingerbread Snow", price: 160, file: "bg-gingerbread-snow.jpg" },
  { id: "bg-starry-night", name: "Starry Night", price: 220, file: "bg-starry-night.jpg" },
  { id: "bg-royal-palace", name: "Royal Palace", price: 300, file: "bg-royal-palace.jpg" },
];

ITEMS.push(...SCENES.map((scene) => ({
  id: scene.id,
  slot: "background",
  key: scene.id.slice(3),
  name: scene.name,
  price: scene.price,
  file: scene.file,
})));

export const DEFAULT_AVATAR = {
  base: "girl",
  hat: "none",
  outfit: "explorer",
  shoes: "sneakers",
  neck: "none",
  face: "none",
  hair: "none",
  hand: "none",
  pet: "none",
  background: "world",
};

export const DEFAULT_OWNED = ["hat-none", "outfit-explorer", "shoes-sneakers", "acc-none", "pet-none", "bg-world"];

const LAYER_FILES = new Set([
  "*_pet_pet-cloud.webp",
  "*_pet_pet-kitty.webp",
  "*_pet_pet-puppy.webp",
  "boy_body_outfit-explorer.webp",
  "boy_body_outfit-forest.webp",
  "boy_body_outfit-knight.webp",
  "boy_body_outfit-pink.webp",
  "boy_body_outfit-rainbow.webp",
  "boy_body_outfit-star.webp",
  "boy_cape-back_outfit-forest.webp",
  "boy_cape-back_outfit-pink.webp",
  "boy_cape-back_outfit-rainbow.webp",
  "boy_cape-back_outfit-star.webp",
  "boy_face_acc-glasses.webp",
  "boy_hair_acc-bow.webp",
  "boy_hair_acc-crown.webp",
  "boy_hair_acc-flower.webp",
  "boy_hand_acc-wand.webp",
  "boy_head_hat-cap.webp",
  "boy_head_hat-frog.webp",
  "boy_head_hat-galaxy.webp",
  "boy_head_hat-kitty.webp",
  "boy_head_hat-none.webp",
  "boy_head_hat-red.webp",
  "boy_head_hat-starlight.webp",
  "boy_neck_acc-scarf.webp",
  "boy_shoes_shoes-boots.webp",
  "boy_shoes_shoes-sneakers.webp",
  "boy_shoes_shoes-sparkle.webp",
  "boy_shoes_shoes-star.webp",
  "girl_body_outfit-explorer.webp",
  "girl_body_outfit-forest.webp",
  "girl_body_outfit-knight.webp",
  "girl_body_outfit-pink.webp",
  "girl_body_outfit-rainbow.webp",
  "girl_body_outfit-star.webp",
  "girl_cape-back_outfit-forest.webp",
  "girl_cape-back_outfit-pink.webp",
  "girl_cape-back_outfit-rainbow.webp",
  "girl_cape-back_outfit-star.webp",
  "girl_face_acc-glasses.webp",
  "girl_hair_acc-bow.webp",
  "girl_hair_acc-crown.webp",
  "girl_hair_acc-flower.webp",
  "girl_hand_acc-wand.webp",
  "girl_head_hat-cap.webp",
  "girl_head_hat-frog.webp",
  "girl_head_hat-galaxy.webp",
  "girl_head_hat-kitty.webp",
  "girl_head_hat-none.webp",
  "girl_head_hat-red.webp",
  "girl_head_hat-starlight.webp",
  "girl_neck_acc-scarf.webp",
  "girl_shoes_shoes-boots.webp",
  "girl_shoes_shoes-sneakers.webp",
  "girl_shoes_shoes-sparkle.webp",
  "girl_shoes_shoes-star.webp"
]);

const Z_ORDER = ["cape-back", "body", "shoes", "head", "neck", "face", "hair", "hand", "pet"];

export function sceneFile(background, world = 1) {
  const scene = SCENES.find((item) => item.id.slice(3) === (background || "world"));
  if (scene && scene.file) return scene.file;
  return world === 2 ? "forest.jpg" : "kingdom.jpg";
}

export function spriteURL(file) {
  const map = typeof window !== "undefined" ? window.SPRITE_DATA : null;
  if (map && map[file]) return map[file];
  if (file.endsWith(".jpg")) return `art/${file}`;
  if (file.endsWith(".webp")) return `art/layers/${file}`;
  return `art/sprites/${file}`;
}

export function itemById(id) {
  return ITEMS.find((item) => item.id === id) || null;
}

export function itemsIn(slot) {
  return ITEMS.filter((item) => item.slot === slot);
}

export function wearField(item) {
  return item.wear || item.slot;
}

function layerFile(base, slot, itemId) {
  if (slot === "pet") return `*_pet_${itemId}.webp`;
  return `${base}_${slot}_${itemId}.webp`;
}

// Same choices as compositor.compose. A hat or hood hides crown, flower, and bow.
export function chibiSVG(avatar = DEFAULT_AVATAR, size = 160, opts = {}) {
  const base = avatar.base === "boy" ? "boy" : "girl";
  const outfit = `outfit-${avatar.outfit || "explorer"}`;
  const hat = !avatar.hat || avatar.hat === "none" ? "hat-none" : `hat-${avatar.hat}`;
  const shoes = `shoes-${avatar.shoes || "sneakers"}`;
  const acc = (value) => (!value || value === "none" ? null : `acc-${value}`);
  const pet = avatar.pet && avatar.pet !== "none" && avatar.pet !== "bird" && avatar.pet !== "dragon" ? `pet-${avatar.pet}` : null;
  const chosen = {
    "cape-back": outfit === "outfit-explorer" ? null : outfit,
    body: outfit,
    shoes,
    head: hat,
    neck: acc(avatar.neck),
    face: acc(avatar.face),
    hair: hat !== "hat-none" ? null : acc(avatar.hair),
    hand: acc(avatar.hand),
    pet,
  };
  const layers = Z_ORDER.map((slot, index) => {
    const itemId = chosen[slot];
    if (!itemId) return "";
    const file = layerFile(base, slot, itemId);
    if (!LAYER_FILES.has(file)) return "";
    return `<img alt="" ${slot === "pet" ? `class="pet-layer ${itemId}" ` : ""}src="${spriteURL(file)}" style="z-index:${index}">`;
  }).join("");
  const figure = `<span class="toon" style="width:${size}px">${layers}</span>`;
  if (!opts.scene) return figure;
  const bg = spriteURL(sceneFile(avatar.background, opts.world || 1));
  return `<span class="toon-scene" style="background-image:url('${bg}')">${figure}</span>`;
}
