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
# One of the mirrors of CTAN, because the address that picks one for you can pick one that turns scripts away.
XCHARTER = "https://ctan.math.illinois.edu/fonts/xcharter-math/XCharter-Math.otf"
XCHARTER_VERSION = "Version 0.77"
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


# Characters that XCharter Math lacks and an equation can ask for: small and other script letters, and rare signs.
# STIX Two Math has them.
STIX_PART = (
    "203C,2100-214F,21AF,2217,23E0,23E1,2571,2572,2609,263A,263C-263E,2640,2642,27C0-27FF,2900-2AFF,1D4B6-1D4CF,"
    "1D4EA-1D503,1D7CA,1D7CB"
)
# The heights of brackets that XCharter leaves too far apart, so that one that grows no longer jumps past what it holds.
BRACKETS = "()[]{}|\u2016\u2308\u2309\u230a\u230b\u27e8\u27e9"
BRACKET_HEIGHTS = (1230, 1370, 1500, 1900, 2050, 2500, 2650, 3100)
BRACKET_WIDTHS = {"()": 520, "[]\u2308\u2309\u230a\u230b": 450, "{}": 570, "\u27e8\u27e9": 510}
# The same for the wide hat and the wide tilde.
WIDE_ACCENTS = "\u0302\u0303"
ACCENT_WIDTHS = (680, 920, 1040, 1290, 1410, 1650, 1770, 2050, 2200)
# The bar of a mean, and the tilde that browsers stretch, which has to be the wide one.
TWINS = {0x203E: 0x305, 0x2DC: 0x303}
PRIMES = {"prime", "dprime", "tprime", "qprime"}
# In thousandths of the size of the letters.
# Firefox leaves out the space that the stylesheet puts over the letters of a root, so its font has it.
BLANK_ROOTS = {"Physica Roots": 0, "Physica Roots Firefox": 190}
MEASURES = {
    # The bar of a fraction comes out one pixel thick, as fine as a minus sign, and stands clear of what is above and below it.
    "FractionRuleThickness": 47,
    "FractionNumeratorDisplayStyleShiftUp": 700,
    "FractionDenominatorDisplayStyleShiftDown": 700,
    "FractionNumDisplayStyleGapMin": 180,
    "FractionDenomDisplayStyleGapMin": 180,
    "FractionNumeratorGapMin": 80,
    "FractionDenominatorGapMin": 80,
    # Exponents and indices stay near their letter, so that a line of text with one keeps its height.
    "SuperscriptShiftUp": 370,
    "SuperscriptShiftUpCramped": 320,
    "SuperscriptBaselineDropMax": 300,
    "SubscriptShiftDown": 240,
    # The line of a root in a sentence or under a bar stays off its letters.
    "RadicalVerticalGap": 120,
    # What stands over and under a sum belongs to it.
    "UpperLimitGapMin": 110,
    "LowerLimitGapMin": 110,
    # A sum or an integral on a line of its own is always the tall one.
    "DisplayOperatorMinHeight": 1800,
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
    assert font["name"].getDebugName(5) == XCHARTER_VERSION, "a new version of XCharter Math: look at its equations first"
    round_v(font)
    name_twins(font)
    offer_choices(font)
    add_sizes(font)
    even_brackets(font)
    constants = font["MATH"].table.MathConstants
    for name, value in MEASURES.items():
        measure = getattr(constants, name)
        if isinstance(measure, int):
            setattr(constants, name, value)
        else:
            measure.Value = value
    font.flavor = None
    refined = io.BytesIO()
    font.save(refined)
    return refined.getvalue()


def lookups_of(font: TTFont, feature: str) -> list[dict]:
    """The substitutions of a feature, each as the table that says which glyph becomes which."""
    gsub = font["GSUB"].table
    at = {index for record in gsub.FeatureList.FeatureRecord if record.FeatureTag == feature for index in record.Feature.LookupListIndex}
    tables = [getattr(table, "ExtSubTable", table) for index in at for table in gsub.LookupList.Lookup[index].SubTable]
    return [table.mapping if hasattr(table, "mapping") else table.alternates for table in tables]


def round_v(font: TTFont) -> None:
    """Take the round v that the font holds as a choice (cv11). Its usual one looks like the Greek nu."""
    round_ones = {}
    for table in lookups_of(font, "cv11"):
        round_ones |= {glyph: other if isinstance(other, str) else other[0] for glyph, other in table.items()}
    for table in font["cmap"].tables:
        if table.isUnicode():
            table.cmap = {code: round_ones.get(glyph, glyph) for code, glyph in table.cmap.items()}


def name_twins(font: TTFont) -> None:
    """Let a character that the font lacks, or that browsers treat better, use the shape of its twin."""
    for table in font["cmap"].tables:
        if table.isUnicode():
            table.cmap |= {code: table.cmap[twin] for code, twin in TWINS.items() if twin in table.cmap}


def offer_choices(font: TTFont) -> None:
    """Of the forms for exponents, keep only the primes, which sit at the right height. And give every script the choices
    that the font has for mathematics, because Chrome doesn't call calligraphic letters mathematics."""
    for table in lookups_of(font, "ssty"):
        for glyph in [glyph for glyph in table if glyph not in PRIMES]:
            del table[glyph]
    scripts = {record.ScriptTag: record.Script for record in font["GSUB"].table.ScriptList.ScriptRecord}
    for script in scripts.values():
        script.DefaultLangSys = scripts["math"].DefaultLangSys


def redraw(font: TTFont, source: str, name: str, width: int, place) -> None:
    """Draw a glyph again with its points moved, under its own name or a new one."""
    top = font["CFF "].cff.topDictIndex[0]
    glyphs = font.getGlyphSet()
    outline = DecomposingRecordingPen(glyphs)
    glyphs[source].draw(outline)
    pen = T2CharStringPen(width, None)
    for operator, points in outline.value:
        getattr(pen, operator)(*(place(x, y) for x, y in points))
    old = top.CharStrings[source]
    drawn = pen.getCharString(old.private, old.globalSubrs)
    if name in top.CharStrings:
        top.CharStrings[name] = drawn
    else:
        top.CharStrings.charStrings[name] = len(top.CharStrings.charStringsIndex)
        top.CharStrings.charStringsIndex.append(drawn)
        order = font.getGlyphOrder()
        if name not in order:
            font.setGlyphOrder([*order, name])
        if name not in top.charset:
            top.charset.append(name)
    font["hmtx"][name] = (width, 0)


def ink(font: TTFont, names: list[str]) -> tuple[float, float]:
    """Where the leftmost and the rightmost point of some glyphs are."""
    glyphs = font.getGlyphSet()
    edges = []
    for name in names:
        pen = BoundsPen(glyphs)
        glyphs[name].draw(pen)
        edges += [pen.bounds[0], pen.bounds[2]]
    return min(edges), max(edges)


def add_sizes(font: TTFont) -> None:
    """Draw brackets and wide accents of the sizes between those of the font, each from the next smaller one."""
    variants = font["MATH"].table.MathVariants
    names = font.getBestCmap()
    # Brackets are centred on the line through a minus sign.
    axis = font["MATH"].table.MathConstants.AxisHeight.Value
    for characters, sizes, tall in ((BRACKETS, BRACKET_HEIGHTS, True), (WIDE_ACCENTS, ACCENT_WIDTHS, False)):
        coverage = variants.VertGlyphCoverage if tall else variants.HorizGlyphCoverage
        constructions = variants.VertGlyphConstruction if tall else variants.HorizGlyphConstruction
        for character in characters:
            base = names[ord(character)]
            records = constructions[coverage.glyphs.index(base)].MathGlyphVariantRecord
            drawn = {record.AdvanceMeasurement: record.VariantGlyph for record in records}
            for size in sizes:
                smaller = max(one for one in drawn if one <= size)
                k = size / smaller
                source, name = drawn[smaller], f"{base}.size{size}"
                width = font["hmtx"][source][0]
                if tall:
                    redraw(font, source, name, width, lambda x, y, k=k: (x, axis + (y - axis) * k))
                else:
                    redraw(font, source, name, round(width * k), lambda x, y, k=k: (x * k, y))
                record = otTables.MathGlyphVariantRecord()
                record.VariantGlyph, record.AdvanceMeasurement = name, size
                records.append(record)
            records.sort(key=lambda record: record.AdvanceMeasurement)


def even_brackets(font: TTFont) -> None:
    """Give a bracket one width at every height. Chrome keeps the place of the widest one free around the smallest."""
    variants = font["MATH"].table.MathVariants
    names = font.getBestCmap()
    done = set()
    for brackets, width in BRACKET_WIDTHS.items():
        for bracket in brackets:
            construction = variants.VertGlyphConstruction[variants.VertGlyphCoverage.glyphs.index(names[ord(bracket)])]
            base = names[ord(bracket)]
            sets = [[record.VariantGlyph] for record in construction.MathGlyphVariantRecord if record.VariantGlyph != base]
            if construction.GlyphAssembly:
                sets.append([part.glyph for part in construction.GlyphAssembly.PartRecords])
            for pieces in sets:
                left, right = ink(font, pieces)
                if len(pieces) > 1 and bracket in "{}":
                    # The two braces share a piece, which is in the middle of both.
                    middle = font["hmtx"][pieces[0]][0] / 2
                    reach = max(middle - left, right - middle)
                    left, right = middle - reach, middle + reach
                k = min(1, (width - 120) / (right - left))
                middle = (left + right) / 2
                # More of the room goes outside, so that a tall one stays off the letter before it.
                shift = (width - (right - left) * k) * (0 if bracket in "{}" else 0.12 if bracket in "([\u2308\u230a\u27e8" else -0.12)
                for piece in set(pieces) - done:
                    redraw(font, piece, piece, width, lambda x, y, k=k, m=middle, s=shift: (width / 2 + s + (x - m) * k, y))
                    done.add(piece)


def split(
    source: bytes, name: str, face: str, parts: dict[str, str], last: str | None, features: list[str], without: set[int] = frozenset()
) -> list[str]:
    """Write one file for each part of a font and return the CSS that names them. What no part lists goes to the last
    one, or is left out when there is none."""
    left = set(TTFont(io.BytesIO(source)).getBestCmap()) - without
    chosen = {}
    for part, ranges in parts.items():
        chosen[part] = characters(ranges) & left
        left -= chosen[part]
    if last:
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
    # Calligraphic letters (ss01), dotless letters under accents (dtls) and primes (ssty). Old-style digits are left out, so that the
    # digits of an equation are of full height though the text around it has the others.
    xcharter = download(XCHARTER)
    original = TTFont(io.BytesIO(xcharter))
    face = 'font-family: "XCharter Math";'
    css = split(refine(xcharter), "xcharter-math", face, MATH_PARTS, "symbols", ["dtls", "ss01", "ssty"])

    # What XCharter lacks. STIX Two draws its letters a little smaller.
    stix = download(f"{STIX}/fonts/static_otf_woff2/STIXTwoMath-Regular.woff2")
    face = 'font-family: "STIX Two Math";\n  size-adjust: 102%;'
    css += split(stix, "stix-two-math", face, {"rest": STIX_PART}, None, ["dtls"], without=set(original.getBestCmap()))
    write_text("math.css", "\n\n".join([note, *css]))
    license = download(f"{STIX}/OFL.txt").decode()
    write_text("STIX-LICENSE.txt", license)
    # XCharter Math has the same licence, and only names it.
    _, _, terms = license.partition("\n")
    write_text("XCharter-LICENSE.txt", f"{original['name'].getDebugName(0)}\n{terms}")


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
