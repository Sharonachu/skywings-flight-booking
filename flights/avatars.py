import math
import os
import random
import struct
import zlib
from pathlib import Path

from django.conf import settings
from django.core.files import File


AVATAR_CATALOG = [
    {
        'key': 'cosmic_saturn',
        'label': 'Cosmic Saturn',
        'filename': 'cosmic_saturn.png',
        'category': 'Space',
    },
    {
        'key': 'alpine_sunrise',
        'label': 'Alpine Sunrise',
        'filename': 'alpine_sunrise.png',
        'category': 'Nature',
    },
    {
        'key': 'paper_jet',
        'label': 'Paper Jet',
        'filename': 'paper_jet.png',
        'category': 'Aviation',
    },
    {
        'key': 'neon_crystal',
        'label': 'Emerald Prism',
        'filename': 'neon_crystal.png',
        'category': 'Abstract',
    },
    {
        'key': 'compass_rose',
        'label': 'Aero Compass',
        'filename': 'compass_rose.png',
        'category': 'Aviation',
    },
    {
        'key': 'ocean_sailboat',
        'label': 'Horizon Sailboat',
        'filename': 'ocean_sailboat.png',
        'category': 'Nautical',
    },
    {
        'key': 'origami_fox',
        'label': 'Origami Fox',
        'filename': 'origami_fox.png',
        'category': 'Wildlife',
    },
    {
        'key': 'aurora_lighthouse',
        'label': 'Aurora Lighthouse',
        'filename': 'aurora_lighthouse.png',
        'category': 'Scenic',
    },
]


def get_avatar_dir():
    return Path(settings.BASE_DIR) / 'static' / 'flights' / 'avatars'


def assign_preset_avatar(profile, avatar_key=None, exclude_key=None):
    """
    Assign a preset non-person avatar image (or random one if avatar_key is None)
    by copying its PNG file into the UserProfile's FileField storage.
    """
    if avatar_key:
        choices = [item for item in AVATAR_CATALOG if item['key'] == avatar_key]
    else:
        choices = [item for item in AVATAR_CATALOG if item['key'] != exclude_key]
        if not choices:
            choices = list(AVATAR_CATALOG)

    chosen = random.choice(choices)
    avatar_path = get_avatar_dir() / chosen['filename']
    if not avatar_path.exists():
        generate_all_avatars()

    target_name = f"{profile.user.username}_{chosen['filename']}"
    with open(avatar_path, 'rb') as fp:
        if profile.profile_image:
            profile.profile_image.delete(save=False)
        profile.profile_image.save(target_name, File(fp), save=False)
    profile.avatar_theme = chosen['key']
    profile.save()
    return chosen


# ------------------------------------------------------------------------------
# Pure-Python High-Resolution Anti-Aliased PNG Avatar Generator (No Pillow Req)
# ------------------------------------------------------------------------------
def _write_png(path, width, height, rgb_bytes):
    def chunk(chunk_type, data):
        raw = chunk_type + data
        return struct.pack('!I', len(data)) + raw + struct.pack('!I', zlib.crc32(raw) & 0xFFFFFFFF)

    rows = []
    stride = width * 3
    for y in range(height):
        start = y * stride
        rows.append(b'\x00' + rgb_bytes[start:start + stride])
    compressed = zlib.compress(b''.join(rows), level=6)

    ihdr = struct.pack('!IIBBBBB', width, height, 8, 2, 0, 0, 0)
    png = b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', ihdr) + chunk(b'IDAT', compressed) + chunk(b'IEND', b'')
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(png)


def _clamp_byte(v):
    if v < 0:
        return 0
    if v > 255:
        return 255
    return int(v)


def _lerp(a, b, t):
    return a + (b - a) * t


def _lerp_color(c1, c2, t):
    t = max(0.0, min(1.0, t))
    return (_lerp(c1[0], c2[0], t), _lerp(c1[1], c2[1], t), _lerp(c1[2], c2[2], t))


def _blend(bg, fg, alpha):
    a = max(0.0, min(1.0, alpha))
    return (
        bg[0] * (1.0 - a) + fg[0] * a,
        bg[1] * (1.0 - a) + fg[1] * a,
        bg[2] * (1.0 - a) + fg[2] * a,
    )


def _point_in_poly(px, py, pts):
    inside = False
    n = len(pts)
    j = n - 1
    for i in range(n):
        xi, yi = pts[i]
        xj, yj = pts[j]
        if ((yi > py) != (yj > py)) and (px < (xj - xi) * (py - yi) / (yj - yi + 1e-12) + xi):
            inside = not inside
        j = i
    return inside


def _dist_seg(px, py, ax, ay, bx, by):
    vx, vy = bx - ax, by - ay
    wx, wy = px - ax, py - ay
    c1 = vx * wx + vy * wy
    if c1 <= 0:
        return math.hypot(px - ax, py - ay)
    c2 = vx * vx + vy * vy
    if c2 <= c1:
        return math.hypot(px - bx, py - by)
    t = c1 / c2
    return math.hypot(px - (ax + t * vx), py - (ay + t * vy))


def _smoothstep(edge0, edge1, x):
    t = max(0.0, min(1.0, (x - edge0) / (edge1 - edge0 + 1e-12)))
    return t * t * (3.0 - 2.0 * t)


def _render_canvas(width, height, pixel_fn):
    buf = bytearray(width * height * 3)
    inv_w = 1.0 / width
    inv_h = 1.0 / height
    idx = 0
    for y in range(height):
        ny = (y + 0.5) * inv_h
        for x in range(width):
            nx = (x + 0.5) * inv_w
            r, g, b = pixel_fn(nx, ny)
            buf[idx] = _clamp_byte(r)
            buf[idx + 1] = _clamp_byte(g)
            buf[idx + 2] = _clamp_byte(b)
            idx += 3
    return bytes(buf)


def _stars_layer(nx, ny, seed_list):
    glow = 0.0
    for sx, sy, rad in seed_list:
        d = math.hypot(nx - sx, ny - sy)
        if d < rad * 3.0:
            glow = max(glow, math.exp(-(d / rad) ** 2))
    return glow


_STARS_A = [(0.14, 0.18, 0.008), (0.83, 0.14, 0.010), (0.24, 0.78, 0.009),
            (0.76, 0.80, 0.008), (0.62, 0.22, 0.007), (0.37, 0.15, 0.006),
            (0.88, 0.58, 0.008), (0.12, 0.52, 0.007), (0.48, 0.87, 0.006)]


def _draw_cosmic_saturn(nx, ny):
    c = _lerp_color((15, 23, 42), (76, 29, 149), 0.65 * ny + 0.35 * nx)
    glow_d = math.hypot(nx - 0.5, ny - 0.5)
    c = _blend(c, (167, 139, 250), 0.22 * math.exp(-glow_d * 3.2))
    st = _stars_layer(nx, ny, _STARS_A)
    c = _blend(c, (248, 250, 252), st * 0.9)

    # Ring coordinates (rotated ellipse)
    dx, dy = nx - 0.5, ny - 0.5
    ang = -0.38
    rx = dx * math.cos(ang) - dy * math.sin(ang)
    ry = dx * math.sin(ang) + dy * math.cos(ang)
    ring_r = math.hypot(rx / 0.39, ry / 0.105)
    in_ring = _smoothstep(0.68, 0.72, ring_r) * (1.0 - _smoothstep(0.98, 1.02, ring_r))
    planet_d = math.hypot(dx, dy)
    in_planet = 1.0 - _smoothstep(0.215, 0.222, planet_d)

    # Back ring behind planet
    if ry < 0:
        ring_col = _lerp_color((253, 224, 71), (249, 115, 22), (ring_r - 0.68) * 3.0)
        c = _blend(c, ring_col, in_ring * 0.72)

    if in_planet > 0.001:
        shade = 0.55 + 0.45 * ((-dx - dy * 0.6) / 0.28)
        band = 0.5 + 0.5 * math.sin((ry * 36.0))
        pcol = _lerp_color((245, 158, 11), (254, 240, 138), band * 0.5 + 0.3)
        pcol = (pcol[0] * max(0.35, min(1.15, shade)),
                pcol[1] * max(0.35, min(1.15, shade)),
                pcol[2] * max(0.35, min(1.15, shade)))
        c = _blend(c, pcol, in_planet)

    # Front ring in front of planet
    if ry >= 0:
        ring_col = _lerp_color((254, 240, 138), (234, 88, 12), (ring_r - 0.68) * 3.0)
        c = _blend(c, ring_col, in_ring * 0.92)
    return c


def _draw_alpine_sunrise(nx, ny):
    c = _lerp_color((30, 58, 138), (251, 146, 60), min(1.0, ny * 1.45))
    sun_d = math.hypot(nx - 0.5, ny - 0.46)
    c = _blend(c, (254, 240, 138), 0.35 * math.exp(-sun_d * 5.0))
    sun = 1.0 - _smoothstep(0.145, 0.152, sun_d)
    c = _blend(c, (254, 249, 195), sun)

    # Back mountain ridge
    ridge1 = 0.64 - 0.19 * max(0.0, 1.0 - abs(nx - 0.32) * 3.1) - 0.14 * max(0.0, 1.0 - abs(nx - 0.72) * 3.6)
    if ny > ridge1:
        c = _lerp_color((51, 65, 85), (30, 41, 59), (ny - ridge1) * 3.0)

    # Front central peak
    ridge2 = 0.74 - 0.32 * max(0.0, 1.0 - abs(nx - 0.52) * 3.2) - 0.12 * max(0.0, 1.0 - abs(nx - 0.15) * 4.5)
    if ny > ridge2:
        # Snow cap near peak
        if ny < 0.53 and abs(nx - 0.52) < 0.085 and (nx - 0.52) * 1.6 + (ny - 0.44) < 0.12:
            c = _lerp_color((248, 250, 252), (203, 213, 225), (nx - 0.45) * 4.0)
        else:
            c = _lerp_color((15, 118, 110), (17, 24, 39), (ny - ridge2) * 2.5)
    return c


def _draw_paper_jet(nx, ny):
    c = _lerp_color((14, 165, 233), (30, 58, 138), 0.55 * (1.0 - ny) + 0.45 * (1.0 - nx))
    # Soft clouds
    for cx, cy, rx, ry in [(0.22, 0.74, 0.16, 0.07), (0.31, 0.72, 0.12, 0.06), (0.78, 0.25, 0.14, 0.055)]:
        cd = math.hypot((nx - cx) / rx, (ny - cy) / ry)
        if cd < 1.2:
            c = _blend(c, (240, 249, 255), (1.0 - _smoothstep(0.5, 1.15, cd)) * 0.45)

    # Curved dotted contrail
    for t in [0.08, 0.15, 0.22, 0.29, 0.36]:
        px = 0.16 + t * 0.85
        py = 0.72 - (t ** 1.2) * 0.72
        d = math.hypot(nx - px, ny - py)
        if d < 0.014:
            c = _blend(c, (255, 255, 255), (1.0 - _smoothstep(0.008, 0.014, d)) * 0.85)

    # Origami jet polygon
    wing_top = [(0.78, 0.26), (0.28, 0.43), (0.47, 0.52)]
    wing_bot = [(0.78, 0.26), (0.52, 0.56), (0.64, 0.72)]
    fold = [(0.78, 0.26), (0.47, 0.52), (0.52, 0.56)]
    if _point_in_poly(nx, ny, wing_top):
        c = (255, 255, 255)
    elif _point_in_poly(nx, ny, wing_bot):
        c = (226, 232, 240)
    elif _point_in_poly(nx, ny, fold):
        c = (148, 163, 184)
    return c


def _draw_neon_crystal(nx, ny):
    c = _lerp_color((6, 78, 59), (15, 23, 42), math.hypot(nx - 0.5, ny - 0.5) * 1.4)
    d = math.hypot(nx - 0.5, ny - 0.5)
    c = _blend(c, (52, 211, 153), 0.35 * math.exp(-d * 4.0))

    top_l = [(0.50, 0.16), (0.26, 0.48), (0.50, 0.54)]
    top_r = [(0.50, 0.16), (0.50, 0.54), (0.74, 0.48)]
    bot_l = [(0.26, 0.48), (0.50, 0.84), (0.50, 0.54)]
    bot_r = [(0.74, 0.48), (0.50, 0.54), (0.50, 0.84)]

    if _point_in_poly(nx, ny, top_l):
        c = _lerp_color((167, 243, 208), (52, 211, 153), ny * 1.5)
    elif _point_in_poly(nx, ny, top_r):
        c = _lerp_color((110, 231, 183), (16, 185, 129), nx * 1.2)
    elif _point_in_poly(nx, ny, bot_l):
        c = _lerp_color((20, 184, 166), (13, 148, 136), ny)
    elif _point_in_poly(nx, ny, bot_r):
        c = _lerp_color((15, 118, 110), (17, 94, 89), ny)
    return c


def _draw_compass_rose(nx, ny):
    c = _lerp_color((15, 23, 42), (30, 64, 175), 0.65 * ny + 0.35 * (1.0 - nx))
    d = math.hypot(nx - 0.5, ny - 0.5)
    ring1 = abs(d - 0.33)
    if ring1 < 0.012:
        c = _blend(c, (251, 191, 36), 1.0 - _smoothstep(0.005, 0.012, ring1))
    ring2 = abs(d - 0.25)
    if ring2 < 0.005:
        c = _blend(c, (147, 197, 253), 0.7)

    # 4 main compass points
    pts_n = [(0.50, 0.14), (0.56, 0.44), (0.50, 0.50), (0.44, 0.44)]
    pts_s = [(0.50, 0.86), (0.56, 0.56), (0.50, 0.50), (0.44, 0.56)]
    pts_e = [(0.86, 0.50), (0.56, 0.56), (0.50, 0.50), (0.56, 0.44)]
    pts_w = [(0.14, 0.50), (0.44, 0.56), (0.50, 0.50), (0.44, 0.44)]

    for poly, col_a, col_b in [
        (pts_n, (253, 224, 71), (217, 119, 6)),
        (pts_s, (226, 232, 240), (100, 116, 139)),
        (pts_e, (253, 224, 71), (217, 119, 6)),
        (pts_w, (226, 232, 240), (100, 116, 139)),
    ]:
        if _point_in_poly(nx, ny, poly):
            half = (nx > 0.50) if poly in (pts_n, pts_s) else (ny > 0.50)
            c = col_b if half else col_a

    if d < 0.045:
        c = _blend(c, (255, 255, 255), 1.0 - _smoothstep(0.038, 0.045, d))
    return c


def _draw_ocean_sailboat(nx, ny):
    if ny < 0.62:
        c = _lerp_color((124, 58, 237), (249, 115, 22), (ny / 0.62) ** 1.1)
        sun_d = math.hypot(nx - 0.66, ny - 0.45)
        c = _blend(c, (254, 240, 138), 1.0 - _smoothstep(0.115, 0.122, sun_d))
    else:
        wave = 0.015 * math.sin(nx * 24.0 + ny * 18.0)
        c = _lerp_color((14, 116, 144), (15, 23, 42), (ny - 0.62) / 0.38 + wave)
        if abs(ny - 0.64 - 0.01 * math.sin(nx * 30.0)) < 0.008:
            c = _blend(c, (165, 243, 252), 0.55)

    # Sailboat hull & sails
    sail_main = [(0.48, 0.24), (0.48, 0.61), (0.28, 0.59)]
    sail_jib = [(0.50, 0.30), (0.68, 0.60), (0.50, 0.61)]
    hull = [(0.24, 0.63), (0.72, 0.63), (0.63, 0.72), (0.33, 0.72)]
    if _point_in_poly(nx, ny, sail_main):
        c = (255, 255, 255)
    elif _point_in_poly(nx, ny, sail_jib):
        c = (254, 243, 199)
    elif _point_in_poly(nx, ny, hull):
        c = _lerp_color((225, 29, 72), (159, 18, 57), (ny - 0.63) * 10.0)
    elif abs(nx - 0.49) < 0.008 and 0.23 <= ny <= 0.63:
        c = (241, 245, 249)
    return c


def _draw_origami_fox(nx, ny):
    c = _lerp_color((209, 250, 229), (110, 231, 183), 0.5 * nx + 0.5 * ny)
    bg_ring = math.hypot(nx - 0.5, ny - 0.52)
    if bg_ring < 0.39:
        c = _blend(c, (255, 255, 255), (1.0 - _smoothstep(0.382, 0.39, bg_ring)) * 0.45)

    ear_l = [(0.24, 0.22), (0.26, 0.48), (0.44, 0.38)]
    ear_r = [(0.76, 0.22), (0.74, 0.48), (0.56, 0.38)]
    face_top = [(0.26, 0.48), (0.44, 0.38), (0.56, 0.38), (0.74, 0.48), (0.50, 0.78)]
    cheek_l = [(0.26, 0.48), (0.43, 0.58), (0.50, 0.78)]
    cheek_r = [(0.74, 0.48), (0.57, 0.58), (0.50, 0.78)]

    if _point_in_poly(nx, ny, cheek_l) or _point_in_poly(nx, ny, cheek_r):
        c = (248, 250, 252)
    elif _point_in_poly(nx, ny, face_top):
        c = _lerp_color((249, 115, 22), (234, 88, 12), abs(nx - 0.5) * 2.5)
    elif _point_in_poly(nx, ny, ear_l) or _point_in_poly(nx, ny, ear_r):
        c = (194, 65, 12)

    # Eyes and nose
    if math.hypot(nx - 0.40, ny - 0.51) < 0.022 or math.hypot(nx - 0.60, ny - 0.51) < 0.022:
        c = (15, 23, 42)
    if math.hypot(nx - 0.50, ny - 0.76) < 0.032:
        c = (15, 23, 42)
    return c


def _draw_aurora_lighthouse(nx, ny):
    c = _lerp_color((15, 23, 42), (30, 27, 75), ny)
    st = _stars_layer(nx, ny, _STARS_A)
    c = _blend(c, (255, 255, 255), st * 0.85)

    # Aurora ribbon
    aur_y = 0.28 + 0.06 * math.sin(nx * 9.0)
    aur_d = abs(ny - aur_y)
    if aur_d < 0.16:
        aur_col = _lerp_color((52, 211, 153), (168, 85, 247), nx)
        c = _blend(c, aur_col, 0.55 * math.exp(-(aur_d / 0.07) ** 2))

    # Light beam
    beam = [(0.52, 0.42), (0.98, 0.28), (0.98, 0.52)]
    if _point_in_poly(nx, ny, beam):
        c = _blend(c, (254, 240, 138), 0.35 * max(0.0, 1.0 - (nx - 0.52) * 1.4))

    # Coastal rock & lighthouse tower
    rock = [(0.15, 0.88), (0.35, 0.72), (0.68, 0.74), (0.85, 0.88)]
    tower = [(0.45, 0.44), (0.55, 0.44), (0.58, 0.74), (0.42, 0.74)]
    lamp = [(0.46, 0.37), (0.54, 0.37), (0.54, 0.44), (0.46, 0.44)]
    cap = [(0.44, 0.37), (0.50, 0.31), (0.56, 0.37)]

    if _point_in_poly(nx, ny, tower):
        stripe = int((ny - 0.44) / 0.075) % 2
        c = (225, 29, 72) if stripe == 1 else (248, 250, 252)
    elif _point_in_poly(nx, ny, lamp):
        c = (254, 240, 138)
    elif _point_in_poly(nx, ny, cap):
        c = (15, 23, 42)
    elif _point_in_poly(nx, ny, rock):
        c = (30, 41, 59)
    if ny > 0.82:
        c = _lerp_color((15, 23, 42), (14, 116, 144), 0.5 + 0.5 * math.sin(nx * 20.0))
    return c


_RENDERERS = {
    'cosmic_saturn': _draw_cosmic_saturn,
    'alpine_sunrise': _draw_alpine_sunrise,
    'paper_jet': _draw_paper_jet,
    'neon_crystal': _draw_neon_crystal,
    'compass_rose': _draw_compass_rose,
    'ocean_sailboat': _draw_ocean_sailboat,
    'origami_fox': _draw_origami_fox,
    'aurora_lighthouse': _draw_aurora_lighthouse,
}


def generate_all_avatars(size=240):
    avatar_dir = get_avatar_dir()
    avatar_dir.mkdir(parents=True, exist_ok=True)
    generated = []
    for item in AVATAR_CATALOG:
        out_path = avatar_dir / item['filename']
        fn = _RENDERERS[item['key']]
        rgb = _render_canvas(size, size, fn)
        _write_png(out_path, size, size, rgb)
        generated.append(out_path)
    return generated
