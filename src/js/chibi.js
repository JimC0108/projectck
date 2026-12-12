// Mix-and-match character. Layers share one 600x1000 canvas and stack in
// the same order as compositor.py: no offsets and no arm erase.

export const TABS = [
  { id: "hat", label: "Hats" },
  { id: "outfit", label: "Outfits" },
  { id: "shoes", label: "Shoes" },
  { id: "hairstyle", label: "Hair" },
  { id: "accessory", label: "Accessories" },
  { id: "pet", label: "Pets" },
  { id: "background", label: "Backgrounds" },
];

export const ITEMS = [
  { id: "hat-none", slot: "hat", key: "none", name: "No Hat", price: 0 },
  { id: "hat-starlight", slot: "hat", key: "starlight", name: "Starlight Hat", price: 50, painted: true },
  { id: "hat-kitty", slot: "hat", key: "kitty", name: "Kitty Hood", price: 50, painted: true, hideHair: true },
  { id: "hat-galaxy", slot: "hat", key: "galaxy", name: "Galaxy Wizard", price: 120, painted: true },
  { id: "hat-frog", slot: "hat", key: "frog", name: "Froggy Hood", price: 50, painted: true, hideHair: true },
  { id: "hat-red", slot: "hat", key: "red", name: "Red Hat", price: 80, painted: true },
  { id: "hat-cap", slot: "hat", key: "cap", name: "Explorer Cap", price: 40, painted: true },
  { id: "hat-bunny", slot: "hat", key: "bunny", name: "Bunny Beanie", price: 60, painted: true },
  { id: "hat-panda", slot: "hat", key: "panda", name: "Panda Beanie", price: 80, painted: true },
  { id: "hat-fox", slot: "hat", key: "fox", name: "Fox Beanie", price: 80, painted: true },
  { id: "hat-tiger", slot: "hat", key: "tiger", name: "Tiger Beanie", price: 100, painted: true },
  { id: "hat-owl", slot: "hat", key: "owl", name: "Owl Beanie", price: 80, painted: true },
  { id: "hat-pompom", slot: "hat", key: "pompom", name: "Pom-Pom Beanie", price: 50, painted: true },
  { id: "hat-trapper", slot: "hat", key: "trapper", name: "Snow Trapper", price: 80, painted: true },
  { id: "hat-newsboy", slot: "hat", key: "newsboy", name: "Newsboy Cap", price: 50, painted: true },
  { id: "hat-snowflake", slot: "hat", key: "snowflake", name: "Snowflake Knit", price: 60, painted: true },
  { id: "outfit-explorer", slot: "outfit", key: "explorer", name: "Explorer Cape", price: 0 },
  { id: "outfit-star", slot: "outfit", key: "star", name: "Star Cape", price: 50, painted: true },
  { id: "outfit-knight", slot: "outfit", key: "knight", name: "Knight Tunic", price: 80, painted: true },
  { id: "outfit-forest", slot: "outfit", key: "forest", name: "Forest Wrap", price: 80, painted: true },
  { id: "outfit-rainbow", slot: "outfit", key: "rainbow", name: "Rainbow Robe", price: 120, painted: true },
  { id: "outfit-pink", slot: "outfit", key: "pink", name: "Pink Hero", price: 50, painted: true },
  { id: "outfit-cloud-hoodie", slot: "outfit", key: "cloud-hoodie", name: "Cloud Hoodie", price: 50, painted: true },
  { id: "outfit-plaid-picnic", slot: "outfit", key: "plaid-picnic", name: "Plaid Picnic", price: 80, painted: true },
  { id: "outfit-stripe-denim", slot: "outfit", key: "stripe-denim", name: "Stripe Denim", price: 80, painted: true },
  { id: "outfit-overalls", slot: "outfit", key: "overalls", name: "Picnic Overalls", price: 80, painted: true },
  { id: "outfit-checker", slot: "outfit", key: "checker", name: "Checker Jacket", price: 100, painted: true },
  { id: "outfit-frog-garden", slot: "outfit", key: "frog-garden", name: "Frog Garden", price: 120, painted: true },
  { id: "outfit-sailor", slot: "outfit", key: "sailor", name: "Sailor Outfit", price: 100, painted: true },
  { id: "outfit-rose", slot: "outfit", key: "rose", name: "Rose Dream", price: 120, painted: true },
  { id: "outfit-midnight", slot: "outfit", key: "midnight", name: "Midnight Jacket", price: 80, painted: true },
  { id: "shoes-sneakers", slot: "shoes", key: "sneakers", name: "Sneakers", price: 0 },
  { id: "shoes-boots", slot: "shoes", key: "boots", name: "Rain Boots", price: 60, painted: true },
  { id: "shoes-sparkle", slot: "shoes", key: "sparkle", name: "Sparkle Shoes", price: 80, painted: true },
  { id: "shoes-star", slot: "shoes", key: "star", name: "Star Sneakers", price: 100, painted: true },
  { id: "shoes-clogs", slot: "shoes", key: "clogs", name: "Flower Clogs", price: 50, painted: true },
  { id: "shoes-velcro", slot: "shoes", key: "velcro", name: "Velcro Runners", price: 40, painted: true },
  { id: "shoes-bow", slot: "shoes", key: "bow", name: "Bow Shoes", price: 50, painted: true },
  { id: "shoes-hikers", slot: "shoes", key: "hikers", name: "Hiking Shoes", price: 60, painted: true },
  { id: "shoes-star-slipper", slot: "shoes", key: "star-slipper", name: "Star Slippers", price: 40, painted: true },
  { id: "shoes-heart-slipper", slot: "shoes", key: "heart-slipper", name: "Heart Slippers", price: 40, painted: true },
  { id: "shoes-rainbow-velcro", slot: "shoes", key: "rainbow-velcro", name: "Rainbow Runners", price: 80, painted: true },
  { id: "acc-none", slot: "accessory", key: "none", name: "No Extra", price: 0 },
  { id: "acc-scarf", slot: "accessory", wear: "neck", key: "scarf", name: "Rainbow Scarf", price: 50, painted: true },
  { id: "acc-crown", slot: "accessory", wear: "hair", key: "crown", name: "Princess Crown", price: 120, painted: true },
  { id: "acc-flower", slot: "accessory", wear: "hair", key: "flower", name: "Flower Power", price: 200, painted: true },
  { id: "acc-wand", slot: "accessory", wear: "hand", key: "wand", name: "Star Wand", price: 80, painted: true },
  { id: "acc-glasses", slot: "accessory", wear: "face", key: "glasses", name: "Round Glasses", price: 40, painted: true },
  { id: "acc-bow", slot: "accessory", wear: "hair", key: "bow", name: "Hair Bow", price: 50, painted: true },
  { id: "acc-star-glasses", slot: "accessory", wear: "face", key: "star-glasses", name: "Star Glasses", price: 50, painted: true },
  { id: "acc-heart-glasses", slot: "accessory", wear: "face", key: "heart-glasses", name: "Heart Glasses", price: 60, painted: true },
  { id: "acc-bow-tie", slot: "accessory", wear: "neck", key: "bow-tie", name: "Soft Bow Tie", price: 40, painted: true },
  { id: "acc-sailor-tie", slot: "accessory", wear: "neck", key: "sailor-tie", name: "Sailor Ribbon Tie", price: 50, painted: true },
  { id: "acc-choker", slot: "accessory", wear: "neck", key: "choker", name: "Candy Choker", price: 50, painted: true },
  { id: "acc-pendant", slot: "accessory", wear: "neck", key: "pendant", name: "Star Pendant", price: 80, painted: true },
  { id: "acc-chain-belt", slot: "accessory", wear: "waist", key: "chain-belt", name: "Chain Belt", price: 80, painted: true },
  { id: "acc-pip-pack", slot: "accessory", wear: "back", key: "pip-pack", name: "Pip Pack", price: 100, painted: true },
  { id: "acc-lollipop", slot: "accessory", wear: "hand", key: "lollipop", name: "Lollipop", price: 60, painted: true },
  { id: "acc-mini-bow", slot: "accessory", wear: "hair", key: "mini-bow", name: "Mini Hair Bow", price: 40, painted: true },
  { id: "acc-clip", slot: "accessory", wear: "hair", key: "clip", name: "Candy Hair Clip", price: 40, painted: true },
  { id: "acc-headband", slot: "accessory", wear: "hair", key: "headband", name: "Star Headband", price: 50, painted: true },
  { id: "acc-muffs", slot: "accessory", wear: "hair", key: "muffs", name: "Cloud Ear Muffs", price: 60, painted: true },
  { id: "acc-wristband", slot: "accessory", wear: "wrist", key: "wristband", name: "Friendship Wristband", price: 40, painted: true },
  { id: "acc-explorer-badge", slot: "accessory", wear: "body-pin", key: "explorer-badge", name: "Explorer Badge", price: 40, painted: true },
  { id: "hair-waves", slot: "hairstyle", key: "waves", name: "Long Waves", price: 0, who: "girl" },
  { id: "hair-short", slot: "hairstyle", key: "short", name: "Short Crop", price: 0, who: "boy" },
  { id: "color-brown", slot: "haircolor", key: "brown", name: "Dark Brown", price: 0 },
  { id: "color-black", slot: "haircolor", key: "black", name: "Black", price: 30, painted: true },
  { id: "color-dark-brown", slot: "haircolor", key: "dark-brown", name: "Deep Brown", price: 30, painted: true },
  { id: "color-light-brown", slot: "haircolor", key: "light-brown", name: "Light Brown", price: 30, painted: true },
  { id: "color-auburn", slot: "haircolor", key: "auburn", name: "Auburn", price: 30, painted: true },
  { id: "color-blonde", slot: "haircolor", key: "blonde", name: "Blonde", price: 30, painted: true },
  { id: "color-pink", slot: "haircolor", key: "pink", name: "Bubblegum Pink", price: 80, painted: true, candy: true, needStars: 12 },
  { id: "color-mint", slot: "haircolor", key: "mint", name: "Mint", price: 80, painted: true, candy: true, needStars: 12 },
  { id: "color-lilac", slot: "haircolor", key: "lilac", name: "Lilac", price: 80, painted: true, candy: true, needStars: 12 },
  { id: "color-sky", slot: "haircolor", key: "sky", name: "Sky Blue", price: 80, painted: true, candy: true, needStars: 12 },
  { id: "color-lemon", slot: "haircolor", key: "lemon", name: "Lemon Gold", price: 80, painted: true, candy: true, needStars: 12 },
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
  back: "none",
  waist: "none",
  wrist: "none",
  pin: "none",
  pet: "none",
  background: "world",
  hairStyle: "waves",
  hairColor: "brown",
};

export const DEFAULT_OWNED = ["hat-none", "outfit-explorer", "shoes-sneakers", "acc-none", "pet-none", "bg-world", "hair-waves", "hair-short", "color-brown"];

export const HAIR_COLORS = {
  brown: "#6b3f24",
  black: "#1c1412",
  "dark-brown": "#3d2416",
  "light-brown": "#a36b3c",
  auburn: "#8a3a1c",
  blonde: "#e2b85a",
  pink: "#ff7eb6",
  mint: "#7ee0b8",
  lilac: "#c9a4ff",
  sky: "#7ec8ff",
  lemon: "#f3d35a",
};

export const HOODS = new Set(["frog", "kitty"]);
export const NEW_HATS = new Set(["bunny", "panda", "fox", "tiger", "owl", "pompom", "trapper", "newsboy", "snowflake"]);
export const CAPES = new Set(["star", "forest", "rainbow", "pink"]);
export const STYLE_GENDER = {
  waves: "girl",
  short: "boy",
};

export function defaultHairStyle(base) {
  return base === "boy" ? "short" : "waves";
}

export function mapHairStyle(style, base) {
  const locked = STYLE_GENDER[style];
  if (locked && locked !== base) return defaultHairStyle(base);
  return style || defaultHairStyle(base);
}

export function isCustomHair(avatar) {
  const base = avatar.base === "boy" ? "boy" : "girl";
  const style = mapHairStyle(avatar.hairStyle, base);
  const color = avatar.hairColor || "brown";
  return style !== defaultHairStyle(base) || color !== "brown";
}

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
  "girl_shoes_shoes-star.webp",
  ...["girl", "boy"].flatMap((base) => [
    `${base}_head_base.webp`,
    `${base}_body_outfit-cloud-hoodie.webp`,
    `${base}_hat_hat-bunny.webp`,
    `${base}_hat_hat-panda.webp`,
    `${base}_hat_hat-fox.webp`,
    `${base}_hat_hat-tiger.webp`,
    `${base}_hat_hat-owl.webp`,
    `${base}_hat_hat-pompom.webp`,
    `${base}_hat_hat-trapper.webp`,
    `${base}_hat_hat-newsboy.webp`,
    `${base}_hat_hat-snowflake.webp`,
    `${base}_body_outfit-plaid-picnic.webp`,
    `${base}_body_outfit-stripe-denim.webp`,
    `${base}_body_outfit-overalls.webp`,
    `${base}_body_outfit-checker.webp`,
    `${base}_body_outfit-frog-garden.webp`,
    `${base}_body_outfit-sailor.webp`,
    `${base}_body_outfit-rose.webp`,
    `${base}_body_outfit-midnight.webp`,
    `${base}_shoes_shoes-velcro.webp`,
    `${base}_shoes_shoes-bow.webp`,
    `${base}_shoes_shoes-hikers.webp`,
    `${base}_shoes_shoes-star-slipper.webp`,
    `${base}_shoes_shoes-heart-slipper.webp`,
    `${base}_shoes_shoes-rainbow-velcro.webp`,
    `${base}_shoes_shoes-clogs.webp`,
    `${base}_back_acc-pip-pack.webp`,
    `${base}_straps_acc-pip-pack.webp`,
    `${base}_face_acc-star-glasses.webp`,
    `${base}_face_acc-heart-glasses.webp`,
    `${base}_neck_acc-bow-tie.webp`,
    `${base}_neck_acc-sailor-tie.webp`,
    `${base}_neck_acc-choker.webp`,
    `${base}_neck_acc-pendant.webp`,
    `${base}_waist_acc-chain-belt.webp`,
    `${base}_hand_acc-lollipop.webp`,
    `${base}_hair_acc-clip.webp`,
    `${base}_hair_acc-headband.webp`,
    `${base}_hair_acc-mini-bow.webp`,
    `${base}_hair_acc-muffs.webp`,
    `${base}_wrist_acc-wristband.webp`,
    `${base}_body_acc-explorer-badge.webp`,
  ]),
  "girl_hairstyle_waves.webp",
  "boy_hairstyle_short.webp",
]);

const Z_ORDER = ["cape-back", "back", "body", "shoes", "pin", "straps", "head", "hairstyle", "hat", "neck", "face", "hair", "hand", "waist", "wrist", "pet"];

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

export function itemsIn(slot, who) {
  const list = slot === "hairstyle"
    ? ITEMS.filter((item) => item.slot === "hairstyle" || item.slot === "haircolor")
    : ITEMS.filter((item) => item.slot === slot);
  if (!who) return list;
  return list.filter((item) => !item.who || item.who === who);
}

export function wearField(item) {
  if (item.slot === "hairstyle") return "hairStyle";
  if (item.slot === "haircolor") return "hairColor";
  if (item.wear === "body-pin") return "pin";
  return item.wear || item.slot;
}

function layerFile(base, slot, itemId) {
  if (slot === "pet") return `*_pet_${itemId}.webp`;
  if (slot === "hairstyle") return `${base}_hairstyle_${itemId}.webp`;
  if (slot === "hat") return `${base}_hat_${itemId}.webp`;
  if (slot === "head") return `${base}_head_${itemId}.webp`;
  if (slot === "pin") return `${base}_body_${itemId}.webp`;
  return `${base}_${slot}_${itemId}.webp`;
}

function hasLayer(file) {
  if (LAYER_FILES.has(file)) return true;
  const map = typeof window !== "undefined" ? window.SPRITE_DATA : null;
  return Boolean(map && map[file]);
}

function hideHairAccessory(hat, key) {
  if (!hat || hat === "none") return false;
  if (HOODS.has(hat)) return true;
  return key === "crown" || key === "flower" || key === "headband" || key === "muffs";
}

// Layers share one canvas. Legacy painted hats replace the whole head.
// Bunny (and any later overlay hat) plus custom hair use the split head.
export function chibiSVG(avatar = DEFAULT_AVATAR, size = 160, opts = {}) {
  const base = avatar.base === "boy" ? "boy" : "girl";
  const outfitKey = avatar.outfit || "explorer";
  const outfit = `outfit-${outfitKey}`;
  const hatKey = !avatar.hat || avatar.hat === "none" ? "none" : avatar.hat;
  const hat = hatKey === "none" ? "hat-none" : `hat-${hatKey}`;
  const shoes = `shoes-${avatar.shoes || "sneakers"}`;
  const acc = (value) => (!value || value === "none" ? null : `acc-${value}`);
  const pet = avatar.pet && avatar.pet !== "none" && avatar.pet !== "bird" && avatar.pet !== "dragon" ? `pet-${avatar.pet}` : null;
  const style = mapHairStyle(avatar.hairStyle, base);
  const color = avatar.hairColor || "brown";
  const custom = style !== defaultHairStyle(base) || color !== "brown";
  const hooded = HOODS.has(hatKey);
  const newHat = NEW_HATS.has(hatKey);
  const legacyHat = hatKey !== "none" && !newHat;
  const useSplit = newHat || (custom && !legacyHat);
  const showHair = useSplit && !hooded;
  const chosen = {
    "cape-back": CAPES.has(outfitKey) ? outfit : null,
    back: acc(avatar.back),
    body: outfit,
    shoes,
    pin: acc(avatar.pin),
    straps: avatar.back === "pip-pack" ? "acc-pip-pack" : null,
    head: useSplit ? "base" : hat,
    hairstyle: showHair ? style : null,
    hat: useSplit && hatKey !== "none" ? hat : null,
    neck: hooded && avatar.neck === "choker" ? null : acc(avatar.neck),
    face: acc(avatar.face),
    hair: hideHairAccessory(hatKey, avatar.hair) ? null : acc(avatar.hair),
    hand: acc(avatar.hand),
    waist: acc(avatar.waist),
    wrist: acc(avatar.wrist),
    pet,
  };
  const layers = Z_ORDER.map((slot, index) => {
    const itemId = chosen[slot];
    if (!itemId) return "";
    if (slot === "hairstyle") {
      const file = layerFile(base, "hairstyle", itemId);
      if (!hasLayer(file)) return "";
      const hex = HAIR_COLORS[color] || HAIR_COLORS.brown;
      return `<span class="toon-hair" style="z-index:${index};-webkit-mask-image:url('${spriteURL(file)}');mask-image:url('${spriteURL(file)}');background:${hex}"></span>`;
    }
    const file = slot === "head" && useSplit ? `${base}_head_base.webp` : layerFile(base, slot, itemId);
    if (!hasLayer(file)) return "";
    return `<img alt="" ${slot === "pet" ? `class="pet-layer ${itemId}" ` : ""}src="${spriteURL(file)}" style="z-index:${index}">`;
  }).join("");
  const figure = `<span class="toon" style="width:${size}px">${layers}</span>`;
  if (!opts.scene) return figure;
  const bg = spriteURL(sceneFile(avatar.background, opts.world || 1));
  return `<span class="toon-scene" style="background-image:url('${bg}')">${figure}</span>`;
}
