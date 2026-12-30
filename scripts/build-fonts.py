#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# dependencies = ["fonttools[woff]==4.60.1"]
# ///
"""Split the fonts into parts, so that a reader downloads only the part a page's characters need.

Usage: uv run scripts/build-fonts.py [math|roots|text]
Writes the font files and their CSS to src/styles/fonts. Run it again only to change the parts below.
"""

import io
import sys
import tarfile
import urllib.request
from pathlib import Path

from fontTools import subset
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.t2CharStringPen import T2CharStringPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont, newTable
from fontTools.ttLib.tables import otTables
from fontTools.ttLib.tables.otData import otData
from fontTools.varLib.instancer import instantiateVariableFont

FOLDER = Path(__file__).resolve().parent.parent / "src/styles/fonts"
STIX = "https://raw.githubusercontent.com/stipub/stixfonts/v2.13b171"
LITERATA = "https://registry.npmjs.org/@fontsource-variable/literata/-/literata-6.0.2.tgz"

# Each character goes to the first part that lists it. What no part lists goes to the last one.
MATH_PARTS = {
    # Letters, digits, Greek and the everyday signs. Most pages need only this. (210E is the italic h.) A browser
    # stretches a bracket, an arrow or a large sign only from this part, so anything that grows belongs here.
    "core": (
        "20-7E,A0,B0,B1,B5,B7,C5,D7,F7,2C6,2C7,2D8-2DA,2DC,302-308,30A,30C,338,20D7,391-3A9,3B1-3C9,3D1,3D5,3D6,3F1,3F5,"
        "2009-200B,2013,2014,2016,2020,2026,2032-2034,203E,2061-2064,210E,210F,2102,2113,2115,211A,211D,2124,"
        "2190-2194,21A6,21A9,21AA,21BC,21C0,21CC,21D0,21D2,21D4,2200,2202-2209,220F-2213,2215,2217,2218,221A,221D,221E,"
        "2220,2223,2225,2227-2230,2234,2235,223C,2243,2245,2248,2250,2254,2260-2262,2264,2265,226A,226B,2272,2273,"
        "2282,2286,2295,2297,22A5,22C0-22C5,22EE,22EF,22F1,2308-230B,23B4,23B5,23DE,23DF,27E6-27E9,27F5-27FA,"
        "2A00-2A02,2A04,2A06,1D434-1D467,1D6A4,1D6A5,1D6E2-1D71B"
    ),
    # Bold letters, for vectors, and the slanted bold ones.
    "bold": "1D400-1D433",
    "bold-italic": "1D468-1D49B,1D71C-1D755",
    # Script capitals (Lagrangian), sans-serif letters (dimensions), bold Greek and bold digits.
    "styled": "210B,2110,2112,211B,2130,2131,2133,1D49C-1D4B5,1D5A0-1D5D3,1D6A8-1D6E1,1D7CE-1D7D7",
    # Number sets and unit operators; Lie algebras, and the real and imaginary parts.
    "double": "210D,2119,1D538-1D56B,1D7D8-1D7E1",
    "fraktur": "210C,2111,211C,2128,212D,1D504-1D537",
    # Every other alphabet.
    "letters": "2100-214F,1D49C-1D7FF,1EE00-1EEFF",
    # The rarer arrows, relations and operators.
    "signs": "2190-23FF,25A0-25FF,27C0-27FF,2900-2AFF",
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


# The width of every root sign, and the measures of fractions and limits, in thousandths of the size of the letters.
ROOT_WIDTH = 850
# Heights of root signs to add to those of STIX. Its smallest is too tall for one letter, and its steps are so far apart
# that a root hangs far below its line.
SMALLEST_ROOT = 860
ROOT_HEIGHTS = (950, 1060, 1290, 1400, 1520, 1680, 2010, 2190, 2540, 2710)
# Where the upright line begins in the pieces of the tallest root.
PIECE_LINE = 849
# Firefox leaves out the space that the stylesheet puts over the letters of a root, so its font has it.
BLANK_ROOTS = {"Physica Roots": 0, "Physica Roots Firefox": 190}
MEASURES = {
    # The bar of a fraction comes out one pixel thick, finer than a minus sign, and stands clear of what is above and below it.
    "FractionRuleThickness": 46,
    "FractionNumeratorDisplayStyleShiftUp": 670,
    "FractionDenominatorDisplayStyleShiftDown": 690,
    "FractionNumDisplayStyleGapMin": 190,
    "FractionDenomDisplayStyleGapMin": 190,
    "FractionNumeratorGapMin": 85,
    "FractionDenominatorGapMin": 85,
    # The line of a root in a sentence or under a bar stays off its letters.
    "RadicalVerticalGap": 120,
    # What stands over and under a sum belongs to it.
    "UpperLimitGapMin": 110,
    "LowerLimitGapMin": 110,
    "LowerLimitBaselineDropMin": 600,
}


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


def with_pieces(font: TTFont, codes: set[int]) -> set[str]:
    """The larger shapes these characters grow into and the pieces those are built from, followed to the end.

    The subsetter follows them only once. A piece that can itself grow is then left pointing at shapes that are gone, and
    browsers answer by ignoring the font's whole table for mathematics: no bracket, root or integral grows any more.
    """
    variants = font["MATH"].table.MathVariants
    grows: dict[str, set[str]] = {}
    for coverage, constructions in (
        (variants.VertGlyphCoverage, variants.VertGlyphConstruction),
        (variants.HorizGlyphCoverage, variants.HorizGlyphConstruction),
    ):
        for glyph, construction in zip(coverage.glyphs, constructions, strict=True):
            shapes = grows.setdefault(glyph, set())
            shapes |= {record.VariantGlyph for record in construction.MathGlyphVariantRecord}
            if construction.GlyphAssembly:
                shapes |= {part.glyph for part in construction.GlyphAssembly.PartRecords}

    names = font.getBestCmap()
    found: set[str] = set()
    waiting = {names[code] for code in codes}
    while waiting:
        glyph = waiting.pop()
        found.add(glyph)
        waiting |= grows.get(glyph, set()) - found
    return found


def refine(source: bytes) -> bytes:
    """Change what browsers would set less well than a good book does."""
    font = TTFont(io.BytesIO(source))
    mend_arrows(font)
    narrow_roots(font)
    add_roots(font)
    constants = font["MATH"].table.MathConstants
    for name, value in MEASURES.items():
        getattr(constants, name).Value = value
    font.flavor = None
    refined = io.BytesIO()
    font.save(refined)
    return refined.getvalue()


def mend_arrows(font: TTFont) -> None:
    """Let → grow. STIX gives its head the join on the wrong side, so browsers can't put a longer line behind it."""
    for construction in font["MATH"].table.MathVariants.HorizGlyphConstruction:
        pieces = construction.GlyphAssembly.PartRecords if construction.GlyphAssembly else []
        if len(pieces) > 1 and pieces[-1].StartConnectorLength == 0:
            last = pieces[-1]
            last.StartConnectorLength, last.EndConnectorLength = last.EndConnectorLength, 0


def narrow_roots(font: TTFont) -> None:
    """Make every size of root as wide as the smallest. Chrome leaves room for the widest one after each root, and the
    larger ones of STIX are half as wide again, which leaves a hole after a root."""
    glyphs = font.getGlyphSet()
    charstrings = font["CFF "].cff.topDictIndex[0].CharStrings
    variants = font["MATH"].table.MathVariants
    root = font.getBestCmap()[0x221A]
    construction = variants.VertGlyphConstruction[variants.VertGlyphCoverage.glyphs.index(root)]
    pieces = [part.glyph for part in construction.GlyphAssembly.PartRecords]
    for name in dict.fromkeys([record.VariantGlyph for record in construction.MathGlyphVariantRecord] + pieces):
        outline = DecomposingRecordingPen(glyphs)
        glyphs[name].draw(outline)
        width = glyphs[name].width
        # The tallest root is built from pieces. Their upright line keeps its thickness, and only the hook is squeezed.
        hook = PIECE_LINE if name in pieces else width
        squeeze = (ROOT_WIDTH - (width - hook)) / hook

        pen = T2CharStringPen(ROOT_WIDTH, None)
        bounds = BoundsPen(None)
        for operator, points in outline.value:
            placed = [(x * squeeze if x <= hook else ROOT_WIDTH - (width - x), y) for x, y in points]
            getattr(pen, operator)(*placed)
            getattr(bounds, operator)(*placed)
        old = charstrings[name]
        charstrings[name] = pen.getCharString(old.private, old.globalSubrs)
        font["hmtx"][name] = (ROOT_WIDTH, round(bounds.bounds[0]))


def add_roots(font: TTFont) -> None:
    """Draw roots of the heights that STIX lacks, each from the next smaller one or from the smallest."""
    glyphs = font.getGlyphSet()
    top_index = font["CFF "].cff.topDictIndex[0]
    charstrings = top_index.CharStrings
    variants = font["MATH"].table.MathVariants
    root = font.getBestCmap()[0x221A]
    construction = variants.VertGlyphConstruction[variants.VertGlyphCoverage.glyphs.index(root)]
    drawn = {record.AdvanceMeasurement: record.VariantGlyph for record in construction.MathGlyphVariantRecord}
    old = charstrings[root]
    first = min(drawn)

    def draw(height: int) -> tuple[object, int]:
        outline = DecomposingRecordingPen(glyphs)
        glyphs[drawn[max((one for one in drawn if one <= height), default=first)]].draw(outline)
        bounds = BoundsPen(None)
        outline.replay(bounds)
        left, bottom, _, top = bounds.bounds
        # The line that runs on over the letters keeps its thickness.
        line = top - 80
        more = height - (top - bottom)
        stretch = (line - bottom + more) / (line - bottom)
        pen = T2CharStringPen(ROOT_WIDTH, None)
        for operator, points in outline.value:
            getattr(pen, operator)(*((x, y + more if y > line else bottom + (y - bottom) * stretch) for x, y in points))
        return pen.getCharString(old.private, old.globalSubrs), round(left)

    # The sign itself becomes the smallest, because browsers try it before the others. Its old shape gets a new name.
    shapes = {height: draw(height) for height in (SMALLEST_ROOT, first, *ROOT_HEIGHTS)}
    order = list(font.getGlyphOrder())
    names = {**drawn, SMALLEST_ROOT: root}
    for height, (shape, left) in shapes.items():
        if height == SMALLEST_ROOT:
            charstrings[root] = shape
            font["hmtx"][root] = (ROOT_WIDTH, left)
            continue
        name = names[height] = f"{root}.h{height}"
        charstrings.charStrings[name] = len(charstrings.charStringsIndex)
        charstrings.charStringsIndex.append(shape)
        if name not in top_index.charset:
            top_index.charset.append(name)
        order.append(name)
        font["hmtx"][name] = (ROOT_WIDTH, left)
    font.setGlyphOrder(order)

    kind = type(construction.MathGlyphVariantRecord[0])
    construction.MathGlyphVariantRecord = []
    for height in sorted(names):
        record = kind()
        record.VariantGlyph, record.AdvanceMeasurement = names[height], height
        construction.MathGlyphVariantRecord.append(record)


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
        subsetter.populate(unicodes=codes, glyphs=with_pieces(font, codes) if "MATH" in font else ())
        subsetter.subset(font)
        if "MATH" in font:
            math_table = font["MATH"].table.MathVariants
            kept = set(font.getGlyphOrder())
            for construction in (*math_table.VertGlyphConstruction, *math_table.HorizGlyphConstruction):
                pieces = construction.GlyphAssembly.PartRecords if construction.GlyphAssembly else []
                assert {piece.glyph for piece in pieces} <= kept, f"{part} lost a piece of a shape that grows"
        file = FOLDER / f"{name}-{part}.woff2"
        subset.save_font(font, str(file), options)
        print(f"{file.name}: {len(codes)} characters, {file.stat().st_size / 1000:.0f} KB")
        css.append(
            f"@font-face {{\n  {face}\n  font-display: swap;\n"
            f'  src: url("./{file.name}") format("woff2");\n  unicode-range: {unicode_range(codes)};\n}}'
        )
    return css


def blank_root(name: str, gap: int) -> None:
    """Write a font that holds one root sign with nothing in it. A browser sets the line of a root on whole pixels and
    its hook between them, so the two never quite meet. With this font it only makes room, and src/styles/math.css draws
    both as one shape. `gap` is the space over the letters."""

    def value(number: int) -> object:
        record = otTables.MathValueRecord()
        record.Value = number
        return record

    def specks(*heights: int) -> object:
        pen = TTGlyphPen(None)
        for y in heights:
            pen.moveTo((0, y))
            pen.lineTo((0, y + 1))
            pen.lineTo((1, y))
            pen.closePath()
        return pen.glyph()

    # Firefox passes over a sign that can't grow, so this one grows by a piece that is two specks.
    glyphs = {".notdef": specks(0), "root": specks(), "piece": specks(0, 199)}
    builder = FontBuilder(1000, isTTF=True)
    builder.setupGlyphOrder(list(glyphs))
    builder.setupCharacterMap({0x221A: "root"})
    builder.setupGlyf(glyphs)
    builder.setupHorizontalMetrics(dict.fromkeys(glyphs, (0, 0)))
    builder.setupHorizontalHeader(ascent=800, descent=-200)
    builder.setupNameTable({"familyName": name, "styleName": "Regular"})
    builder.setupOS2(sTypoAscender=800, usWinAscent=800, usWinDescent=200)
    builder.setupPost()

    measures = {
        "RadicalVerticalGap": gap,
        "RadicalDisplayStyleVerticalGap": gap,
        "RadicalKernBeforeDegree": 60,
        "RadicalKernAfterDegree": -300,
        "RadicalDegreeBottomRaisePercent": 60,
    }
    constants = otTables.MathConstants()
    for kind, field, *_ in next(fields for table, fields in otData if table == "MathConstants"):
        number = measures.get(field, 0)
        setattr(constants, field, value(number) if kind == "MathValueRecord" else number)

    def covers() -> object:
        coverage = otTables.Coverage()
        coverage.glyphs = ["root"]
        return coverage

    # Firefox refuses a table without these two, though they say nothing here.
    info = otTables.MathGlyphInfo()
    info.ExtendedShapeCoverage = info.MathKernInfo = None
    info.MathItalicsCorrectionInfo = otTables.MathItalicsCorrectionInfo()
    info.MathItalicsCorrectionInfo.Coverage = covers()
    info.MathItalicsCorrectionInfo.ItalicsCorrection = [value(0)]
    info.MathTopAccentAttachment = otTables.MathTopAccentAttachment()
    info.MathTopAccentAttachment.TopAccentCoverage = covers()
    info.MathTopAccentAttachment.TopAccentAttachment = [value(0)]

    itself = otTables.MathGlyphVariantRecord()
    itself.VariantGlyph, itself.AdvanceMeasurement = "root", 1
    grown = otTables.MathGlyphConstruction()
    grown.MathGlyphVariantRecord = [itself]
    grown.GlyphAssembly = otTables.GlyphAssembly()
    grown.GlyphAssembly.ItalicsCorrection = value(0)
    grown.GlyphAssembly.PartRecords = []
    for repeats in (0, 1):
        part = otTables.GlyphPartRecord()
        part.glyph, part.FullAdvance, part.PartFlags = "piece", 200, repeats
        part.StartConnectorLength = part.EndConnectorLength = 190
        grown.GlyphAssembly.PartRecords.append(part)
    variants = otTables.MathVariants()
    variants.MinConnectorOverlap = 0
    variants.VertGlyphCoverage, variants.HorizGlyphCoverage = covers(), None
    variants.VertGlyphConstruction, variants.HorizGlyphConstruction = [grown], []

    math = newTable("MATH")
    math.table = otTables.MATH()
    math.table.Version = 0x10000
    math.table.MathConstants, math.table.MathGlyphInfo, math.table.MathVariants = constants, info, variants
    builder.font["MATH"] = math
    builder.font.flavor = "woff2"
    builder.save(FOLDER / f"{name.lower().replace(' ', '-')}.woff2")


def write_text(name: str, text: str) -> None:
    (FOLDER / name).write_text("\n".join(line.rstrip() for line in text.strip().splitlines()) + "\n")


def main() -> None:
    only = sys.argv[1] if len(sys.argv) > 1 else None
    FOLDER.mkdir(exist_ok=True)
    note = "/* Written by scripts/build-fonts.py. Change the parts there, not here. */"

    if only in (None, "roots"):
        css = []
        for name, gap in BLANK_ROOTS.items():
            blank_root(name, gap)
            file = f"{name.lower().replace(' ', '-')}.woff2"
            css.append(f'@font-face {{\n  font-family: "{name}";\n  src: url("./{file}") format("woff2");\n}}')
        write_text("roots.css", "\n\n".join([note, *css]))

    if only in (None, "math"):
        build_math(note)
    if only in (None, "text"):
        build_text(note)


def build_math(note: str) -> None:
    # Script letters (ss01), primes (ss04) and dotless letters under accents (dtls). The font's separate shapes for
    # small text (ssty) would more than double the first part, so they are left out.
    math = refine(download(f"{STIX}/fonts/static_otf_woff2/STIXTwoMath-Regular.woff2"))
    face = 'font-family: "STIX Two Math";'
    css = split(math, "stix-two-math", face, MATH_PARTS, "symbols", ["dtls", "ss01", "ss04"])
    write_text("math.css", "\n\n".join([note, *css]))
    write_text("STIX-LICENSE.txt", download(f"{STIX}/OFL.txt").decode())


def build_text(note: str) -> None:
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
