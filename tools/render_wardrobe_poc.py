#!/usr/bin/env python3
"""Paint the Phase C wardrobe proof-of-concept layers.

Drawn on the 600x1000 contract (supersampled 4x, then downscaled). Hands, neck,
and lower legs are copied from the painted explorer body so shoes and hand
items stay aligned. No reference-sheet cutouts.
"""
from __future__ import annotations

import os
from PIL import Image, ImageDraw, ImageFilter, ImageFont
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LAYERS = os.path.join(ROOT, "src", "art", "layers")
SPRITES = os.path.join(ROOT, "src", "art", "sprites")
CONTACT = os.environ.get(
    "CONTACT_PATH",
    "/cursor/stores/bc-c66f9b72-25b7-47d9-9e56-0c7b86771a58/media/candy-math-wardrobe-contact.png",
)
S = 4
W, H = 600, 1000
OUTLINE = (18, 22, 37, 255)  # #121625
SKIN = (254, 223, 195, 255)
SKIN_SHADOW = (236, 186, 156, 255)

GIRL = {
    "cx": 283,
    "neck": (283, 512, 36, 28),
    "torso": (168, 528, 404, 748),
    "sleeve_l": (108, 548, 214, 712),
    "sleeve_r": (356, 548, 470, 712),
    "cuff_l": (128, 676, 188, 724),
    "cuff_r": (392, 676, 452, 724),
    "skirt": (196, 724, 372, 808),
    "hand_boxes": ((110, 675, 200, 760), (370, 675, 450, 760)),
    "leg_y": 796,
    "collar": (283, 536, 38, 24),
    "hat_rx": 118,
    "hat_top": 136,
    "hat_brim": (292, 328),
    "ear_dx": 78,
    "feet": ((188, 868, 274, 964), (292, 868, 376, 964)),
    "pack": (92, 458, 508, 808),
    "strap": ((204, 552), (196, 630), (236, 704)),
}
BOY = {
    "cx": 284,
    "neck": (284, 522, 34, 26),
    "torso": (176, 536, 400, 748),
    "sleeve_l": (118, 552, 214, 720),
    "sleeve_r": (354, 552, 456, 720),
    "cuff_l": (136, 688, 194, 736),
    "cuff_r": (386, 688, 444, 736),
    "shorts": (190, 728, 378, 818),
    "hand_boxes": ((120, 680, 210, 770), (360, 680, 445, 770)),
    "leg_y": 808,
    "collar": (284, 544, 36, 22),
    "hat_rx": 108,
    "hat_top": 140,
    "hat_brim": (296, 328),
    "ear_dx": 72,
    "feet": ((170, 868, 270, 964), (300, 868, 391, 964)),
    "pack": (100, 468, 500, 800),
    "strap": ((208, 556), (200, 636), (240, 710)),
}


def blank(scale=1):
    return Image.new("RGBA", (W * scale, H * scale), (0, 0, 0, 0))


def up(box):
    return tuple(int(v * S) for v in box)


def load_body(base):
    return Image.open(os.path.join(LAYERS, f"{base}_body_outfit-explorer.webp")).convert("RGBA")


def skin_mask(arr):
    r = arr[:, :, 0].astype(np.int16)
    g = arr[:, :, 1].astype(np.int16)
    b = arr[:, :, 2].astype(np.int16)
    al = arr[:, :, 3]
    white = (r > 232) & (g > 220) & (b > 205)
    return (al > 160) & (r > 200) & (g > 150) & (b > 120) & (b < 215) & (r > b + 18) & (g < r + 8) & ~white


def dilate_bool(mask, radius):
    im = Image.fromarray((mask.astype(np.uint8) * 255))
    size = radius * 2 + 1
    im = im.filter(ImageFilter.MaxFilter(size))
    return np.array(im) > 0


def extract_parts(body, spec):
    arr = np.array(body)
    skin = skin_mask(arr)
    al = arr[:, :, 3] > 40
    hand = np.zeros(skin.shape, dtype=bool)
    for x0, y0, x1, y1 in spec["hand_boxes"]:
        hand[y0:y1, x0:x1] = True
    hands = dilate_bool(skin & hand, 3) & al & hand_pad(hand, 8)
    legs = np.zeros(skin.shape, dtype=bool)
    legs[spec["leg_y"] :, :] = True
    legs &= al
    nx, ny, nrx, nry = spec["neck"]
    neck = skin.copy()
    yy, xx = np.ogrid[: H, : W]
    neck &= ((xx - nx) ** 2) / (nrx ** 2) + ((yy - ny) ** 2) / (nry ** 2) <= 1.15
    neck = dilate_bool(neck, 2) & al
    return hands, legs, neck


def hand_pad(hand, pad):
    im = Image.fromarray((hand.astype(np.uint8) * 255))
    im = im.filter(ImageFilter.MaxFilter(pad * 2 + 1))
    return np.array(im) > 0


def paste_mask(base_img, mask):
    out = blank()
    src = np.array(base_img)
    dst = np.array(out)
    sel = mask & (src[:, :, 3] > 0)
    dst[sel] = src[sel]
    return Image.fromarray(dst)


def draw_ellipse(mask, box, fill=255):
    ImageDraw.Draw(mask).ellipse(up(box), fill=fill)


def draw_round_rect(mask, box, radius):
    d = ImageDraw.Draw(mask)
    d.rounded_rectangle(up(box), radius=radius * S, fill=255)


def shade(mask, base_rgb, shadow_rgb, highlight_rgb, light=1.0):
    m = np.array(mask).astype(np.float32) / 255.0
    h, w = m.shape
    ys = np.linspace(0, 1, h)[:, None]
    xs = np.linspace(0, 1, w)[None, :]
    lit = np.clip(light - ys * 0.62 - xs * 0.28, 0, 1)
    img = np.zeros((h, w, 4), np.float32)
    for i in range(3):
        col = shadow_rgb[i] + (base_rgb[i] - shadow_rgb[i]) * np.clip(lit * 1.35, 0, 1)
        spark = np.clip((lit - 0.78) * 4.2, 0, 1)
        col = col + (highlight_rgb[i] - col) * spark
        img[:, :, i] = col
    img[:, :, 3] = m * 255
    return Image.fromarray(img.astype(np.uint8))


def outline_from(mask, width=11):
    dil = mask.filter(ImageFilter.MaxFilter(width))
    edge = Image.fromarray(np.clip(np.array(dil).astype(np.int16) - np.array(mask).astype(np.int16), 0, 255).astype(np.uint8))
    edge = edge.filter(ImageFilter.GaussianBlur(0.6))
    layer = Image.new("RGBA", mask.size, OUTLINE)
    layer.putalpha(edge)
    return layer


def down(im):
    return im.resize((W, H), Image.Resampling.LANCZOS)


def composite_outfit(base, spec, kind):
    body = load_body(base)
    hands, legs, neck = extract_parts(body, spec)
    mask = Image.new("L", (W * S, H * S), 0)
    draw_round_rect(mask, spec["torso"], 46)
    draw_ellipse(mask, spec["sleeve_l"])
    draw_ellipse(mask, spec["sleeve_r"])
    draw_ellipse(mask, spec["cuff_l"])
    draw_ellipse(mask, spec["cuff_r"])
    if kind == "girl":
        draw_round_rect(mask, spec["skirt"], 18)
    else:
        draw_round_rect(mask, spec["shorts"], 28)
        cx = spec["cx"]
        d = ImageDraw.Draw(mask)
        x0, y0, x1, y1 = spec["shorts"]
        gap_top = y1 - 36
        d.polygon(
            [
                ((cx - 10) * S, y1 * S),
                ((cx + 10) * S, y1 * S),
                ((cx + 4) * S, gap_top * S),
                ((cx - 4) * S, gap_top * S),
            ],
            fill=0,
        )
    # Neckline opening.
    nx, ny, nrx, nry = spec["collar"]
    ImageDraw.Draw(mask).ellipse(up((nx - nrx, ny - nry, nx + nrx, ny + nry)), fill=0)

    if kind == "girl":
        base_c, shadow_c, hi_c = (142, 206, 245), (78, 158, 214), (232, 248, 255)
    else:
        base_c, shadow_c, hi_c = (142, 206, 245), (78, 158, 214), (232, 248, 255)
    clothes = shade(mask, base_c, shadow_c, hi_c)
    clothes = Image.alpha_composite(outline_from(mask, 13), clothes)

    # Ribbed cuffs and hem.
    rib = Image.new("RGBA", mask.size, (0, 0, 0, 0))
    rd = ImageDraw.Draw(rib)
    rib_color = (92, 168, 214, 180)
    for box in (spec["cuff_l"], spec["cuff_r"]):
        x0, y0, x1, y1 = box
        for i, y in enumerate(range(y0 + 4, y1 - 2, 6)):
            rd.arc(up((x0 + 2, y, x1 - 2, y + 10)), 200, 340, fill=rib_color, width=3 * S // 2)
    hx0, hy0, hx1, hy1 = spec["torso"]
    for y in range(hy1 - 28, hy1 - 4, 6):
        rd.line([(hx0 + 18) * S, y * S, (hx1 - 18) * S, y * S], fill=(255, 255, 255, 90), width=2 * S)
    clothes = Image.alpha_composite(clothes, clip_alpha(rib, mask))

    # Cloud prints and a smiling cloud pocket.
    dec = Image.new("RGBA", mask.size, (0, 0, 0, 0))
    dd = ImageDraw.Draw(dec)
    clouds = [
        (spec["cx"] - 70, 600, 34, 18),
        (spec["cx"] + 36, 640, 30, 16),
        (spec["cx"] - 20, 675, 26, 14),
    ]
    for cx, cy, rx, ry in clouds:
        puff(dd, cx, cy, rx, ry, (255, 255, 255, 230))
    px, py = spec["cx"], 700
    puff(dd, px, py, 46, 28, (255, 255, 255, 245))
    # Pocket smile and eyes.
    dd.ellipse(up((px - 22, py - 8, px - 10, py + 4)), fill=(18, 22, 37, 255))
    dd.ellipse(up((px + 10, py - 8, px + 22, py + 4)), fill=(18, 22, 37, 255))
    dd.arc(up((px - 16, py + 2, px + 16, py + 22)), 20, 160, fill=(18, 22, 37, 255), width=3 * S)
    dd.ellipse(up((px - 28, py + 4, px - 16, py + 14)), fill=(255, 170, 190, 180))
    dd.ellipse(up((px + 16, py + 4, px + 28, py + 14)), fill=(255, 170, 190, 180))
    # Drawstrings.
    col = spec["collar"]
    for side in (-1, 1):
        x = col[0] + side * 16
        dd.line(
            [(x * S, (col[1] + 8) * S), ((x + side * 10) * S, (col[1] + 70) * S)],
            fill=(252, 83, 141, 255),
            width=3 * S,
        )
        dd.ellipse(up((x + side * 10 - 5, col[1] + 66, x + side * 10 + 5, col[1] + 78)), fill=(255, 214, 120, 255))
    clothes = Image.alpha_composite(clothes, clip_alpha(dec, mask))

    if kind == "girl":
        skirt_m = Image.new("L", mask.size, 0)
        draw_round_rect(skirt_m, spec["skirt"], 16)
        # Keep the skirt below the hoodie hem so the hem reads as a layer.
        ImageDraw.Draw(skirt_m).rectangle(up((0, 0, W, spec["torso"][3] - 18)), fill=0)
        skirt = shade(skirt_m, (255, 143, 186), (230, 90, 140), (255, 214, 230))
        # Pleats.
        pleat = Image.new("RGBA", mask.size, (0, 0, 0, 0))
        pd = ImageDraw.Draw(pleat)
        x0, y0, x1, y1 = spec["skirt"]
        bands = 7
        for i in range(bands):
            xa = x0 + (x1 - x0) * i / bands
            xb = x0 + (x1 - x0) * (i + 1) / bands
            if i % 2 == 0:
                pd.polygon(
                    [(xa * S, (y0 + 8) * S), (xb * S, (y0 + 8) * S), ((xb - 4) * S, y1 * S), ((xa + 4) * S, y1 * S)],
                    fill=(255, 255, 255, 55),
                )
        skirt = Image.alpha_composite(skirt, clip_alpha(pleat, skirt_m))
        skirt = Image.alpha_composite(outline_from(skirt_m, 11), skirt)
        clothes = Image.alpha_composite(clothes, skirt)
    else:
        shorts_m = Image.new("L", mask.size, 0)
        draw_round_rect(shorts_m, spec["shorts"], 26)
        ImageDraw.Draw(shorts_m).rectangle(up((0, 0, W, spec["torso"][3] - 16)), fill=0)
        cx = spec["cx"]
        x0, y0, x1, y1 = spec["shorts"]
        ImageDraw.Draw(shorts_m).polygon(
            [
                ((cx - 12) * S, y1 * S + 8),
                ((cx + 12) * S, y1 * S + 8),
                ((cx + 5) * S, (y1 - 34) * S),
                ((cx - 5) * S, (y1 - 34) * S),
            ],
            fill=0,
        )
        shorts = shade(shorts_m, (126, 214, 186), (70, 168, 140), (214, 255, 236))
        shorts = Image.alpha_composite(outline_from(shorts_m, 11), shorts)
        clothes = Image.alpha_composite(clothes, shorts)

    fitted = down(clothes)
    # Opaque skin fills the neckline so the pack behind the body cannot show through.
    nx, ny, nrx, nry = spec["collar"]
    neck_fill = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ImageDraw.Draw(neck_fill).ellipse((nx - nrx - 6, ny - nry - 8, nx + nrx + 6, ny + nry + 10), fill=SKIN)
    ImageDraw.Draw(neck_fill).ellipse((nx - nrx + 4, ny - 2, nx + nrx - 4, ny + nry + 4), fill=SKIN_SHADOW)
    # Exact painted limbs sit on top of the new clothes.
    limb = Image.alpha_composite(paste_mask(body, legs), neck_fill)
    limb = Image.alpha_composite(limb, paste_mask(body, neck))
    fitted = Image.alpha_composite(limb, fitted)
    fitted = Image.alpha_composite(fitted, paste_mask(body, hands))
    # Drop any fringe outside the safe outfit box.
    safe = (61, 490, 498, 886) if kind == "girl" else (81, 505, 490, 886)
    return clip_box(fitted, safe)


def puff(draw, cx, cy, rx, ry, fill):
    draw.ellipse(up((cx - rx, cy - ry // 2, cx - rx // 3, cy + ry)), fill=fill)
    draw.ellipse(up((cx - rx // 2, cy - ry, cx + rx // 2, cy + ry // 2)), fill=fill)
    draw.ellipse(up((cx + rx // 5, cy - ry // 2, cx + rx, cy + ry)), fill=fill)


def clip_alpha(detail, mask):
    d = np.array(detail)
    m = np.array(mask).astype(np.uint16)
    d[:, :, 3] = (d[:, :, 3].astype(np.uint16) * m // 255).astype(np.uint8)
    return Image.fromarray(d)


def clip_box(im, box):
    arr = np.array(im)
    x0, y0, x1, y1 = box
    if y0 > 0:
        arr[:y0, :, 3] = 0
    if y1 < H:
        arr[y1:, :, 3] = 0
    if x0 > 0:
        arr[:, :x0, 3] = 0
    if x1 < W:
        arr[:, x1:, 3] = 0
    return Image.fromarray(arr)


def split_head(base):
    src = Image.open(os.path.join(LAYERS, f"{base}_head_hat-none.webp")).convert("RGBA")
    arr = np.array(src)
    r = arr[:, :, 0].astype(np.int16)
    g = arr[:, :, 1].astype(np.int16)
    b = arr[:, :, 2].astype(np.int16)
    al = arr[:, :, 3]
    opaque = al > 30
    white = (r > 236) & (g > 226) & (b > 210)
    skin = (al > 140) & (r > 200) & (g > 155) & (b > 125) & (b < 220) & (r > b + 15) & (g < r + 12) & ~white
    # Largest skin blob is the face, plus ears if they connect.
    face = largest_component(skin)
    ys, xs = np.where(face)
    if len(xs) == 0:
        raise SystemExit(f"no face found for {base}")
    cx, cy = int(np.median(xs)), int(np.median(ys))
    # Expand to a skull ellipse but do not swallow brown hair (bangs stay in the mask).
    rad_x = max(90, int((xs.max() - xs.min()) * 0.42))
    rad_y = max(80, int((ys.max() - ys.min()) * 0.46))
    yy, xx = np.ogrid[:H, :W]
    ellipse = ((xx - cx) ** 2) / (rad_x ** 2) + ((yy - cy) ** 2) / (rad_y ** 2) <= 1
    brown = opaque & (r > 60) & (r < 200) & (g < 150) & (b < 120) & (r > g + 12) & (g + 5 > b) & ~skin
    # Eyes, brows, mouth, blush, and face outline live inside the ellipse and are not hair.
    features = ellipse & opaque & ~brown
    face_keep = (face | features) & opaque
    # Pull in the dark face outline, but stop at hair.
    face_keep = (dilate_bool(face_keep, 2) & opaque & ~brown) | face_keep
    # Ears sometimes detach. Keep nearby skin blobs beside the face.
    ears = skin & ~face
    ear_labels = label(ears)
    for lab in range(1, ear_labels.max() + 1):
        blob = ear_labels == lab
        by, bx = np.where(blob)
        if len(bx) < 40:
            continue
        bcx, bcy = int(np.median(bx)), int(np.median(by))
        if abs(bcy - cy) < 80 and abs(bcx - cx) < rad_x + 70:
            face_keep |= blob
    # Bangs, hair shine, and chin wisps are not part of the face. Eyes stay.
    dark = opaque & (r < 96) & (g < 90) & (b < 110)
    yy = np.arange(H)[:, None]
    forehead = dark & (yy < 352)
    chin_wisps = dark & (yy > 498)
    brown_on_face = brown & face_keep & (yy < 360)
    move = face_keep & (forehead | chin_wisps | brown_on_face)
    face_keep = face_keep & ~move
    hair = (opaque & ~face_keep) | move
    head = arr.copy()
    head[~face_keep, 3] = 0
    # Hair mask: white RGB, original alpha, soft edge.
    mask = np.zeros_like(arr)
    mask[:, :, 0] = 255
    mask[:, :, 1] = 255
    mask[:, :, 2] = 255
    mask[:, :, 3] = np.where(hair, np.maximum(al, np.where(move, 255, 0)), 0)
    return Image.fromarray(head), Image.fromarray(mask), (cx, cy)


def largest_component(mask):
    labels = label(mask)
    if labels.max() == 0:
        return mask
    counts = np.bincount(labels.ravel())
    counts[0] = 0
    return labels == int(counts.argmax())


def label(mask):
    h, w = mask.shape
    labels = np.zeros((h, w), np.int32)
    current = 0
    parent = [0]
    # Two-pass union-find, local 4-connect.
    for y in range(h):
        row = mask[y]
        for x in range(w):
            if not row[x]:
                continue
            left = labels[y, x - 1] if x else 0
            up = labels[y - 1, x] if y else 0
            if left and up and left != up:
                labels[y, x] = min(find(parent, left), find(parent, up))
                union(parent, left, up)
            elif left or up:
                labels[y, x] = left or up
            else:
                current += 1
                parent.append(current)
                labels[y, x] = current
    if current == 0:
        return labels
    for i in range(1, current + 1):
        find(parent, i)
    flat = labels.ravel()
    nz = flat > 0
    flat[nz] = np.fromiter((parent[v] for v in flat[nz]), dtype=np.int32, count=int(nz.sum()))
    return labels


def find(parent, i):
    root = i
    while parent[root] != root:
        root = parent[root]
    while parent[i] != root:
        nxt = parent[i]
        parent[i] = root
        i = nxt
    return root


def union(parent, a, b):
    ra, rb = find(parent, a), find(parent, b)
    if ra == rb:
        return
    if ra < rb:
        parent[rb] = ra
    else:
        parent[ra] = rb


def paint_hat(spec, face_center):
    cx = face_center[0]
    mask = Image.new("L", (W * S, H * S), 0)
    top = spec["hat_top"]
    brim0, brim1 = spec["hat_brim"]
    rx = spec["hat_rx"]
    # Dome sits on the crown. Brim stops at y=318 so eyes (y>=375) stay clear.
    ImageDraw.Draw(mask).ellipse(up((cx - rx, top, cx + rx, brim0 + 20)), fill=255)
    ImageDraw.Draw(mask).rectangle(up((cx - rx + 8, brim0, cx + rx - 8, brim1)), fill=255)
    ImageDraw.Draw(mask).rounded_rectangle(up((cx - rx - 4, brim0 - 6, cx + rx + 4, brim1)), radius=18 * S, fill=255)
    hat = shade(mask, (247, 182, 210), (214, 112, 158), (255, 236, 246))
    knit = Image.new("RGBA", mask.size, (0, 0, 0, 0))
    kd = ImageDraw.Draw(knit)
    for y in range(top + 16, brim0, 9):
        pts = []
        for x in range(cx - rx + 10, cx + rx - 10, 4):
            yy = y + int(3 * np.sin((x + y) / 10))
            pts.append((x * S, yy * S))
        if len(pts) > 1:
            kd.line(pts, fill=(255, 255, 255, 70), width=2 * S)
    for y in range(brim0 + 4, brim1 - 2, 6):
        kd.line([((cx - rx) * S), y * S, ((cx + rx) * S), y * S], fill=(255, 255, 255, 80), width=2 * S)
    hat = Image.alpha_composite(hat, clip_alpha(knit, mask))
    hat = Image.alpha_composite(outline_from(mask, 13), hat)

    # Bunny ears, tilted out, above the dome.
    ears = Image.new("RGBA", mask.size, (0, 0, 0, 0))
    for side in (-1, 1):
        ear = Image.new("RGBA", (90 * S, 170 * S), (0, 0, 0, 0))
        ed = ImageDraw.Draw(ear)
        ed.ellipse((6 * S, 4 * S, 84 * S, 160 * S), fill=OUTLINE)
        ed.ellipse((12 * S, 10 * S, 78 * S, 152 * S), fill=(255, 150, 190, 255))
        ed.ellipse((28 * S, 28 * S, 64 * S, 130 * S), fill=(255, 228, 238, 255))
        # Inner highlight.
        ed.ellipse((34 * S, 40 * S, 52 * S, 70 * S), fill=(255, 255, 255, 140))
        ear = ear.rotate(side * -16, resample=Image.Resampling.BICUBIC, expand=True)
        ex = int(cx * S + side * spec["ear_dx"] * S - ear.size[0] / 2)
        ey = int(62 * S)
        ears.alpha_composite(ear, (ex, ey))
    # Bow at the brim.
    bow = Image.new("RGBA", mask.size, (0, 0, 0, 0))
    bd = ImageDraw.Draw(bow)
    bx, by = cx + rx - 36, brim0 + 8
    bd.ellipse(up((bx - 16, by - 10, bx, by + 10)), fill=(252, 83, 141, 255))
    bd.ellipse(up((bx, by - 10, bx + 16, by + 10)), fill=(252, 83, 141, 255))
    bd.ellipse(up((bx - 5, by - 5, bx + 5, by + 5)), fill=(255, 214, 120, 255))
    hat = Image.alpha_composite(hat, ears)
    hat = Image.alpha_composite(hat, bow)
    fitted = down(hat)
    # Hard rule: brim never crosses the eyes.
    arr = np.array(fitted)
    arr[331:, :, 3] = 0
    arr[:60, :, 3] = 0
    return Image.fromarray(arr)


def paint_clogs(spec):
    mask_all = Image.new("L", (W * S, H * S), 0)
    dec = Image.new("RGBA", mask_all.size, (0, 0, 0, 0))
    dd = ImageDraw.Draw(dec)
    for box in spec["feet"]:
        x0, y0, x1, y1 = box
        # Chunky upper.
        upper = (x0 + 2, y0 + 6, x1 - 2, y1 - 22)
        sole = (x0 - 2, y1 - 34, x1 + 2, y1)
        draw_round_rect(mask_all, upper, 22)
        draw_round_rect(mask_all, sole, 16)
        # Strap across the instep.
        ImageDraw.Draw(mask_all).rounded_rectangle(
            up((x0 + 8, y0 + 28, x1 - 8, y0 + 48)),
            radius=8 * S,
            fill=255,
        )
    clogs = shade(mask_all, (255, 206, 92), (230, 150, 48), (255, 244, 200))
    clogs = Image.alpha_composite(outline_from(mask_all, 13), clogs)
    # Sole cream band and flower, per foot.
    soles = Image.new("L", mask_all.size, 0)
    for box in spec["feet"]:
        x0, y0, x1, y1 = box
        draw_round_rect(soles, (x0 - 2, y1 - 30, x1 + 2, y1), 14)
        cx, cy = (x0 + x1) // 2, y0 + 38
        # Flower.
        for ang in range(0, 360, 60):
            rad = np.deg2rad(ang)
            fx = cx + int(np.cos(rad) * 10)
            fy = cy + int(np.sin(rad) * 7)
            dd.ellipse(up((fx - 6, fy - 5, fx + 6, fy + 5)), fill=(252, 83, 141, 255))
        dd.ellipse(up((cx - 5, cy - 5, cx + 5, cy + 5)), fill=(255, 244, 180, 255))
        # Stitch.
        dd.arc(up((x0 + 8, y0 + 14, x1 - 8, y1 - 28)), 200, 340, fill=(18, 22, 37, 160), width=2 * S)
    sole_img = shade(soles, (255, 248, 236), (214, 196, 170), (255, 255, 255))
    clogs = Image.alpha_composite(clogs, sole_img)
    clogs = Image.alpha_composite(clogs, dec)
    fitted = down(clogs)
    x0 = min(b[0] for b in spec["feet"]) - 4
    x1 = max(b[2] for b in spec["feet"]) + 4
    y0 = min(b[1] for b in spec["feet"]) - 2
    y1 = max(b[3] for b in spec["feet"]) + 2
    return clip_box(fitted, (x0, y0, x1, y1))


def paint_pack(spec):
    x0, y0, x1, y1 = spec["pack"]
    mask = Image.new("L", (W * S, H * S), 0)
    # Wider top corners so the pack peeks past puffy sleeves.
    top = (x0, y0, x1, y0 + 150)
    body = (x0 + 18, y0 + 70, x1 - 18, y1)
    draw_round_rect(mask, body, 48)
    draw_round_rect(mask, top, 42)
    # Side pockets.
    draw_round_rect(mask, (x0 + 8, y0 + 200, x0 + 70, y1 - 40), 20)
    draw_round_rect(mask, (x1 - 70, y0 + 200, x1 - 8, y1 - 40), 20)
    pack = shade(mask, (255, 143, 186), (214, 92, 140), (255, 226, 238), light=1.05)
    pack = Image.alpha_composite(outline_from(mask, 13), pack)
    dec = Image.new("RGBA", mask.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(dec)
    cx = (x0 + x1) // 2
    # Flap.
    d.rounded_rectangle(up((x0 + 36, y0 + 36, x1 - 36, y0 + 168)), radius=28 * S, fill=(255, 170, 200, 255))
    d.arc(up((x0 + 50, y0 + 120, x1 - 50, y0 + 200)), 10, 170, fill=OUTLINE, width=3 * S)
    # Candy emblem.
    d.ellipse(up((cx - 28, y0 + 78, cx + 28, y0 + 134)), fill=(255, 255, 255, 255))
    d.pieslice(up((cx - 22, y0 + 84, cx + 22, y0 + 128)), 200, 20, fill=(252, 83, 141, 255))
    d.ellipse(up((cx - 8, y0 + 96, cx + 8, y0 + 116)), fill=(255, 255, 255, 255))
    # Bow wings of the wrapper.
    d.polygon(
        [((cx - 54) * S, (y0 + 106) * S), ((cx - 24) * S, (y0 + 90) * S), ((cx - 24) * S, (y0 + 122) * S)],
        fill=(255, 255, 255, 255),
    )
    d.polygon(
        [((cx + 54) * S, (y0 + 106) * S), ((cx + 24) * S, (y0 + 90) * S), ((cx + 24) * S, (y0 + 122) * S)],
        fill=(255, 255, 255, 255),
    )
    # Face on the lower pocket.
    fy = y0 + 230
    d.rounded_rectangle(up((cx - 70, fy - 20, cx + 70, y1 - 48)), radius=22 * S, fill=(255, 186, 210, 255))
    d.ellipse(up((cx - 36, fy + 10, cx - 14, fy + 34)), fill=OUTLINE)
    d.ellipse(up((cx + 14, fy + 10, cx + 36, fy + 34)), fill=OUTLINE)
    d.ellipse(up((cx - 30, fy + 14, cx - 22, fy + 22)), fill=(255, 255, 255, 255))
    d.ellipse(up((cx + 20, fy + 14, cx + 28, fy + 22)), fill=(255, 255, 255, 255))
    d.arc(up((cx - 18, fy + 30, cx + 18, fy + 58)), 20, 160, fill=OUTLINE, width=3 * S)
    d.ellipse(up((cx - 58, fy + 24, cx - 42, fy + 38)), fill=(255, 150, 180, 200))
    d.ellipse(up((cx + 42, fy + 24, cx + 58, fy + 38)), fill=(255, 150, 180, 200))
    # Handle.
    d.arc(up((cx - 28, y0 - 8, cx + 28, y0 + 48)), 200, 340, fill=OUTLINE, width=8 * S)
    d.arc(up((cx - 22, y0 - 2, cx + 22, y0 + 42)), 200, 340, fill=(255, 170, 200, 255), width=4 * S)
    pack = Image.alpha_composite(pack, clip_alpha(dec, mask))
    # Handle sits above the mask; composite it unclipped.
    handle = Image.new("RGBA", mask.size, (0, 0, 0, 0))
    hd = ImageDraw.Draw(handle)
    hd.arc(up((cx - 28, y0 - 6, cx + 28, y0 + 46)), 200, 340, fill=OUTLINE, width=10 * S)
    hd.arc(up((cx - 22, y0, cx + 22, y0 + 40)), 200, 340, fill=(255, 186, 210, 255), width=5 * S)
    pack = Image.alpha_composite(pack, handle)
    fitted = down(pack)
    return clip_box(fitted, (x0 - 8, y0 - 20, x1 + 8, y1 + 6))


def paint_straps(spec):
    canvas = blank(S)
    left = spec["strap"]
    cx = spec["cx"]
    right = tuple((2 * cx - x, y) for x, y in left)

    def stroke(points, radius, color):
        layer = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
        d = ImageDraw.Draw(layer)
        pts = bezier(points, 48)
        r = radius * S
        for x, y in pts:
            d.ellipse((x * S - r, y * S - r, x * S + r, y * S + r), fill=color)
        return layer

    for curve in (left, right):
        canvas = Image.alpha_composite(canvas, stroke(curve, 18, OUTLINE))
    for curve in (left, right):
        canvas = Image.alpha_composite(canvas, stroke(curve, 14, (255, 156, 196, 255)))
    # Highlight ridge and inset stitches.
    for curve in (left, right):
        highlight = tuple((x - 3, y - 2) for x, y in curve)
        canvas = Image.alpha_composite(canvas, stroke(highlight, 4, (255, 236, 246, 200)))
        pts = bezier(curve, 28)
        stitch = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
        d = ImageDraw.Draw(stitch)
        for i, (x, y) in enumerate(pts):
            if i % 3:
                continue
            d.line([(x * S, (y - 6) * S), (x * S, (y + 6) * S)], fill=(176, 60, 110, 220), width=2 * S)
        canvas = Image.alpha_composite(canvas, stitch)
    fitted = down(canvas)
    # Keep straps on the chest, below the chin.
    return clip_box(fitted, (170, 530, 420, 730))


def bezier(points, n):
    (x0, y0), (x1, y1), (x2, y2) = points
    out = []
    for i in range(n + 1):
        t = i / n
        x = (1 - t) ** 2 * x0 + 2 * (1 - t) * t * x1 + t ** 2 * x2
        y = (1 - t) ** 2 * y0 + 2 * (1 - t) * t * y1 + t ** 2 * y2
        out.append((x, y))
    return out


def icon_from(layer, path, pad=18):
    bb = layer.getbbox()
    if not bb:
        raise SystemExit(f"empty layer for {path}")
    crop = layer.crop(bb)
    side = 256
    canvas = Image.new("RGBA", (side, side), (0, 0, 0, 0))
    max_w, max_h = side - pad * 2, side - pad * 2
    scale = min(max_w / crop.width, max_h / crop.height)
    resized = crop.resize((max(1, int(crop.width * scale)), max(1, int(crop.height * scale))), Image.Resampling.LANCZOS)
    canvas.alpha_composite(resized, ((side - resized.width) // 2, (side - resized.height) // 2))
    canvas.save(path)


def tint(mask, rgb):
    arr = np.array(mask)
    arr[:, :, 0] = rgb[0]
    arr[:, :, 1] = rgb[1]
    arr[:, :, 2] = rgb[2]
    return Image.fromarray(arr)


def stack(layers):
    canvas = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    for im in layers:
        canvas.alpha_composite(im)
    return canvas


def save_webp(im, name):
    path = os.path.join(LAYERS, name)
    im.save(path, "WEBP", lossless=True, quality=100)
    if im.size != (W, H):
        raise SystemExit(f"{name} is {im.size}")
    return path


def contact_sheet(cells):
    # cells: list of (label, girl_img, boy_img) at full res. Render 0.5x grid plus a 1x pair.
    label_h = 36
    pad = 16
    half_w, half_h = 300, 500
    full_w, full_h = 420, 700
    rows = len(cells)
    width = pad * 3 + half_w * 2
    height = pad + (half_h + label_h + pad) * rows + label_h + full_h + pad
    # 1x strip is wider.
    width = max(width, pad * 3 + full_w * 2)
    sheet = Image.new("RGB", (width, height), (255, 248, 252))
    draw = ImageDraw.Draw(sheet)
    try:
        font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 18)
    except OSError:
        font = ImageFont.load_default()
    y = pad
    for label, girl, boy in cells:
        draw.text((pad, y), label, fill=(40, 24, 48), font=font)
        y += label_h
        for i, im in enumerate((girl, boy)):
            thumb = im.resize((half_w, half_h), Image.Resampling.LANCZOS)
            bg = Image.new("RGBA", thumb.size, (255, 255, 255, 255))
            bg.alpha_composite(thumb)
            sheet.paste(bg.convert("RGB"), (pad + i * (half_w + pad), y))
        y += half_h + pad
    draw.text((pad, y), "1× check — all four items, custom hair", fill=(40, 24, 48), font=font)
    y += label_h
    # Last cell is the all-four custom-hair composite; show it larger.
    _, g, b = cells[1]
    for i, im in enumerate((g, b)):
        thumb = im.resize((full_w, full_h), Image.Resampling.LANCZOS)
        bg = Image.new("RGBA", thumb.size, (255, 255, 255, 255))
        bg.alpha_composite(thumb)
        sheet.paste(bg.convert("RGB"), (pad + i * (full_w + pad), y))
    os.makedirs(os.path.dirname(CONTACT), exist_ok=True)
    sheet.save(CONTACT, "PNG")
    if os.path.getsize(CONTACT) < 10000:
        raise SystemExit("contact sheet too small")
    print("contact", CONTACT, sheet.size, os.path.getsize(CONTACT))


def audit(name, im, box, max_below=None):
    bb = im.getbbox()
    print(f"{name:40} bbox={bb}")
    if bb is None:
        raise SystemExit(f"{name} empty")
    if max_below is not None:
        arr = np.array(im)
        if arr[max_below:, :, 3].max() > 0:
            raise SystemExit(f"{name} paints below y={max_below}")
    arr = np.array(im)
    if arr[:, :, 3].max() == 0:
        raise SystemExit(f"{name} fully transparent")


def main():
    heads = {}
    hairs = {}
    centers = {}
    for base, style in (("girl", "waves"), ("boy", "short")):
        head, hair, center = split_head(base)
        heads[base] = head
        hairs[base] = hair
        centers[base] = center
        save_webp(head, f"{base}_head_base.webp")
        save_webp(hair, f"{base}_hairstyle_{style}.webp")
        audit(f"{base} head base", head, None)
        audit(f"{base} hair", hair, None)
        print(base, "face center", center)

    outfits = {}
    hats = {}
    shoes = {}
    packs = {}
    straps = {}
    for base, spec, kind in (("girl", GIRL, "girl"), ("boy", BOY, "boy")):
        outfit = composite_outfit(base, spec, kind)
        hat = paint_hat(spec, centers[base])
        clog = paint_clogs(spec)
        pack = paint_pack(spec)
        strap = paint_straps(spec)
        save_webp(outfit, f"{base}_body_outfit-cloud-hoodie.webp")
        save_webp(hat, f"{base}_head_hat-bunny.webp")
        save_webp(clog, f"{base}_shoes_shoes-clogs.webp")
        save_webp(pack, f"{base}_back_acc-pip-pack.webp")
        save_webp(strap, f"{base}_straps_acc-pip-pack.webp")
        audit(f"{base} hoodie", outfit, None)
        audit(f"{base} bunny", hat, None, max_below=331)
        audit(f"{base} clogs", clog, None)
        audit(f"{base} pack", pack, None)
        audit(f"{base} straps", strap, None)
        outfits[base] = outfit
        hats[base] = hat
        shoes[base] = clog
        packs[base] = pack
        straps[base] = strap

    icon_from(outfits["girl"], os.path.join(SPRITES, "outfit-cloud-hoodie.png"))
    icon_from(hats["girl"], os.path.join(SPRITES, "hat-bunny.png"))
    icon_from(shoes["girl"], os.path.join(SPRITES, "shoes-clogs.png"))
    icon_from(packs["girl"], os.path.join(SPRITES, "acc-pip-pack.png"))
    icon_from(tint(hairs["girl"], (107, 63, 36)), os.path.join(SPRITES, "hair-waves.png"))
    icon_from(tint(hairs["boy"], (107, 63, 36)), os.path.join(SPRITES, "hair-short.png"))
    for name, rgb in {
        "brown": (107, 63, 36),
        "black": (28, 20, 18),
        "dark-brown": (61, 36, 22),
        "light-brown": (163, 107, 60),
        "auburn": (138, 58, 28),
        "blonde": (226, 184, 90),
        "pink": (255, 126, 182),
        "mint": (126, 224, 184),
        "lilac": (201, 164, 255),
        "sky": (126, 200, 255),
        "lemon": (243, 211, 90),
    }.items():
        swatch = Image.new("RGBA", (256, 256), (0, 0, 0, 0))
        ImageDraw.Draw(swatch).ellipse((28, 28, 228, 228), fill=rgb + (255,), outline=OUTLINE, width=8)
        swatch.save(os.path.join(SPRITES, f"color-{name}.png"))

    explorer = {b: Image.open(os.path.join(LAYERS, f"{b}_body_outfit-explorer.webp")).convert("RGBA") for b in ("girl", "boy")}
    sneakers = {b: Image.open(os.path.join(LAYERS, f"{b}_shoes_shoes-sneakers.webp")).convert("RGBA") for b in ("girl", "boy")}
    painted = {b: Image.open(os.path.join(LAYERS, f"{b}_head_hat-none.webp")).convert("RGBA") for b in ("girl", "boy")}
    brown = (107, 63, 36)
    pink = (255, 126, 182)

    def figure(base, outfit, shoe, head_mode, pack=False, hat=False, hair_rgb=brown):
        layers = []
        if pack:
            layers.append(packs[base])
        layers.append(outfits[base] if outfit == "hoodie" else explorer[base])
        layers.append(shoes[base] if shoe == "clogs" else sneakers[base])
        if pack:
            layers.append(straps[base])
        if head_mode == "painted":
            layers.append(painted[base])
        else:
            layers.append(heads[base])
            layers.append(tint(hairs[base], hair_rgb))
        if hat:
            layers.append(hats[base])
        return stack(layers)

    cells = []
    for base in ("girl", "boy"):
        pass
    girls = []
    boys = []
    specs = [
        ("0.5×  Default hair · cloud hoodie · bunny · clogs · Pip Pack", "hoodie", "clogs", "split", True, True, brown),
        ("0.5×  Custom pink hair · cloud hoodie · bunny · clogs · Pip Pack", "hoodie", "clogs", "split", True, True, pink),
        ("0.5×  Default painted hair · explorer · sneakers · Pip Pack", "explorer", "sneakers", "painted", True, False, brown),
        ("0.5×  Default hair · cloud hoodie · clogs · Pip Pack (no hat)", "hoodie", "clogs", "split", True, False, brown),
    ]
    cells = []
    for label, outfit, shoe, head_mode, pack, hat, color in specs:
        cells.append((
            label,
            figure("girl", outfit, shoe, head_mode, pack, hat, color),
            figure("boy", outfit, shoe, head_mode, pack, hat, color),
        ))
    contact_sheet(cells)
    print("done")


if __name__ == "__main__":
    main()
