"""Build the four offline A4 downloads from the generated game pages."""
import argparse
import json
import re
import shutil
import subprocess
from functools import lru_cache
from io import BytesIO
from pathlib import Path

from reportlab import rl_config
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.lib.utils import ImageReader
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen.canvas import Canvas

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / "assets/quartet"
PAGES = ("15_gemuesequartett", "15_obstquartett", "15_quartet", "15_fruit_quartet")
WIDTH, HEIGHT = 46 * mm, 69 * mm
LEFT, TOP = (A4[0] - 4 * WIDTH) / 2, (A4[1] - 4 * HEIGHT) / 2
INK, TEAL, MINT = "#081D23", "#007267", "#4CDAC4"
WHITE, RULE = "#FFFFFF", "#95A9A7"
BLS = "https://doi.org/10.25826/Data20251217-134202-0"
LICENSE = "https://creativecommons.org/licenses/by/4.0/"
# Hide original captions on the vegetable engravings. Fruit uses the same
# measured windows as the game. All clipping happens on the PDF canvas.
TRIM = {"A1": 18, "B1": 20, "B2": 23, "B3": 16, "C2": 14, "D2": 14,
        "E3": 11, "F3": 17, "F4": 15, "G1": 35, "G2": 10, "H1": 11,
        "H3": 15, "H4": 11}


def fonts(directory):
    for key, name in (("body", "Sans-Regular"), ("bold", "Sans-Bold"),
                      ("latin", "Serif-Italic"), ("mono", "Mono-Bold")):
        pdfmetrics.registerFont(TTFont(key, str(directory / f"Liberation{name}.ttf")))


def text(pdf, x, y, label, face, size, color=INK, limit=WIDTH, align="left"):
    """Draw on a baseline measured down from the current origin."""
    width = pdfmetrics.stringWidth(label, face, size)
    if width > limit:
        size *= limit / width
        width = limit
    if size < 4.5:
        raise ValueError(f"Undersized label: {label}")
    if align == "right":
        x -= width
    elif align == "center":
        x -= width / 2
    pdf.setFillColor(HexColor(color))
    pdf.setFont(face, size)
    pdf.drawString(x, -y, label)
    return width


def band(pdf, x, y, width, height, color):
    pdf.setFillColor(HexColor(color))
    pdf.rect(x, -y - height, width, height, fill=1, stroke=0)


@lru_cache(maxsize=64)
def plate(path, height):
    # PDF readers do not decode WebP directly. Keep the originals in place
    # and embed JPEG streams at print resolution instead of raw RGB buffers.
    command = shutil.which("magick") or "convert"
    data = subprocess.check_output([command, str(path), "-resize", f"x{height}>",
                                    "-strip", "-quality", "90", "jpeg:-"])
    return ImageReader(BytesIO(data))


def illustration(pdf, card, folder):
    key = card["id"]
    # Allow for unused margins on the scanned page. Aim for 450 dpi on paper.
    ratio = card["view"][3] / card["view"][5] if "view" in card else 1 - TRIM.get(key, 0) / 100
    image = plate(ASSETS / folder / f"{key}.webp", round(18.4 / 25.4 * 450 / ratio))
    w, h = image.getSize()
    if "view" in card:
        x, y, width, height, w, h = card["view"]
    else:
        x, y, width, height = 0, 0, w, h * (1 - TRIM.get(key, 0) / 100)
        if key == "D1":
            x, y, width, height = .079*w, .054*h, .838*w, .859*h
    scale = min(40 * mm / width, 18.4 * mm / height)
    left, top = (WIDTH - width * scale) / 2, 23.1 * mm - height * scale / 2
    pdf.saveState()
    clip = pdf.beginPath()
    if not folder and key in ("B4", "D3"):
        # Exclude catalogue text alongside the two plants.
        points = ([(0, 0), (1, 0), (1, .36), (.8, .56), (.75, .82), (.74, 1),
                   (.32, 1), (.29, .58), (0, .41)] if key == "B4" else
                  [(.03, .12), (.12, .08), (.46, .07), (.46, 0), (.57, 0), (.59, .09),
                   (.88, .10), (.98, .17), (.96, .33), (.78, .69), (.63, .98),
                   (.17, 1), (.03, .92)])
        for i, (u, v) in enumerate(points):
            point = clip.lineTo if i else clip.moveTo
            point(left + u * width * scale, -top - v * height * scale)
        clip.close()
    else:
        clip.rect(left, -top, width * scale, -height * scale)
    pdf.clipPath(clip, stroke=0)
    pdf.drawImage(image, left - x * scale, -top - (h - y) * scale, w * scale, h * scale)
    pdf.restoreState()
    credit = card["credit"].replace("–", "-")
    if card.get("license") == "CC BY 4.0":
        credit += " · CC BY 4.0"
    text(pdf, WIDTH / 2, 34.35 * mm, credit, "body", 5.2, "#455C5E", WIDTH - 3*mm, "center")
    pdf.linkURL(card["url"], (mm, -35*mm, WIDTH-mm, -13.6*mm), relative=1, thickness=0)


def measurement(data, card, i, german):
    value = card["values"][i]
    if value == "-":
        return "–"
    if value == "<LOD":
        return "< " + data["lod"]
    number = str(value).replace(".", ",") if german else str(value)
    return number + " " + data["units"][i]


def draw_card(pdf, data, card, german):
    key = card["id"]
    band(pdf, 0, 0, WIDTH, 5*mm, INK)
    band(pdf, 0, 0, 8.6*mm, 5*mm, MINT)
    text(pdf, 4.3*mm, 3.65*mm, key, "bold", 9.5, align="center")
    text(pdf, 10.1*mm, 3.45*mm, data["groups"][key[0]].upper(), "bold", 7.3, WHITE, 34.4*mm)
    inset = 1.8*mm
    width = text(pdf, inset, 9.75*mm, card["name"], "bold", 12.8, limit=WIDTH-2*inset-4)
    text(pdf, inset+width, 9.75*mm, ".", "bold", 12.8, TEAL)
    text(pdf, inset, 12.85*mm, card["latin"], "latin", 7.2, limit=WIDTH-2*inset)
    illustration(pdf, card, data["folder"])

    band(pdf, 0, 35.2*mm, WIDTH, 4*mm, INK)
    text(pdf, inset, 38.05*mm, data["values"].upper(), "bold", 6.7, WHITE)
    text(pdf, WIDTH-inset, 38.05*mm, data["raw"], "body", 6.6, WHITE, align="right")
    for i, label in enumerate(data["nutrients"]):
        y = (39.2 + i * 3.65) * mm
        if i % 2 == 0:
            band(pdf, 0, y, WIDTH, 3.65*mm, "#EFF6F4")
        amount = measurement(data, card, i, german)
        text(pdf, inset, y+2.68*mm, label, "bold", 7.6, limit=23*mm)
        text(pdf, WIDTH-inset, y+2.68*mm, amount, "mono", 7.6, limit=18.5*mm, align="right")
        if i < 7:
            pdf.setStrokeColor(HexColor(RULE))
            pdf.setLineWidth(.25)
            pdf.line(inset, -y-3.65*mm, WIDTH-inset, -y-3.65*mm)


def cuts(pdf):
    pdf.setStrokeColor(HexColor("#607677"))
    pdf.setLineWidth(.34)
    for i in range(5):
        x, y = LEFT + i * WIDTH, TOP + i * HEIGHT
        pdf.line(x, TOP, x, A4[1]-TOP)
        pdf.line(LEFT, y, A4[0]-LEFT, y)
        for side in (-1, 1):
            edge_x = LEFT if side < 0 else A4[0]-LEFT
            edge_y = TOP if side < 0 else A4[1]-TOP
            pdf.line(x, edge_y+side*.4*mm, x, edge_y+side*2.7*mm)
            pdf.line(edge_x+side*.4*mm, y, edge_x+side*2.7*mm, y)


def margins(pdf, title, page, german, fruit):
    pdf.saveState()
    pdf.translate(0, A4[1])
    text(pdf, 16*mm, 7.15*mm, "LAB 15  /  " + title.upper(), "bold", 7.6, TEAL, 65*mm)
    hint = "Einseitig drucken  ·  100 %" if german else "Print single-sided  ·  100%"
    text(pdf, 128*mm, 7.15*mm, "A4  ·  " + hint + "  ·  46 × 69 mm", "body", 7, limit=85*mm, align="center")
    text(pdf, 194*mm, 7.15*mm, f"0{page+1} / 02", "mono", 7.2, align="right")
    note = "Max Rubner-Institut  ·  BLS 4.0  ·  CC BY 4.0"
    text(pdf, 16*mm, 291.3*mm, note, "body", 6.1, limit=41*mm)
    pdf.linkURL(BLS, (16*mm, -292*mm, 46*mm, -289*mm), relative=1, thickness=0)
    pdf.linkURL(LICENSE, (46*mm, -292*mm, 64*mm, -289*mm), relative=1, thickness=0)
    if fruit:
        source = "Wellcome Library, London · CC BY 4.0"
        legend = ("– keine Angabe  ·  < NWG unter Nachweisgrenze" if german
                  else "– no data  ·  < LOD below detection limit")
        text(pdf, 105*mm, 291.3*mm, legend, "body", 6.1, limit=62*mm, align="center")
    else:
        source = "D1 · Wellcome Collection"
    label = ("Bilddetails" if german else "Plate details") + " · " + source
    text(pdf, 194*mm, 291.3*mm, label, "body", 6.1, limit=55*mm, align="right")
    if fruit:
        pdf.linkURL(LICENSE, (139*mm, -292*mm, 194*mm, -289*mm), relative=1, thickness=0)
    pdf.restoreState()


def render(page, check):
    html = (ROOT / f"{page}.html").read_text(encoding="utf-8")
    data = json.loads(re.search(r'id="quartet-copy">(.+?)</script>', html)[1])
    filename = re.search(r'class="q-print" href="assets/quartet/(\w+\.pdf)"', html)[1]
    title = re.search(r"<h1>([^<]+)<span>", html)[1]
    german = 'lang="de" id="top"' in html
    ids = [card["id"] for card in data["cards"]]
    if ids != [f"{letter}{i}" for letter in "ABCDEFGH" for i in range(1, 5)]:
        raise ValueError(f"Check print order for {page}")
    out = BytesIO()
    pdf = Canvas(out, pagesize=A4, invariant=True, pageCompression=1, lang="de" if german else "en")
    pdf.setTitle(title + " | LAB 15")
    pdf.setAuthor("LAB 15")
    pdf.setCreator("LAB 15 · print-quartets.py")
    pdf.setSubject("32 Karten · 4 × 4 · DIN A4" if german else "32 cards · 4 × 4 · A4")
    pdf.setViewerPreference("PrintScaling", "None")
    for sheet in range(2):
        margins(pdf, title, sheet, german, data["folder"] == "fruit/")
        for i, card in enumerate(data["cards"][sheet*16:(sheet+1)*16]):
            pdf.saveState()
            pdf.translate(LEFT + i%4*WIDTH, A4[1] - TOP - i//4*HEIGHT)
            draw_card(pdf, data, card, german)
            pdf.restoreState()
        cuts(pdf)
        pdf.showPage()
    pdf.save()
    target = ASSETS / filename
    if check:
        if target.read_bytes() != out.getvalue():
            raise SystemExit(f"Outdated print file {target}")
    else:
        target.write_bytes(out.getvalue())
    print(filename, len(out.getvalue()))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--font-dir", type=Path, default=Path("/usr/share/fonts/truetype/liberation"))
    parser.add_argument("--check", action="store_true")
    options = parser.parse_args()
    fonts(options.font_dir)
    rl_config.useA85 = False
    for page in PAGES:
        render(page, options.check)
