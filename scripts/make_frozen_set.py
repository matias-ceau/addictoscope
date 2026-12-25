"""Render the frozen evaluation set of fictional documents.

The annotated texts in ``data/anonymized/jeu-fige/sources`` are the only
place where a document and its truth are written. This script strips the
marks, renders each document and writes ``verite.json``.

    uv run --with pillow --with numpy python scripts/make_frozen_set.py --hand-font PatrickHand-Regular.ttf

The set is frozen: this script is kept to show how it was made, not to be run
again. The font (OFL, Google Fonts) only draws the handwriting of one scan.

Marks: ``{n:NAME}`` identifier with its category, ``[text]`` clinical passage
to keep, ``<text>`` care structure, neither required nor forbidden to mask.
Layout: ``!`` title, ``#`` heading, ``>`` right-aligned, ``-`` bullet,
``| a | b |`` table row, ``~`` handwriting up to the end of the cell or line.
"""

from __future__ import annotations

import argparse
import json
import re
import subprocess
import tempfile
from pathlib import Path
from xml.sax.saxutils import escape

import numpy as np
from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH
from PIL import Image, ImageFilter
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer, Table

SET_DIR = Path(__file__).resolve().parent.parent / "data" / "anonymized" / "jeu-fige"
FONTS = Path("/usr/share/fonts/liberation")
CATEGORIES = {
    "n": "nom",
    "p": "prenom",
    "d": "naissance",
    "i": "numero",
    "t": "telephone",
    "m": "courriel",
    "a": "adresse",
    "c": "commune",
    "e": "employeur-ecole",
    "s": "association",
    "x": "autre",
}
# (output suffix, scan look, body font)
FORMATS = {
    "01": ("pdf", "photocopy", "LiberationSerif"),
    "02": ("pdf", "fax", "LiberationSans"),
    "03": ("pdf", "form", "LiberationSans"),
    "04": ("pdf", "photo", "LiberationSans"),
    "05": ("pdf", None, "LiberationSans"),
    "06": ("docx", None, None),
    "07": ("txt", None, None),
    "08": ("pdf", None, "LiberationSerif"),
    "09": ("txt", None, None),
    "10": ("docx", None, None),
}
MARK = re.compile(r"\{([a-z]):([^{}]*)\}|\[([^\[\]]*)\]|<([^<>{}]*)>")


def strip(source: str) -> str:
    return MARK.sub(lambda m: next(g for g in m.groups()[1:] if g is not None), source)


def truth(source: str) -> dict[str, object]:
    identifiers: dict[tuple[str, str], int] = {}
    keep: list[str] = []
    neutral: list[str] = []
    for m in MARK.finditer(source):
        code, value, kept, structure = m.groups()
        if code:
            key = (value, CATEGORIES[code])
            identifiers[key] = identifiers.get(key, 0) + 1
        elif kept is not None:
            assert "{" not in kept, kept
            keep.append(kept)
        else:
            neutral.append(structure)
    rest = MARK.sub("\n", source)
    for value, _ in identifiers:
        assert not re.search(rf"(?<!\w){re.escape(value)}(?!\w)", rest), (
            f"unmarked: {value}"
        )
    return {
        "identifiants": [
            {"valeur": v, "categorie": c, "occurrences": n}
            for (v, c), n in identifiers.items()
        ],
        "a_garder": keep,
        "neutre": neutral,
    }


def cells(line: str) -> list[str]:
    return [c.strip() for c in line.strip().strip("|").split("|")]


def render_pdf(text: str, out: Path, font: str) -> None:
    for suffix in ("Regular", "Bold"):
        pdfmetrics.registerFont(
            TTFont(f"{font}-{suffix}", FONTS / f"{font}-{suffix}.ttf")
        )
    body = ParagraphStyle(
        "body", fontName=f"{font}-Regular", fontSize=10.3, leading=13.4
    )
    bold = ParagraphStyle(
        "bold", parent=body, fontName=f"{font}-Bold", spaceBefore=5, spaceAfter=2
    )
    title = ParagraphStyle(
        "title",
        parent=bold,
        fontSize=13,
        leading=17,
        alignment=1,
        spaceBefore=8,
        spaceAfter=8,
    )
    right = ParagraphStyle("right", parent=body, alignment=2)
    bullet = ParagraphStyle("bullet", parent=body, leftIndent=12, bulletIndent=2)

    def para(raw: str, style: ParagraphStyle) -> Paragraph:
        printed, tilde, hand = raw.partition("~")
        html = escape(printed)
        if tilde:
            html += f'<font name="Hand" size="13" color="#1b2f7a">{escape(hand)}</font>'
        return Paragraph(html, style)

    flow: list[object] = []
    rows: list[list[Paragraph]] = []

    def flush() -> None:
        if rows:
            width = A4[0] - 100
            share = [0.5, 0.2, 0.3] if len(rows[0]) == 3 else [0.3, 0.7]
            table = Table([*rows], colWidths=[width * s for s in share])
            table.setStyle(
                [
                    ("GRID", (0, 0), (-1, -1), 0.5, colors.grey),
                    ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
                ]
            )
            flow.extend([table, Spacer(1, 6)])
            rows.clear()

    for i, line in enumerate(text.splitlines()):
        if line.startswith("|"):
            rows.append([para(c, body) for c in cells(line)])
            continue
        flush()
        if not line.strip():
            flow.append(Spacer(1, 6))
        elif line.startswith("! "):
            flow.append(para(line[2:], title))
        elif line.startswith("# "):
            flow.append(para(line[2:], bold))
        elif line.startswith("> "):
            flow.append(para(line[2:], right))
        elif line.startswith("- "):
            flow.append(Paragraph(escape(line[2:]), bullet, bulletText="-"))
        else:
            flow.append(para(line, bold if i == 0 else body))
    flush()
    SimpleDocTemplate(str(out), pagesize=A4, leftMargin=50, rightMargin=50, topMargin=40, bottomMargin=40,
                      title="Document fictif").build(flow)  # fmt: skip


def degrade(page: Image.Image, look: str, rng: np.random.Generator) -> Image.Image:
    angle = {"photocopy": 0.7, "fax": -0.4, "form": -1.1, "photo": 1.6}[look]
    page = page.convert("RGB").rotate(
        angle, resample=Image.Resampling.BICUBIC, expand=False, fillcolor="white"
    )
    if look == "photo":
        w, h = page.size
        # Perspective of a sheet photographed from slightly below, on a desk.
        quad = (
            -0.02 * w,
            -0.02 * h,
            -0.05 * w,
            1.03 * h,
            1.04 * w,
            1.02 * h,
            1.02 * w,
            -0.03 * h,
        )
        page = page.transform(
            (w, h),
            Image.Transform.QUAD,
            quad,
            Image.Resampling.BICUBIC,
            fillcolor=(112, 92, 74),
        )
    page = page.filter(ImageFilter.GaussianBlur(0.9 if look == "photo" else 0.6))
    data = np.asarray(page).astype(float)
    h, w = data.shape[:2]
    y, x = np.mgrid[0:h, 0:w]
    if look == "photocopy":
        data = 255 - (255 - data) * 0.82
        data -= 70 * np.exp(-x / (0.012 * w))[..., None]
        specks = rng.random((h, w)) > 0.9997
        data[specks] = 60
    elif look == "photo":
        shade = 0.62 + 0.36 * (x / w) * (1 - 0.35 * y / h)
        data = data * shade[..., None] * np.array([1.0, 0.965, 0.89])
    elif look == "form":
        data = data * np.array([0.97, 0.97, 0.95]) - 6
    data += rng.normal(0, 7 if look != "fax" else 22, (h, w, 1))
    if look == "fax":
        data[rng.integers(0, h, 5)] = 255
        page = Image.fromarray(np.clip(data, 0, 255).astype("uint8")).convert("L")
        return page.point(lambda v: 255 if v > 150 else 0).convert("1")
    image = Image.fromarray(np.clip(data, 0, 255).astype("uint8"))
    return image.convert("L") if look == "photocopy" else image


def render_scan(text: str, out: Path, look: str, font: str) -> None:
    rng = np.random.default_rng(2025)
    dpi = {"photocopy": 200, "fax": 200, "form": 200, "photo": 180}[look]
    with tempfile.TemporaryDirectory() as tmp:
        clean = Path(tmp) / "clean.pdf"
        render_pdf(text, clean, font)
        subprocess.run(
            ["pdftoppm", "-r", str(dpi), "-png", str(clean), f"{tmp}/page"], check=True
        )
        pages = [
            degrade(Image.open(p), look, rng)
            for p in sorted(Path(tmp).glob("page*.png"))
        ]
    options = {} if look == "fax" else {"quality": 62}
    pages[0].save(
        out, save_all=True, append_images=pages[1:], resolution=dpi, **options
    )


def render_docx(text: str, out: Path) -> None:
    doc = Document()
    table = None
    for line in text.splitlines():
        if line.startswith("|"):
            values = cells(line)
            table = table or doc.add_table(rows=0, cols=len(values), style="Table Grid")
            for cell, value in zip(table.add_row().cells, values, strict=True):
                cell.text = value
            continue
        table = None
        if not line.strip():
            continue
        if line.startswith("! "):
            doc.add_heading(line[2:], level=1)
        elif line.startswith("# "):
            doc.add_heading(line[2:], level=2)
        elif line.startswith("- "):
            doc.add_paragraph(line[2:], style="List Bullet")
        elif line.startswith("> "):
            doc.add_paragraph(line[2:]).alignment = WD_ALIGN_PARAGRAPH.RIGHT
        else:
            doc.add_paragraph(line)
    doc.save(str(out))


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--hand-font", type=Path, required=True)
    pdfmetrics.registerFont(TTFont("Hand", parser.parse_args().hand_font))
    result: dict[str, object] = {}
    for path in sorted((SET_DIR / "sources").glob("*.txt")):
        source = path.read_text(encoding="utf-8")
        suffix, look, font = FORMATS[path.name[:2]]
        out = SET_DIR / f"{path.stem}.{suffix}"
        text = strip(source)
        if suffix == "txt":
            out.write_text(text, encoding="utf-8")
        elif suffix == "docx":
            render_docx(text, out)
        elif look:
            render_scan(text, out, look, font or "")
        else:
            render_pdf(text, out, font or "")
        result[out.name] = {"scan": look is not None, **truth(source)}
    (SET_DIR / "verite.json").write_text(
        json.dumps(result, ensure_ascii=False, indent=1) + "\n", encoding="utf-8"
    )


if __name__ == "__main__":
    main()
