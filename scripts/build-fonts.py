#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# dependencies = ["fonttools[woff]==4.60.1"]
# ///
"""Split the fonts into parts, so that a reader downloads only the part a page's characters need.

Usage: uv run scripts/build-fonts.py
Writes the font files and their CSS to packages/theme/fonts. Run it again only to change the parts below.
"""

import io
import tarfile
import urllib.request
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

FOLDER = Path(__file__).resolve().parent.parent / "packages/theme/fonts"
STIX = "https://raw.githubusercontent.com/stipub/stixfonts/v2.13b171"
LITERATA = "https://registry.npmjs.org/@fontsource-variable/literata/-/literata-6.0.2.tgz"

# Each character goes to the first part that lists it. What no part lists goes to the last one.
MATH_PARTS = {
    # Letters, digits, Greek and the everyday signs. Most pages need only this. (210E is the italic h.)
    "core": (
        "20-7E,A0,B0,B1,B7,D7,F7,2C6,2C7,2D9,2DC,302-308,20D7,391-3A9,3B1-3C9,3D1,3D5,3D6,3F1,3F5,2009-200B,2013,"
        "2014,2016,2020,2026,2032-2034,203E,2061-2064,210E,210F,2102,2113,2115,211A,211D,2124,2190-2194,21A6,21D2,21D4,"
        "2200,2202,2203,2205-2209,220F,2211-2213,2215,2218,221A,221D,221E,2220,2225,2227-222E,223C,2243,2245,2248,"
        "2260,2261,2264,2265,226A,226B,2282,2286,2295,2297,22A5,22C5,22EE,22EF,22F1,2308-230B,23DE,23DF,27E8,27E9,"
        "27F5-27FA,1D434-1D467,1D6A4,1D6A5,1D6E2-1D71B"
    ),
    # Bold letters, for vectors.
    "bold": "1D400-1D433",
    # Script capitals (Lagrangian), sans-serif letters (dimensions), bold Greek and bold digits.
    "styled": "210B,2110,2112,211B,2130,2131,2133,1D49C-1D4B5,1D5A0-1D5D3,1D6A8-1D6E1,1D7CE-1D7D7",
    # Every other alphabet.
    "letters": "2100-214F,1D468-1D7FF,1EE00-1EEFF",
}
TEXT_PARTS = {
    "basic": "20-7E,A0,B0-B3,B7,BC,BD,D7,2009-200A,2011,2013,2014,2018,2019,201C,201D,2022,2026,2212",
}
# Literata has one set of shapes for reading and one for large titles. Two files hold just those two, because the font that
# can take every size between them is three times as heavy.
TEXT_FONTS = [
    # family, style, weights, size the shapes are drawn for
    ("Literata", "normal", (400, 600), 18),
    ("Literata", "italic", 400, 18),
    ("Literata Display", "normal", 370, 60),
]


def download(url: str) -> bytes:
    with urllib.request.urlopen(url) as response:
        return response.read()


def characters(ranges: str) -> set[int]:
    found = set()
    for part in ranges.split(","):
        first, _, last = part.partition("-")
        found |= set(range(int(first, 16), int(last or first, 16) + 1))
    return found


def unicode_range(codes: set[int]) -> str:
    spans: list[list[int]] = []
    for code in sorted(codes):
        if spans and spans[-1][1] == code - 1:
            spans[-1][1] = code
        else:
            spans.append([code, code])
    return ", ".join(f"U+{a:X}" if a == b else f"U+{a:X}-{b:X}" for a, b in spans)


def split(source: bytes, name: str, face: str, parts: dict[str, str], last: str, features: list[str]) -> list[str]:
    """Write one file for each part of a font and return the CSS that names them."""
    left = set(TTFont(io.BytesIO(source)).getBestCmap())
    chosen = {}
    for part, ranges in parts.items():
        chosen[part] = characters(ranges) & left
        left -= chosen[part]
    chosen[last] = left

    css = []
    for part, codes in chosen.items():
        options = subset.Options(flavor="woff2", hinting=False, layout_features=features)
        font = subset.load_font(io.BytesIO(source), options)
        subsetter = subset.Subsetter(options)
        subsetter.populate(unicodes=codes)
        subsetter.subset(font)
        file = FOLDER / f"{name}-{part}.woff2"
        subset.save_font(font, str(file), options)
        print(f"{file.name}: {len(codes)} characters, {file.stat().st_size / 1000:.0f} KB")
        css.append(
            f"@font-face {{\n  {face}\n  font-display: swap;\n"
            f'  src: url("./{file.name}") format("woff2");\n  unicode-range: {unicode_range(codes)};\n}}'
        )
    return css


def write_text(name: str, text: str) -> None:
    (FOLDER / name).write_text("\n".join(line.rstrip() for line in text.strip().splitlines()) + "\n")


def main() -> None:
    FOLDER.mkdir(exist_ok=True)
    note = "/* Written by scripts/build-fonts.py. Change the parts there, not here. */"

    # Script letters (ss01), primes (ss04) and dotless letters under accents (dtls). The font's separate shapes for
    # small text (ssty) would more than double the first part, so they are left out.
    math = download(f"{STIX}/fonts/static_otf_woff2/STIXTwoMath-Regular.woff2")
    face = 'font-family: "STIX Two Math";'
    css = split(math, "stix-two-math", face, MATH_PARTS, "symbols", ["dtls", "ss01", "ss04"])
    write_text("math.css", "\n\n".join([note, *css]))
    write_text("STIX-LICENSE.txt", download(f"{STIX}/OFL.txt").decode())

    css = []
    with tarfile.open(fileobj=io.BytesIO(download(LITERATA))) as archive:
        sources = {
            style: archive.extractfile(f"package/files/literata-latin-opsz-{style}.woff2").read()
            for style in ("normal", "italic")
        }
        write_text("Literata-LICENSE.txt", archive.extractfile("package/LICENSE").read().decode())
    for family, style, weight, size in TEXT_FONTS:
        font = instantiateVariableFont(TTFont(io.BytesIO(sources[style])), {"wght": weight, "opsz": size})
        # The parts are written as woff2 later, so this step skips packing.
        font.flavor = None
        source = io.BytesIO()
        font.save(source)
        name = family.lower().replace(" ", "-") + ("-italic" if style == "italic" else "")
        weights = " ".join(map(str, weight)) if isinstance(weight, tuple) else weight
        face = f'font-family: "{family}";\n  font-style: {style};\n  font-weight: {weights};'
        features = ["ccmp", "kern", "liga", "lnum", "mark", "onum", "pnum", "tnum"]
        css += split(source.getvalue(), name, face, TEXT_PARTS, "more", features)
    write_text("text.css", "\n\n".join([note, *css]))


if __name__ == "__main__":
    main()
