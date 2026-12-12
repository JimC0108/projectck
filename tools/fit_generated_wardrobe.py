#!/usr/bin/env python3
"""Fit the painted cel-shaded wardrobe pieces onto both 600x1000 bases.

Source art is isolated on magenta. Hands, neck, and lower legs stay the
original painted explorer pixels so shoes and hand items still line up.
"""
from __future__ import annotations

import os
from PIL import Image, ImageDraw, ImageFilter
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LAYERS = os.path.join(ROOT, "src", "art", "layers")
SPRITES = os.path.join(ROOT, "src", "art", "sprites")
ART = os.path.join(ROOT, "tools", "wardrobe-src")
CONTACT = os.environ.get(
    "CONTACT_PATH",
    "/cursor/stores/bc-c66f9b72-25b7-47d9-9e56-0c7b86771a58/media/candy-math-wardrobe-contact.png",
)
W, H = 600, 1000
OUTLINE = (42, 36, 58, 255)
SKIN = (254, 223, 195, 255)

GIRL = {
    "hands": ((158, 718), (408, 718)),
    "hand_boxes": ((110, 675, 205, 765), (365, 675, 455, 765)),
    "leg_y": 798,
    "feet": ((186, 864, 278, 964), (294, 864, 382, 964)),
    "face_x": 292,
    "hat_w": 268,
    "hat_bottom": 326,
    "cx": 283,
}
BOY = {
    "hands": ((164, 724), (400, 724)),
    "hand_boxes": ((120, 680, 210, 770), (355, 680, 450, 770)),
    "leg_y": 806,
    "feet": ((166, 864, 274, 964), (300, 864, 396, 964)),
    "face_x": 287,
    "hat_w": 248,
    "hat_bottom": 326,
    "cx": 284,
}


def chroma(path):
    im = Image.open(path).convert("RGB")
    arr = np.array(im).astype(np.int16)
    r, g, b = arr[:, :, 0], arr[:, :, 1], arr[:, :, 2]
    corners = np.stack([arr[1, 1], arr[1, -2], arr[-2, 1], arr[-2, -2]]).astype(np.float32).mean(axis=0)
    dist = np.linalg.norm(arr.astype(np.float32) - corners, axis=2)
    bg = ((g < 60) & (r > 160) & (b > 70) & ((r - g) > 90)) | (dist < 36)
    alpha = np.where(bg, 0, 255).astype(np.uint8)
    soft = (dist >= 36) & (dist < 58) & (g < 90) & ((r - g) > 60)
    alpha = np.where(soft, np.clip((dist - 36) / 22 * 255, 0, 255).astype(np.uint8), alpha)
    rgba = np.dstack([arr.astype(np.uint8), alpha])
    # Drop magenta fringe on the silhouette edge.
    fringe = (alpha > 0) & (g < 90) & (r > 170) & ((r - g) > 70)
    rgba[fringe, 3] = 0
    out = Image.fromarray(rgba, "RGBA")
    bb = out.getbbox()
    return out.crop(bb) if bb else out


def trim(im):
    bb = im.getbbox()
    return im.crop(bb) if bb else im


def paste_fit(canvas, sprite, box, anchor="bottom"):
    x0, y0, x1, y1 = box
    tw, th = max(1, x1 - x0), max(1, y1 - y0)
    scale = min(tw / sprite.width, th / sprite.height)
    nw, nh = max(1, int(sprite.width * scale)), max(1, int(sprite.height * scale))
    sprite = sprite.resize((nw, nh), Image.Resampling.LANCZOS)
    if anchor == "bottom":
        x = x0 + (tw - nw) // 2
        y = y1 - nh
    elif anchor == "center":
        x = x0 + (tw - nw) // 2
        y = y0 + (th - nh) // 2
    else:
        x, y = x0, y0
    canvas.alpha_composite(sprite, (int(x), int(y)))
    return sprite


def skin_mask(arr):
    r = arr[:, :, 0].astype(np.int16)
    g = arr[:, :, 1].astype(np.int16)
    b = arr[:, :, 2].astype(np.int16)
    al = arr[:, :, 3]
    white = (r > 232) & (g > 220) & (b > 205)
    return (al > 160) & (r > 200) & (g > 150) & (b > 120) & (b < 215) & (r > b + 18) & (g < r + 8) & ~white


def dilate(mask, radius):
    im = Image.fromarray((mask.astype(np.uint8) * 255))
    im = im.filter(ImageFilter.MaxFilter(radius * 2 + 1))
    return np.array(im) > 0


def grab(body, mask):
    src = np.array(body)
    dst = np.zeros_like(src)
    sel = mask & (src[:, :, 3] > 0)
    dst[sel] = src[sel]
    return Image.fromarray(dst)


def hands_and_legs(base, spec):
    body = Image.open(os.path.join(LAYERS, f"{base}_body_outfit-explorer.webp")).convert("RGBA")
    arr = np.array(body)
    skin = skin_mask(arr)
    al = arr[:, :, 3] > 30
    hand = np.zeros(al.shape, bool)
    for x0, y0, x1, y1 in spec["hand_boxes"]:
        hand[y0:y1, x0:x1] = True
    hands = dilate(skin & hand, 3) & al
    # Keep the hand inside a padded box so sleeves are not copied.
    pad = np.zeros_like(hand)
    for x0, y0, x1, y1 in spec["hand_boxes"]:
        pad[y0:y1, x0:x1] = True
    hands &= pad
    legs = np.zeros(al.shape, bool)
    legs[spec["leg_y"]:, :] = al[spec["leg_y"]:, :]
    return body, grab(body, hands), grab(body, legs)


def cuff_points(sprite):
    arr = np.array(sprite)
    al = arr[:, :, 3] > 40
    ys, xs = np.where(al)
    med = np.median(xs)
    points = []
    for side in (xs < med - 10, xs > med + 10):
        sy, sx = ys[side], xs[side]
        band = sy >= np.percentile(sy, 72)
        points.append((float(np.median(sx[band])), float(np.median(sy[band]))))
    return points[0], points[1]


def place_outfit(sprite, spec):
    # Scale the garment to the body, then pull the long sleeves inward so
    # the rounded cuffs meet the painted hands instead of being sliced off.
    target_h = 340
    scale = target_h / sprite.height
    nw, nh = max(1, int(sprite.width * scale)), target_h
    fitted = sprite.resize((nw, nh), Image.Resampling.LANCZOS)
    cx = spec["cx"]
    ox = int(round(cx - nw / 2))
    oy = 808 - nh
    canvas = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    canvas.alpha_composite(fitted, (ox, oy))
    arr = np.array(canvas)
    alpha = arr[:, :, 3] > 20
    # Torso width is the skirt or shorts, not the sleeves.
    torso_rows = alpha[760:810]
    cols = np.where(torso_rows.any(axis=0))[0]
    if len(cols) < 10:
        cols = np.where(alpha.any(axis=0))[0]
    torso_l, torso_r = int(cols.min()), int(cols.max())
    left_hand, right_hand = spec["hands"]
    target_l = max(8, left_hand[0] - 34)
    target_r = min(W - 8, right_hand[0] + 34)
    out = np.zeros_like(arr)
    out[:, torso_l:torso_r + 1] = arr[:, torso_l:torso_r + 1]
    content = np.where(alpha.any(axis=0))[0]
    src_l, src_r = int(content.min()), int(content.max())

    def squeeze(src0, src1, dst0, dst1):
        if src1 - src0 < 4 or dst1 - dst0 < 4:
            return
        band = Image.fromarray(arr[:, src0:src1])
        band = band.resize((dst1 - dst0, H), Image.Resampling.LANCZOS)
        out[:, dst0:dst1] = np.array(band)

    squeeze(src_l, torso_l, target_l, torso_l)
    squeeze(torso_r, src_r + 1, torso_r, target_r)
    out[888:, :, 3] = 0
    return Image.fromarray(out)


def split_pair(sprite):
    arr = np.array(sprite)
    cols = (arr[:, :, 3] > 20).sum(axis=0)
    w = len(cols)
    mid = w // 2
    window = cols[mid - w // 6: mid + w // 6]
    gap = mid - w // 6 + int(np.argmin(window))
    left = trim(sprite.crop((0, 0, gap, sprite.height)))
    right = trim(sprite.crop((gap, 0, w, sprite.height)))
    return left, right


def place_shoes(pair, spec):
    left, right = split_pair(pair)
    canvas = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    paste_fit(canvas, left, spec["feet"][0])
    paste_fit(canvas, right, spec["feet"][1])
    arr = np.array(canvas)
    # Stay inside the shoe band.
    arr[:850, :, 3] = 0
    arr[970:, :, 3] = 0
    return Image.fromarray(arr)


def place_hat(hat, spec):
    scale = spec["hat_w"] / hat.width
    nw, nh = spec["hat_w"], max(1, int(hat.height * scale))
    fitted = hat.resize((nw, nh), Image.Resampling.LANCZOS)
    x = int(spec["face_x"] - nw / 2)
    y = int(spec["hat_bottom"] - nh)
    canvas = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    canvas.alpha_composite(fitted, (x, y))
    arr = np.array(canvas)
    arr[331:, :, 3] = 0
    arr[:52, :, 3] = 0
    return Image.fromarray(arr)


def place_pack(pack, outfit):
    # Wider than the outfit so the top corners peek past the sleeves.
    ob = outfit.getbbox() or (120, 500, 480, 820)
    width = int((ob[2] - ob[0]) * 1.18)
    width = int(np.clip(width, 380, 470))
    scale = width / pack.width
    nw, nh = width, max(1, int(pack.height * scale))
    # Don't let the pack become taller than the torso.
    if nh > 360:
        nh = 360
        nw = max(1, int(pack.width * (360 / pack.height)))
    fitted = pack.resize((nw, nh), Image.Resampling.LANCZOS)
    cx = (ob[0] + ob[2]) // 2
    x = int(cx - nw / 2)
    y = max(440, ob[1] - 36)
    canvas = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    canvas.alpha_composite(fitted, (x, y))
    return canvas


def paint_straps(spec, pack):
    # Match the pack's pink and use the same dark outline weight.
    cols = np.array(pack)
    pink = cols[(cols[:, :, 3] > 200) & (cols[:, :, 0] > 180) & (cols[:, :, 2] > 140)]
    if len(pink) == 0:
        base = (255, 170, 196)
    else:
        base = tuple(int(v) for v in np.median(pink[:, :3], axis=0))
    shadow = tuple(max(0, int(c * 0.78)) for c in base)
    highlight = tuple(min(255, int(c + (255 - c) * 0.55)) for c in base)
    S = 4
    canvas = Image.new("RGBA", (W * S, H * S), (0, 0, 0, 0))
    cx = spec["cx"]
    left = ((cx - 78, 548), (cx - 96, 640), (cx - 42, 708))
    right = tuple((2 * cx - x, y) for x, y in left)

    def curve(pts, n=56):
        (x0, y0), (x1, y1), (x2, y2) = pts
        out = []
        for i in range(n + 1):
            t = i / n
            x = (1 - t) ** 2 * x0 + 2 * (1 - t) * t * x1 + t ** 2 * x2
            y = (1 - t) ** 2 * y0 + 2 * (1 - t) * t * y1 + t ** 2 * y2
            out.append((x, y))
        return out

    def stroke(pts, radius, color):
        layer = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
        d = ImageDraw.Draw(layer)
        r = radius * S
        for x, y in curve(pts):
            d.ellipse((x * S - r, y * S - r, x * S + r, y * S + r), fill=color)
        return layer

    for pts in (left, right):
        canvas = Image.alpha_composite(canvas, stroke(pts, 17, OUTLINE))
        canvas = Image.alpha_composite(canvas, stroke(pts, 13, base + (255,)))
        canvas = Image.alpha_composite(canvas, stroke(tuple((x - 4, y - 3) for x, y in pts), 4, highlight + (210,)))
        stitch = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
        d = ImageDraw.Draw(stitch)
        for i, (x, y) in enumerate(curve(pts, 32)):
            if i % 3:
                continue
            d.line([(x * S, (y - 7) * S), (x * S, (y + 7) * S)], fill=shadow + (230,), width=2 * S)
        canvas = Image.alpha_composite(canvas, stitch)
    fitted = canvas.resize((W, H), Image.Resampling.LANCZOS)
    arr = np.array(fitted)
    arr[:530, :, 3] = 0
    arr[730:, :, 3] = 0
    return Image.fromarray(arr)


def save_webp(im, name):
    if im.size != (W, H):
        raise SystemExit(f"{name} {im.size}")
    if im.getbbox() is None:
        raise SystemExit(f"{name} empty")
    im.save(os.path.join(LAYERS, name), "WEBP", lossless=True)
    print(f"{name:42} {im.getbbox()}")


def icon_from(layer, path):
    bb = layer.getbbox()
    crop = layer.crop(bb)
    side = 256
    canvas = Image.new("RGBA", (side, side), (0, 0, 0, 0))
    scale = min(220 / crop.width, 220 / crop.height)
    resized = crop.resize((max(1, int(crop.width * scale)), max(1, int(crop.height * scale))), Image.Resampling.LANCZOS)
    canvas.alpha_composite(resized, ((side - resized.width) // 2, (side - resized.height) // 2))
    canvas.save(path)


def tint(mask, rgb):
    arr = np.array(mask)
    arr[:, :, 0], arr[:, :, 1], arr[:, :, 2] = rgb
    return Image.fromarray(arr)


def stack(layers):
    canvas = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    for im in layers:
        canvas.alpha_composite(im)
    return canvas


def contact(cells):
    label_h, pad = 36, 16
    half_w, half_h = 300, 500
    full_w, full_h = 420, 700
    width = max(pad * 3 + half_w * 2, pad * 3 + full_w * 2)
    height = pad + (half_h + label_h + pad) * len(cells) + label_h + full_h + pad
    sheet = Image.new("RGB", (width, height), (255, 248, 252))
    from PIL import ImageFont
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
    _, g, b = cells[1]
    for i, im in enumerate((g, b)):
        thumb = im.resize((full_w, full_h), Image.Resampling.LANCZOS)
        bg = Image.new("RGBA", thumb.size, (255, 255, 255, 255))
        bg.alpha_composite(thumb)
        sheet.paste(bg.convert("RGB"), (pad + i * (full_w + pad), y))
    os.makedirs(os.path.dirname(CONTACT), exist_ok=True)
    sheet.save(CONTACT, "PNG")
    print("contact", CONTACT, sheet.size, os.path.getsize(CONTACT))


def main():
    hoodie = {"girl": chroma(os.path.join(ART, "cloud-hoodie-girl.jpg")), "boy": chroma(os.path.join(ART, "cloud-hoodie-boy.jpg"))}
    hat = chroma(os.path.join(ART, "bunny-beanie.jpg"))
    clogs = chroma(os.path.join(ART, "flower-clogs.jpg"))
    pack_art = chroma(os.path.join(ART, "pip-pack.jpg"))

    made = {}
    for base, spec in (("girl", GIRL), ("boy", BOY)):
        _body, hands, legs = hands_and_legs(base, spec)
        outfit = place_outfit(hoodie[base], spec)
        outfit = Image.alpha_composite(outfit, legs)
        outfit = Image.alpha_composite(outfit, hands)
        shoes = place_shoes(clogs, spec)
        beanie = place_hat(hat, spec)
        pack = place_pack(pack_art, outfit)
        straps = paint_straps(spec, pack_art)
        # Hat must not cross the eyes.
        arr = np.array(beanie)
        if arr[331:, :, 3].max() > 0:
            raise SystemExit(f"{base} hat crosses the eyes")
        save_webp(outfit, f"{base}_body_outfit-cloud-hoodie.webp")
        save_webp(beanie, f"{base}_head_hat-bunny.webp")
        save_webp(shoes, f"{base}_shoes_shoes-clogs.webp")
        save_webp(pack, f"{base}_back_acc-pip-pack.webp")
        save_webp(straps, f"{base}_straps_acc-pip-pack.webp")
        made[base] = dict(outfit=outfit, shoes=shoes, hat=beanie, pack=pack, straps=straps, legs=legs, hands=hands)

    icon_from(made["girl"]["outfit"], os.path.join(SPRITES, "outfit-cloud-hoodie.png"))
    icon_from(made["girl"]["hat"], os.path.join(SPRITES, "hat-bunny.png"))
    icon_from(made["girl"]["shoes"], os.path.join(SPRITES, "shoes-clogs.png"))
    icon_from(made["girl"]["pack"], os.path.join(SPRITES, "acc-pip-pack.png"))

    explorer = {b: Image.open(os.path.join(LAYERS, f"{b}_body_outfit-explorer.webp")).convert("RGBA") for b in ("girl", "boy")}
    sneakers = {b: Image.open(os.path.join(LAYERS, f"{b}_shoes_shoes-sneakers.webp")).convert("RGBA") for b in ("girl", "boy")}
    painted = {b: Image.open(os.path.join(LAYERS, f"{b}_head_hat-none.webp")).convert("RGBA") for b in ("girl", "boy")}
    heads = {b: Image.open(os.path.join(LAYERS, f"{b}_head_base.webp")).convert("RGBA") for b in ("girl", "boy")}
    hairs = {
        "girl": Image.open(os.path.join(LAYERS, "girl_hairstyle_waves.webp")).convert("RGBA"),
        "boy": Image.open(os.path.join(LAYERS, "boy_hairstyle_short.webp")).convert("RGBA"),
    }
    brown, pink = (107, 63, 36), (255, 126, 182)

    def figure(base, outfit, shoe, head_mode, pack=False, hat=False, hair_rgb=brown):
        m = made[base]
        layers = []
        if pack:
            layers.append(m["pack"])
        layers.append(m["outfit"] if outfit == "hoodie" else explorer[base])
        layers.append(m["shoes"] if shoe == "clogs" else sneakers[base])
        if pack:
            layers.append(m["straps"])
        if head_mode == "painted":
            layers.append(painted[base])
        else:
            layers.append(heads[base])
            layers.append(tint(hairs[base], hair_rgb))
        if hat:
            layers.append(m["hat"])
        return stack(layers)

    specs = [
        ("0.5×  Default hair · cloud hoodie · bunny · clogs · Pip Pack", "hoodie", "clogs", "split", True, True, brown),
        ("0.5×  Custom pink hair · cloud hoodie · bunny · clogs · Pip Pack", "hoodie", "clogs", "split", True, True, pink),
        ("0.5×  Default painted hair · explorer · sneakers · Pip Pack", "explorer", "sneakers", "painted", True, False, brown),
        ("0.5×  Default hair · cloud hoodie · clogs · Pip Pack (no hat)", "hoodie", "clogs", "split", True, False, brown),
    ]
    contact([(label, figure("girl", *row), figure("boy", *row)) for label, *row in specs])


if __name__ == "__main__":
    main()
