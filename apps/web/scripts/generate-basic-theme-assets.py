#!/usr/bin/env python3
"""Regenerate basic pack bitmaps into apps/web/public/themes/basic/light|dark."""

from __future__ import annotations

import math
import shutil
from pathlib import Path

from PIL import Image, ImageChops, ImageEnhance, ImageFilter

WEB = Path(__file__).resolve().parent.parent
SOURCES = WEB / "theme-sources" / "basic"
PACK = WEB / "public" / "themes" / "basic"
THEME_LIGHT = PACK / "light"
THEME_DARK = PACK / "dark"
TILE = 256

FACE_LIGHT = (0xEF, 0xE6, 0xCF)
FACE_DARK = (42, 36, 28)
TEXTBOX_LIGHT_BLEND = 0.38
TEXTBOX_DARK_LIFT = 0.32


def _seamless_noise(size: int, seed: int = 7) -> Image.Image:
    img = Image.new("L", (size, size))
    px = img.load()
    for y in range(size):
        for x in range(size):
            v = 0.0
            for period, weight in ((32, 0.45), (16, 0.3), (8, 0.15), (4, 0.1)):
                v += weight * math.sin((2 * math.pi * x) / period) * math.cos((2 * math.pi * y) / period)
            v += 0.08 * math.sin((x + y + seed) * 0.31)
            px[x, y] = int(128 + 40 * v)
    return img


def _paper_tile(base_rgb: tuple[int, int, int], noise_strength: float = 0.22) -> Image.Image:
    noise = _seamless_noise(TILE)
    noise = noise.filter(ImageFilter.GaussianBlur(0.6))
    base = Image.new("RGB", (TILE, TILE), base_rgb)
    grain = Image.merge("RGB", (noise, noise, noise))
    return ImageChops.blend(base, grain, noise_strength)


def _lighter_than(face: Image.Image, blend_white: float) -> Image.Image:
    white = Image.new("RGB", face.size, (255, 252, 245))
    return ImageChops.blend(face, white, blend_white)


def _lift_dark(face: Image.Image, amount: float) -> Image.Image:
    return ImageEnhance.Brightness(face).enhance(1.0 + amount)


def _write_theme(
    theme_dir: Path,
    face: Image.Image,
    textbox: Image.Image,
    header: Image.Image,
    ribbon: Image.Image,
) -> None:
    theme_dir.mkdir(parents=True, exist_ok=True)
    face.save(theme_dir / "card-face-tile.png", format="PNG", optimize=True)
    textbox.save(theme_dir / "textbox-tile.png", format="PNG", optimize=True)
    header.save(theme_dir / "header-bar.png", format="PNG", optimize=True)
    ribbon.save(theme_dir / "ribbon-type.png", format="PNG", optimize=True)


def _load_header_ribbon_pair() -> tuple[Image.Image, Image.Image, Image.Image, Image.Image]:
    header_src = SOURCES / "header-bar-source.png"
    ribbon_src = SOURCES / "ribbon-type-source.png"
    if not header_src.exists() or not ribbon_src.exists():
        raise SystemExit(f"Missing source: {header_src} or {ribbon_src}")
    header_im = Image.open(header_src).convert("RGBA")
    ribbon_im = Image.open(ribbon_src).convert("RGBA")
    header_light = header_im.resize((366, 72), Image.Resampling.LANCZOS)
    ribbon_light = ribbon_im.resize((374, 40), Image.Resampling.LANCZOS)
    header_dark = ImageEnhance.Contrast(
        ImageEnhance.Brightness(header_light).enhance(0.62)
    ).enhance(1.08)
    ribbon_dark = ImageEnhance.Contrast(
        ImageEnhance.Brightness(ribbon_light).enhance(0.62)
    ).enhance(1.08)
    return header_light, header_dark, ribbon_light, ribbon_dark


def main() -> None:
    face_l = _paper_tile(FACE_LIGHT, 0.24)
    face_d = _paper_tile(FACE_DARK, 0.28)
    text_l = _lighter_than(face_l, TEXTBOX_LIGHT_BLEND)
    text_d = _lift_dark(face_d, TEXTBOX_DARK_LIFT)

    header_light, header_dark, ribbon_light, ribbon_dark = _load_header_ribbon_pair()

    _write_theme(THEME_LIGHT, face_l, text_l, header_light, ribbon_light)
    _write_theme(THEME_DARK, face_d, text_d, header_dark, ribbon_dark)

    shutil.copy2(SOURCES / "frame-grain-light.svg", THEME_LIGHT / "frame-grain.svg")
    shutil.copy2(SOURCES / "frame-grain-dark.svg", THEME_DARK / "frame-grain.svg")

    print("Updated", THEME_LIGHT, "and", THEME_DARK)


if __name__ == "__main__":
    main()