"""Cut the client's sticker images out of their backgrounds for the taxi Reels.

Usage: python3 -I scripts/taxi_stickers.py   (reads brands/my-video/assets, writes public/taxi/img/*.png)
"""
import cv2
import numpy as np

SRC = "brands/my-video/assets/images/"
DST = "public/taxi/img/"


def flood_alpha(img, diff=7, seeds=None):
    h, w = img.shape[:2]
    mask = np.zeros((h + 2, w + 2), np.uint8)
    flags = 4 | cv2.FLOODFILL_MASK_ONLY | (255 << 8)
    pts = seeds or [(x, 0) for x in range(0, w, 8)] + [(x, h - 1) for x in range(0, w, 8)] + [(0, y) for y in range(0, h, 8)] + [(w - 1, y) for y in range(0, h, 8)]
    for p in pts:
        if mask[p[1] + 1, p[0] + 1] == 0:
            cv2.floodFill(img.copy(), mask, p, 0, (diff,) * 3, (diff,) * 3, flags)
    bg = mask[1:-1, 1:-1] > 0
    alpha = np.where(bg, 0, 255).astype(np.uint8)
    alpha = cv2.morphologyEx(alpha, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    return cv2.GaussianBlur(alpha, (3, 3), 0)


def grab_alpha(img, iters=6, margin=4):
    """GrabCut seeded with the bounding box of everything that differs from the corner colour."""
    h, w = img.shape[:2]
    corner = np.median(np.concatenate([img[:6, :6].reshape(-1, 3), img[-6:, -6:].reshape(-1, 3), img[:6, -6:].reshape(-1, 3)]), 0)
    diff = np.abs(img.astype(int) - corner).max(2) > 18
    ys, xs = np.where(diff)
    x0, y0 = max(0, xs.min() - margin), max(0, ys.min() - margin)
    x1, y1 = min(w - 1, xs.max() + margin), min(h - 1, ys.max() + margin)
    mask = np.zeros((h, w), np.uint8)
    bgd = np.zeros((1, 65), np.float64)
    fgd = np.zeros((1, 65), np.float64)
    cv2.grabCut(img, mask, (x0, y0, x1 - x0, y1 - y0), bgd, fgd, iters, cv2.GC_INIT_WITH_RECT)
    m = np.where((mask == 1) | (mask == 3), 255, 0).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(m)
    if n > 1:
        big = 1 + np.argmax(st[1:, cv2.CC_STAT_AREA])
        keep = [k for k in range(1, n) if st[k, cv2.CC_STAT_AREA] > 0.04 * st[big, cv2.CC_STAT_AREA]]
        m = np.isin(lab, keep).astype(np.uint8) * 255
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
    return cv2.GaussianBlur(m, (3, 3), 0)


def gcut(name, out, ol=0, max_side=1100, pre=None):
    img = cv2.imread(SRC + name)
    if pre:
        img = pre(img)
    rgba = np.dstack([img, grab_alpha(img)])
    if ol:
        rgba = outline(rgba, ol)
    save(rgba, out, max_side)


def outline(rgba, px):
    """Bake a white sticker outline of px pixels around the cut-out."""
    a = rgba[..., 3]
    pad = px + 4
    rgba = cv2.copyMakeBorder(rgba, pad, pad, pad, pad, cv2.BORDER_CONSTANT, value=(0, 0, 0, 0))
    a = rgba[..., 3]
    k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * px + 1, 2 * px + 1))
    grown = cv2.GaussianBlur(cv2.dilate(a, k), (3, 3), 0)
    out = np.zeros_like(rgba)
    out[..., :3] = 255
    out[..., 3] = grown
    al = a[..., None] / 255.0
    out[..., :3] = (rgba[..., :3] * al + out[..., :3] * (1 - al)).astype(np.uint8)
    out[..., 3] = np.maximum(grown, a)
    return out


def save(rgba, name, max_side=1100):
    ys, xs = np.where(rgba[..., 3] > 8)
    rgba = rgba[ys.min() : ys.max() + 1, xs.min() : xs.max() + 1]
    s = max_side / max(rgba.shape[:2])
    if s < 1:
        rgba = cv2.resize(rgba, None, fx=s, fy=s, interpolation=cv2.INTER_AREA)
    cv2.imwrite(DST + name, rgba)
    print(name, rgba.shape[1], "x", rgba.shape[0])


def cut(name, out, diff=7, ol=0, max_side=1100, pre=None):
    img = cv2.imread(SRC + name)
    if pre:
        img = pre(img)
    a = flood_alpha(img, diff)
    rgba = np.dstack([img, a])
    if ol:
        rgba = outline(rgba, ol)
    save(rgba, out, max_side)
    return rgba


def remove_chanel(img):
    # CC logo on the black quilted bag (x 320–415, y 1385–1460): inpaint the whole patch from the leather around it
    m = np.zeros(img.shape[:2], np.uint8)
    cv2.ellipse(m, (368, 1422), (58, 46), 0, 0, 360, 255, -1)
    out = cv2.inpaint(img, m, 21, cv2.INPAINT_TELEA)
    # keep it black leather, not grey smear
    patch = out[1370:1475, 305:432].astype(np.float32)
    out[1370:1475, 305:432] = np.clip(patch * 0.75, 0, 255).astype(np.uint8) * (m[1370:1475, 305:432, None] > 0) + out[1370:1475, 305:432] * (m[1370:1475, 305:432, None] == 0)
    return out


def clean_card(img):
    # remove the bank name (top right) and the holder's name (bottom left)
    m = np.zeros(img.shape[:2], np.uint8)
    m[25:100, 760:950] = 255
    m[515:578, 55:425] = 255
    return cv2.inpaint(img, m, 15, cv2.INPAINT_TELEA)


if __name__ == "__main__":
    cut("red-car.jpg", "car.png", 6)
    gcut("cat-money-lick.jpg", "cat-lick.png", ol=14)
    gcut("cat-boss-money.jpg", "cat-boss.png", ol=14, pre=remove_chanel)
    gcut("money-stack-bow.jpg", "money-stack.png", ol=10)
    gcut("wallet-leather.jpg", "wallet.png")
    gcut("pos-terminal.jpg", "pos.png")
    gcut("khochu-fluffy.jpg", "khochu.png")
    cut("glass-heart.jpg", "heart.png", 6)
    cut("wizard-hat-pink.jpg", "wizard-hat.png", 6)
    # bank card: a rounded rectangle — mask it geometrically (the pale pink would leak into the white)
    c = clean_card(cv2.imread(SRC + "bank-card-pink.jpg"))
    nz = np.where(np.abs(c.astype(int) - 255).max(2) > 6)
    y0, y1, x0, x1 = nz[0].min(), nz[0].max(), nz[1].min(), nz[1].max()
    m = np.zeros(c.shape[:2], np.uint8)
    r = 34
    cv2.rectangle(m, (x0 + r, y0), (x1 - r, y1), 255, -1)
    cv2.rectangle(m, (x0, y0 + r), (x1, y1 - r), 255, -1)
    for cx, cy in ((x0 + r, y0 + r), (x1 - r, y0 + r), (x0 + r, y1 - r), (x1 - r, y1 - r)):
        cv2.circle(m, (cx, cy), r, 255, -1)
    save(np.dstack([c, cv2.GaussianBlur(m, (3, 3), 0)]), "card.png")
    # 20% OFF already has transparency: just crop + scale
    s = cv2.imread(SRC + "sale-20-off.png", cv2.IMREAD_UNCHANGED)
    save(s, "sale20.png", 900)
    # gems: split the sheet into single stones
    g = cv2.imread(SRC + "gems.jpg")
    a = flood_alpha(g, 6)
    n, lab, st, _ = cv2.connectedComponentsWithStats((a > 128).astype(np.uint8))
    h, w = a.shape
    keep = [k for k in range(1, n) if st[k, cv2.CC_STAT_AREA] > 9000 and st[k, 0] > 2 and st[k, 1] > 2 and st[k, 0] + st[k, 2] < w - 2 and st[k, 1] + st[k, 3] < h - 2]
    keep.sort(key=lambda k: -st[k, cv2.CC_STAT_AREA])
    for i, k in enumerate(keep[:8]):
        x, y, ww, hh = st[k, :4]
        rgba = np.dstack([g, np.where(lab == k, a, 0).astype(np.uint8)])[y : y + hh, x : x + ww]
        save(rgba, f"gem{i}.png", 500)
    # money rolls from the client's clip: first frame, two rolls on white
    cap = cv2.VideoCapture("brands/my-video/assets/video/money-rain.mp4")
    ok, fr = cap.read()
    diff = (np.abs(fr.astype(int) - np.median(fr[:20, :20].reshape(-1, 3), 0)).max(2) > 18).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(cv2.dilate(diff, np.ones((25, 25), np.uint8)))
    big = sorted(range(1, n), key=lambda k: -st[k, cv2.CC_STAT_AREA])[:2]
    for i, k in enumerate(big):
        x, y, ww, hh = st[k, :4]
        crop = fr[max(0, y - 20) : y + hh + 20, max(0, x - 20) : x + ww + 20].copy()
        save(np.dstack([crop, grab_alpha(crop)]), f"roll{i}.png", 500)
