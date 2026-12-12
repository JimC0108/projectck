# Candy Math Kingdoms — Chibi Wardrobe & Pip Pack Design Handoff Spec

**Target repo:** `jimc0108/candy-math-kingdoms` (base branch `main`; wardrobe reference commits on `phone-fixes-wardrobe`: `374851d` = last good accessories & Pip Pack, `2d69a32` = broken sheet-cut wardrobe).
**Goal:** Produce fresh, cute pastel chibi wardrobe artwork and the Pip Pack redesign that fit cleanly onto both the Girl and Boy avatar bases without repeating the `2d69a32` cut-out issues.

---

## 1. Technical Asset Contract (Do Not Break)

- **Layer files:** Transparent RGBA **600 × 1000 px** WebP files in `src/art/layers/`, named `{girl|boy}_{slot}_{item}.webp`.
- **Shop icons:** Separate PNG thumbnails in `src/art/sprites/`.
- **Build pipeline:** `tools/build.mjs` embeds `src/art/layers/` and `src/art/sprites/` into `index.html` and `game.html`.
- **Runtime stacking (`src/js/chibi.js` → `chibiSVG`):** Stacks `<img>` elements at 100% width/height with **zero runtime offset or scaling**. Every item MUST be drawn in its exact final pixel position on the 600 × 1000 canvas.
- **Layer z-order (back to front):**
  ```
  cape-back → back → body → shoes → pin → straps → head → hairstyle → hat → neck → face → hair → hand → waist → wrist → pet
  ```
- **Outfit = full body replacement:** Every `body` layer redraws the torso, arms, and legs in the base pose (leaving hands and feet aligned so `hand`, `wrist`, and `shoes` sit cleanly on top).
- **Split-head rule:** Default head is `*_head_hat-none.webp` (includes brown hair). Custom hair, custom hair colors, and new hats use `*_head_base.webp` (face only) + a tintable `hairstyle` mask layer + `hat`. Full hoods (`frog`, `kitty`, `tiger`) hide hair and hair accessories.

---

## 2. Avatar Base Landmarks & Safe Bounding Boxes (600 × 1000 px)

Center line: `x ≈ 283`.

| Landmark / Slot | Girl (`girl_*`) | Boy (`boy_*`) | Notes |
| --- | --- | --- | --- |
| Top of hair | `y ≈ 151` | `y ≈ 161` | Crown anchor for hats |
| Head + default hair | `x: 58–505`, down to `y ≈ 607` | `x: 84–481`, down to `y ≈ 539` | Girl has long wavy hair over shoulders; hats must clear wide hair |
| Eyes | `y: 375–435` | `y: 385–450` | Hats/brims must NEVER overlap below `y = 330` |
| Chin / Neck | `y: 500–540` | `y: 505–540` | Collar / neck accessory anchor |
| Shoulders | `y: 525–560` | `y: 530–560` | Outfit shoulder seam & Pip Pack strap entry |
| Torso waist | `x: 205–360` | `x: 204–360` | Belt / skirt waist anchor |
| Hands | `x: 138–180` & `383–425`, `y: 700–745` | Similar, `y: 700–750` | Must stay visible for `hand` / `wrist` items |
| Skirt / Shorts hem | `y ≈ 793` | `y ≈ 805` | Legs visible `y: 790–880` |
| **Safe Outfit (`body`) bbox** | `x: 61–498`, `y: 490–885` | `x: 81–490`, `y: 505–885` | End leg/sock line at `y ≈ 880` so shoes sit cleanly |
| **Safe Hat (`hat`) bbox** | `x: 14–556`, crown `y: 60–330` | `x: 22–549`, crown `y: 60–330` | Must sit snugly *on* the head, never floating above |
| **Safe Shoes (`shoes`) bbox** | `x: 188–376`, `y: 877–965` | `x: 170–391`, `y: 877–966` | Match base foot stance; soles end at `y ≈ 956–967` |
| **Pip Pack `back` bbox** | `x: 104–461`, `y: 472–804` | `x: 114–449`, `y: 486–800` | Must peek past bulky sleeves/hoodies |
| **Pip Pack `straps` bbox** | `x: 182–383`, `y: 480–716` | `x: 176–392`, `y: 488–728` | Drawn over `body`, under `head`/`hairstyle` |

---

## 3. Art Direction (Chibi Style Matching Approved References)

- **Style:** Cute pastel chibi paper-doll look that matches the painted avatar bases — **thin dark navy-brown outlines** (`#121625`), soft cel shading with gentle specular highlights, rounded chunky silhouettes, and playful details (bows, frog pockets, star/heart prints, cozy knit cuffs, puffy sleeves).
- **Palette:** Harmonize with existing base colors — skin `#fedfc3`, warm hair browns `#5c331d–#8b5536`, candy pinks `#fc538d`, star-cape purple `#6a459d`, mint/matcha pastels, sky blues, butter yellows, cream soles.
- **Shoes:** Chunky, rounded cartoon sneakers, clogs, Mary Janes with bows, and cozy slippers with crisp stitching and bright candy accents (no tiny flat shapes).
- **Hats:** Cozy knitted beanies, pom-pom hats, and animal ear hats that wrap naturally around the chibi skull silhouette.
- **Outfits:** Clean chibi paper-doll proportions — slightly oversized puffy sleeves, crisp pleated skirts/denim shorts/overalls, clean neckline opening that matches `y ≈ 505–540` with zero stray skin/hair artifacts.

---

## 4. Wardrobe Item Catalog & Pip Pack Redesign

### Keep from `374851d` (already clean & fitted)
- **Accessories:** `star-glasses`, `heart-glasses`, `bow-tie`, `sailor-tie`, `choker`, `pendant`, `chain-belt`, `lollipop`, `wand`, `mini-bow`, `clip`, `headband`, `muffs`, `wristband`, `explorer-badge`.
- **Legacy painted defaults:** `outfit-explorer`, `outfit-star`, `outfit-knight`, `outfit-forest`, `outfit-rainbow`, `outfit-pink`; `shoes-sneakers`, `shoes-boots`, `shoes-sparkle`, `shoes-star`; legacy painted hats.

### Fresh Art Needed (both `girl` and `boy` unless explicitly noted)
- **New Outfits (9):** `outfit-cloud-hoodie`, `outfit-plaid-picnic`, `outfit-stripe-denim`, `outfit-overalls`, `outfit-checker`, `outfit-frog-garden`, `outfit-sailor`, `outfit-rose`, `outfit-midnight`. *(Ensure both bases have clean fits rather than dropping outfits per gender as `2d69a32` did.)*
- **New Hats (9):** `hat-bunny`, `hat-panda`, `hat-fox`, `hat-tiger` (hood), `hat-owl`, `hat-pompom`, `hat-trapper`, `hat-newsboy`, `hat-snowflake`.
- **New Shoes (7):** `shoes-velcro`, `shoes-bow`, `shoes-hikers`, `shoes-star-slipper`, `shoes-clogs`, `shoes-heart-slipper`, `shoes-rainbow-velcro`.
- **Pip Pack Redesign (100 gems, restore from `2d69a32` removal):**
  - Keep the two-layer architecture from `374851d`: pink randoseru backpack with candy emblem & cute face on `back`, plus thick padded curved straps with inset stitching on `straps`.
  - Widen the top corners/sides of the `back` pack slightly so it peeks out cleanly behind puffy-sleeve outfits like `outfit-cloud-hoodie`.
  - Curve the `straps` smoothly over the shoulders (`y ≈ 525–560`) and chest so they sit naturally over both fitted tees and hoodies without clipping the neck or chin.

---

## 5. Anti-Regression Rules (Fixing `2d69a32`)

1. **Zero raw sheet cutouts:** Never crop directly from multi-character reference sheets. Every layer must have 100% transparent background with no leftover hair strands, pigtails, extra arms, or stray pixels.
2. **Strict alpha & silhouette audit:** Composite every new WebP directly over `girl_head_base` + `girl_hairstyle_*` and `boy_head_base` + `boy_hairstyle_*` in an automated contact sheet before committing.
3. **Never hide or drop Pip Pack** or existing earned items — old saves in `cmq-profiles-v1` must load cleanly with zero broken image slots.
4. **Soft anti-aliased edges:** No hard jagged cutouts or flat untextured MS-Paint fills.

---

## 6. Recommended Phase C Rollout (Proof-of-Concept First)

Build and preview this **4-item proof-of-concept** on a side-by-side contact sheet (both Girl and Boy bases, default + custom hair) before generating the remaining 21 items:
1. `outfit-cloud-hoodie` (both bases)
2. `hat-bunny` (on split head + custom hair)
3. `shoes-clogs` (both bases)
4. `acc-pip-pack` (`back` + `straps` tested over both `outfit-explorer` and `outfit-cloud-hoodie`)

**Verification:** Check alignment at 1× and 0.5× phone scale, verify zero console errors, confirm shop icons match layers, and get owner sign-off on screenshots before batching the rest.
