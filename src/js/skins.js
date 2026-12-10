// Drawn button skins. Each explorer keeps up to MAX_SKINS small PNG drawings in their profile.
export const MAX_SKINS = 6;
export const SKIN_W = 256;
export const SKIN_H = 160;
const MAX_PNG_CHARS = 150000;
const COLORS = ["#ff4f9a", "#ffb703", "#2fce72", "#2aa8f6", "#8b5cff", "#5a3874", "#ffffff", "#ff8a5b"];
const SIZES = [4, 10, 22];
export const PAD = { COLORS, SIZES };

export function skinList(profile) {
  return Array.isArray(profile?.skins) ? profile.skins.filter((s) => s && typeof s.id === "string" && typeof s.png === "string") : [];
}

export function activeSkin(profile) {
  return skinList(profile).find((s) => s.id === profile.skinId) || null;
}

export function addSkin(profile, png) {
  if (typeof png !== "string" || !png.startsWith("data:image/png;base64,") || png.length > MAX_PNG_CHARS) return { ok: false, reason: "bad" };
  const list = skinList(profile);
  if (list.length >= MAX_SKINS) return { ok: false, reason: "full" };
  const skin = { id: `skin-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`, png };
  profile.skins = [...list, skin];
  profile.skinId = skin.id;
  return { ok: true, skin };
}

export function removeSkin(profile, id) {
  profile.skins = skinList(profile).filter((s) => s.id !== id);
  if (profile.skinId === id) profile.skinId = null;
}

export function pickSkin(profile, id) {
  if (id && !skinList(profile).some((s) => s.id === id)) return false;
  profile.skinId = id || null;
  return true;
}

let applied = "";
// Puts the chosen drawing on every game button through one CSS variable on <body>.
export function applySkin(profile) {
  const skin = activeSkin(profile);
  const key = skin ? skin.id + skin.png.length : "";
  if (key === applied) return;
  applied = key;
  const body = document.body;
  if (!skin) {
    body.classList.remove("has-skin");
    body.style.removeProperty("--skin-img");
  } else {
    body.style.setProperty("--skin-img", `url("${skin.png}")`);
    body.classList.add("has-skin");
  }
}

// Wires a drawing pad. Strokes are kept as lists of points, so undo is just "draw all but the last".
export function attachPad(root, strokes = []) {
  const canvas = root.querySelector("canvas");
  if (!canvas) return null;
  const ctx = canvas.getContext("2d");
  const state = { strokes, color: COLORS[0], size: SIZES[1], live: null };
  const bg = "#fff8fd";

  function paint() {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    for (const stroke of [...state.strokes, state.live].filter(Boolean)) {
      ctx.strokeStyle = stroke.color;
      ctx.fillStyle = stroke.color;
      ctx.lineWidth = stroke.size;
      const [first, ...rest] = stroke.points;
      if (!rest.length) {
        ctx.beginPath();
        ctx.arc(first.x, first.y, stroke.size / 2, 0, Math.PI * 2);
        ctx.fill();
        continue;
      }
      ctx.beginPath();
      ctx.moveTo(first.x, first.y);
      for (const p of rest) ctx.lineTo(p.x, p.y);
      ctx.stroke();
    }
  }

  function at(event) {
    const box = canvas.getBoundingClientRect();
    return { x: ((event.clientX - box.left) / box.width) * canvas.width, y: ((event.clientY - box.top) / box.height) * canvas.height };
  }

  canvas.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    try { canvas.setPointerCapture(event.pointerId); } catch { /* not all browsers allow it */ }
    state.live = { color: state.color, size: state.size, points: [at(event)] };
    paint();
  });
  canvas.addEventListener("pointermove", (event) => {
    if (!state.live) return;
    state.live.points.push(at(event));
    paint();
  });
  const end = () => {
    if (!state.live) return;
    state.strokes.push(state.live);
    if (state.strokes.length > 200) state.strokes.shift();
    state.live = null;
    paint();
  };
  canvas.addEventListener("pointerup", end);
  canvas.addEventListener("pointercancel", end);

  root.addEventListener("click", (event) => {
    const color = event.target.closest("[data-pad-color]");
    const size = event.target.closest("[data-pad-size]");
    const tool = event.target.closest("[data-pad-tool]");
    if (color) state.color = color.dataset.padColor;
    if (size) state.size = Number(size.dataset.padSize);
    if (color) root.querySelectorAll("[data-pad-color]").forEach((b) => b.classList.toggle("on", b === color));
    if (size) root.querySelectorAll("[data-pad-size]").forEach((b) => b.classList.toggle("on", b === size));
    if (tool?.dataset.padTool === "undo") { state.strokes.pop(); paint(); }
    if (tool?.dataset.padTool === "clear") { state.strokes.length = 0; paint(); }
  });

  paint();
  return {
    isEmpty: () => state.strokes.length === 0,
    toPNG() {
      const small = document.createElement("canvas");
      small.width = SKIN_W;
      small.height = SKIN_H;
      small.getContext("2d").drawImage(canvas, 0, 0, SKIN_W, SKIN_H);
      return small.toDataURL("image/png");
    },
    clear() { state.strokes.length = 0; paint(); },
  };
}
