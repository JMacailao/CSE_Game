# -*- coding: utf-8 -*-
"""Builds the four PDF deliverables of the 180-item unofficial CSE mock examination.

Usage:  python3 build.py   (outputs go to ../output)
"""
import os
import random
import re
import sys

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from pypdf import PdfReader, PdfWriter
from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER, TA_LEFT, TA_JUSTIFY
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas as rl_canvas
from reportlab.platypus import (BaseDocTemplate, Frame, Image, KeepTogether, PageBreak, PageTemplate,
                                Paragraph, Spacer, Table, TableStyle, CondPageBreak)

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import content  # noqa: E402

OUT = os.path.join(HERE, "..", "output")
FIG = os.path.join(HERE, "..", "build_figures")
os.makedirs(OUT, exist_ok=True)
os.makedirs(FIG, exist_ok=True)

W, H = A4
LETTERS = "ABCDE"
TITLE = "Civil Service Examination 180-Item Mock Test"
TAG = "UNOFFICIAL CSE PRACTICE TEST"

# ------------------------------------------------------------------ fonts
FD = "/usr/share/fonts/truetype/dejavu/"
FL = "/usr/share/fonts/truetype/liberation/"
# "DejaVu" is the internal alias of the body font family (Liberation Sans has full ₱/×/÷ coverage + italics)
pdfmetrics.registerFont(TTFont("DejaVu", FL + "LiberationSans-Regular.ttf"))
pdfmetrics.registerFont(TTFont("DejaVu-Bold", FL + "LiberationSans-Bold.ttf"))
pdfmetrics.registerFont(TTFont("DejaVu-Oblique", FL + "LiberationSans-Italic.ttf"))
pdfmetrics.registerFont(TTFont("DejaVu-BoldOblique", FL + "LiberationSans-BoldItalic.ttf"))
pdfmetrics.registerFont(TTFont("DejaVuMono", FD + "DejaVuSansMono.ttf"))
pdfmetrics.registerFont(TTFont("DejaVuSerif", FD + "DejaVuSerif.ttf"))
pdfmetrics.registerFont(TTFont("DejaVuSerif-Bold", FD + "DejaVuSerif-Bold.ttf"))
from reportlab.pdfbase.pdfmetrics import registerFontFamily  # noqa: E402
registerFontFamily("DejaVu", normal="DejaVu", bold="DejaVu-Bold", italic="DejaVu-Oblique",
                   boldItalic="DejaVu-BoldOblique")

BODY = 9.6


def S(name, **kw):
    base = dict(fontName="DejaVu", fontSize=BODY, leading=BODY * 1.38)
    base.update(kw)
    return ParagraphStyle(name, **base)


st_q = S("q", leftIndent=24, firstLineIndent=-24)
st_choice = S("c", fontSize=BODY - 0.3, leading=(BODY - 0.3) * 1.3, leftIndent=13, firstLineIndent=-13)
st_dir = S("dir", fontSize=BODY - 0.4, leading=(BODY - 0.4) * 1.4)
st_pass = S("pass", fontName="DejaVuSerif", fontSize=BODY - 0.2, leading=(BODY - 0.2) * 1.5,
            alignment=TA_JUSTIFY)
st_pass_t = S("passt", fontName="DejaVu-Bold", fontSize=BODY, spaceAfter=3)
st_sec = S("sec", fontName="DejaVu-Bold", fontSize=12.5, leading=16, textColor=colors.white)
st_sec_sub = S("secsub", fontSize=8.5, leading=11, textColor=colors.white)
st_cap = S("cap", fontName="DejaVu-Bold", fontSize=8.8, alignment=TA_CENTER, leading=11)
st_center = S("ctr", alignment=TA_CENTER)
st_small = S("small", fontSize=8.2, leading=11)
st_cell = S("cell", fontSize=8.6, leading=11)
st_cell_b = S("cellb", fontName="DejaVu-Bold", fontSize=8.6, leading=11)


# ------------------------------------------------------------------ text helpers
def fmt(s):
    """Typographic clean-up: peso sign, multiplication, minus, arrows."""
    s = re.sub(r"(?<![A-Za-z])P(?=\d)", "₱", s)
    s = re.sub(r"(?<=[\d)%]) x (?=[\d(])", " × ", s)
    s = re.sub(r"(?<=[\d)]) - (?=[\d(])", " − ", s)
    s = s.replace(" -> ", " → ").replace("->", "→")
    return s


# ------------------------------------------------------------------ answer placement
def assign_answers():
    rng = random.Random(20261206)
    counts = [0] * 5
    items = []
    n = 0
    last_pos = []
    for b in content.BLOCKS:
        if b["type"] != "q":
            continue
        n += 1
        if b["fixed"]:
            opts, ai = b["fixed"]
            opts = list(opts)
        else:
            wrongs = list(b["wrongs"])
            keep = [w for w in wrongs if w in content.KEEP_LAST]
            free = [w for w in wrongs if w not in content.KEEP_LAST]
            allowed = [0, 1, 2, 3] if keep else [0, 1, 2, 3, 4]
            # avoid three identical letters in a row
            if len(last_pos) >= 2 and last_pos[-1] == last_pos[-2] and last_pos[-1] in allowed and len(allowed) > 1:
                allowed = [a for a in allowed if a != last_pos[-1]]
            m = min(counts[a] for a in allowed)
            cands = [a for a in allowed if counts[a] == m]
            ai = rng.choice(cands)
            rng.shuffle(free)
            slots = 5 - len(keep)
            opts = [None] * slots
            opts[ai] = b["correct"]
            it = iter(free)
            for i in range(slots):
                if opts[i] is None:
                    opts[i] = next(it)
            opts += keep
        assert len(opts) == 5 and len(set(opts)) == 5, (n, opts)
        counts[ai] += 1
        last_pos.append(ai)
        b["n"] = n
        b["opts"] = opts
        b["ans"] = ai
        items.append(b)
    assert n == 180, n
    return items, counts


ITEMS, COUNTS = assign_answers()


# ------------------------------------------------------------------ figures
def make_figures():
    plt.rcParams.update({"font.family": "DejaVu Sans", "font.size": 10})
    # Figure 1: grouped bar
    years = ["2020", "2021", "2022", "2023", "2024"]
    prof = [1200, 1500, 1800, 2400, 2100]
    sub = [800, 900, 1000, 1200, 1400]
    fig, ax = plt.subplots(figsize=(7.2, 3.6), dpi=220)
    x = range(len(years))
    w = 0.38
    b1 = ax.bar([i - w / 2 for i in x], prof, w, color="#3a3a3a", edgecolor="black", label="Professional")
    b2 = ax.bar([i + w / 2 for i in x], sub, w, color="white", edgecolor="black", hatch="////",
                label="Subprofessional")
    for bars in (b1, b2):
        for r in bars:
            ax.text(r.get_x() + r.get_width() / 2, r.get_height() + 40, "{:,}".format(int(r.get_height())),
                    ha="center", va="bottom", fontsize=8.5)
    ax.set_xticks(list(x))
    ax.set_xticklabels(years)
    ax.set_ylim(0, 2800)
    ax.set_yticks(range(0, 2801, 400))
    ax.set_ylabel("Number of applicants")
    ax.yaxis.grid(True, color="#bbbbbb", linewidth=0.6)
    ax.set_axisbelow(True)
    ax.spines[["top", "right"]].set_visible(False)
    ax.legend(frameon=False, loc="upper left", ncol=2)
    fig.tight_layout()
    fig.savefig(os.path.join(FIG, "bar.png"))
    plt.close(fig)

    # Figure 2: line graph
    months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"]
    kwh = [4200, 3800, 4500, 5400, 5600, 4900]
    fig, ax = plt.subplots(figsize=(7.2, 3.3), dpi=220)
    ax.plot(months, kwh, color="black", marker="o", markersize=6, markerfacecolor="white", linewidth=1.8)
    for m, v in zip(months, kwh):
        ax.annotate("{:,}".format(v), (m, v), textcoords="offset points", xytext=(0, 9), ha="center", fontsize=8.5)
    ax.set_ylim(3000, 6200)
    ax.set_yticks(range(3000, 6201, 500))
    ax.set_ylabel("Consumption (kWh)")
    ax.yaxis.grid(True, color="#bbbbbb", linewidth=0.6)
    ax.set_axisbelow(True)
    ax.spines[["top", "right"]].set_visible(False)
    fig.tight_layout()
    fig.savefig(os.path.join(FIG, "line.png"))
    plt.close(fig)

    # Figure 3: pie chart
    labels = ["College graduate", "Master's degree", "Doctorate", "Vocational/Technical", "High school"]
    vals = [45, 20, 5, 18, 12]
    fills = ["#ffffff", "#bdbdbd", "#2b2b2b", "#e6e6e6", "#7a7a7a"]
    hatches = ["", "", "", "....", "////"]
    fig, ax = plt.subplots(figsize=(7.2, 3.4), dpi=220)
    wedges, _ = ax.pie(vals, colors=fills, startangle=90, counterclock=False,
                       wedgeprops=dict(edgecolor="black", linewidth=1))
    for wdg, h in zip(wedges, hatches):
        wdg.set_hatch(h)
    ax.legend(wedges, ["%s - %d%%" % (l, v) for l, v in zip(labels, vals)], loc="center left",
              bbox_to_anchor=(1.0, 0.5), frameon=False, fontsize=9.5)
    import math
    ang = 90
    for v in vals:
        mid = math.radians(ang - v * 3.6 / 2)
        ang -= v * 3.6
        col = "white" if v == 5 else "black"
        r = 0.68 if v > 6 else 0.80
        ax.text(r * math.cos(mid), r * math.sin(mid), "%d%%" % v, ha="center", va="center", fontsize=9,
                fontweight="bold", color=col,
                bbox=None if v == 5 else dict(boxstyle="round,pad=0.15", fc="white", ec="none"))
    ax.set_aspect("equal")
    fig.tight_layout()
    fig.savefig(os.path.join(FIG, "pie.png"))
    plt.close(fig)


# ------------------------------------------------------------------ flowable builders
def section_banner(title, rng, subtitle=""):
    inner = [Paragraph(fmt(title), st_sec), Paragraph(rng + (" • " + subtitle if subtitle else ""), st_sec_sub)]
    t = Table([[inner]], colWidths=[W - 2 * 18 * mm])
    t.setStyle(TableStyle([("BACKGROUND", (0, 0), (-1, -1), colors.black),
                           ("LEFTPADDING", (0, 0), (-1, -1), 8), ("TOPPADDING", (0, 0), (-1, -1), 6),
                           ("BOTTOMPADDING", (0, 0), (-1, -1), 6)]))
    return t


def dir_box(text):
    t = Table([[Paragraph("<b>DIRECTIONS:</b> " + fmt(text), st_dir)]], colWidths=[W - 2 * 18 * mm])
    t.setStyle(TableStyle([("BOX", (0, 0), (-1, -1), 0.8, colors.black),
                           ("BACKGROUND", (0, 0), (-1, -1), colors.HexColor("#f0f0f0")),
                           ("LEFTPADDING", (0, 0), (-1, -1), 7), ("RIGHTPADDING", (0, 0), (-1, -1), 7),
                           ("TOPPADDING", (0, 0), (-1, -1), 5), ("BOTTOMPADDING", (0, 0), (-1, -1), 5)]))
    return t


def passage_box(title, text):
    t = Table([[[Paragraph(title, st_pass_t), Paragraph(fmt(text), st_pass)]]], colWidths=[W - 2 * 18 * mm])
    t.setStyle(TableStyle([("BOX", (0, 0), (-1, -1), 0.8, colors.black),
                           ("LEFTPADDING", (0, 0), (-1, -1), 10), ("RIGHTPADDING", (0, 0), (-1, -1), 10),
                           ("TOPPADDING", (0, 0), (-1, -1), 7), ("BOTTOMPADDING", (0, 0), (-1, -1), 8)]))
    return t


def figure_flow(key, caption):
    path = os.path.join(FIG, key + ".png")
    from PIL import Image as PILImage
    iw, ih = PILImage.open(path).size
    width = 400 if key != "pie" else 420
    img = Image(path, width=width, height=width * ih / iw)
    t = Table([[Paragraph(caption, st_cap)], [img]], colWidths=[W - 2 * 18 * mm])
    t.setStyle(TableStyle([("BOX", (0, 0), (-1, -1), 0.8, colors.black), ("ALIGN", (0, 0), (-1, -1), "CENTER"),
                           ("TOPPADDING", (0, 0), (-1, -1), 5), ("BOTTOMPADDING", (0, 0), (-1, -1), 5)]))
    return t


def data_table(rows, caption, col_widths):
    data = []
    for r, row in enumerate(rows):
        stl = st_cell_b if (r == 0 or row[0] in ("TOTAL", "Letter", "Code")) else st_cell
        data.append([Paragraph(fmt(c), stl) for c in row])
    t = Table(data, colWidths=col_widths, hAlign="CENTER")
    style = [("GRID", (0, 0), (-1, -1), 0.7, colors.black), ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
             ("TOPPADDING", (0, 0), (-1, -1), 3), ("BOTTOMPADDING", (0, 0), (-1, -1), 3)]
    if len(rows) > 2:
        style += [("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#d9d9d9")),
                  ("BACKGROUND", (0, -1), (-1, -1), colors.HexColor("#eeeeee"))]
    else:
        style += [("BACKGROUND", (0, 0), (0, -1), colors.HexColor("#d9d9d9")), ("ALIGN", (0, 0), (-1, -1), "CENTER")]
    t.setStyle(TableStyle(style))
    return [Paragraph(caption, st_cap), Spacer(1, 3), t]


def choice_table(opts):
    plain = [re.sub(r"<[^>]+>", "", o) for o in opts]
    mx = max(len(p) for p in plain)
    avail = W - 2 * 18 * mm - 24
    cells = [Paragraph("<b>%s.</b>&nbsp;%s" % (LETTERS[i], fmt(o)), st_choice) for i, o in enumerate(opts)]
    if mx <= 15:
        data, cw = [cells], [avail / 5] * 5
    elif mx <= 34:
        data = [[cells[0], cells[1], cells[2]], [cells[3], cells[4], ""]] if mx <= 22 else \
               [[cells[0], cells[1]], [cells[2], cells[3]], [cells[4], ""]]
        n = len(data[0])
        cw = [avail / n] * n
    else:
        data, cw = [[c] for c in cells], [avail]
    t = Table(data, colWidths=cw, hAlign="LEFT")
    t.setStyle(TableStyle([("LEFTPADDING", (0, 0), (-1, -1), 0), ("RIGHTPADDING", (0, 0), (-1, -1), 6),
                           ("TOPPADDING", (0, 0), (-1, -1), 1.2), ("BOTTOMPADDING", (0, 0), (-1, -1), 1.2),
                           ("VALIGN", (0, 0), (-1, -1), "TOP")]))
    wrapper = Table([[t]], colWidths=[avail + 24])
    wrapper.setStyle(TableStyle([("LEFTPADDING", (0, 0), (-1, -1), 24), ("RIGHTPADDING", (0, 0), (-1, -1), 0),
                                 ("TOPPADDING", (0, 0), (-1, -1), 2), ("BOTTOMPADDING", (0, 0), (-1, -1), 0)]))
    return wrapper


def question_flow(b):
    return [Paragraph("<b>%d.</b>&nbsp;&nbsp;%s" % (b["n"], fmt(b["stem"])), st_q), choice_table(b["opts"]),
            Spacer(1, 8.5)]


# ------------------------------------------------------------------ page decoration
class NumberedCanvas(rl_canvas.Canvas):
    """Canvas that writes 'Page X of Y' after all pages are known."""
    footer_left = ""
    extra_pages = 0
    header_text = ""

    def __init__(self, *a, **kw):
        super().__init__(*a, **kw)
        self._saved = []

    def showPage(self):
        self._saved.append(dict(self.__dict__))
        self._startPage()

    def save(self):
        total = len(self._saved) + self.extra_pages
        for i, state in enumerate(self._saved):
            self.__dict__.update(state)
            self._decorate(i + 1, total)
            super().showPage()
        super().save()

    def _decorate(self, num, total):
        self.setFont("DejaVu", 7.6)
        self.setStrokeColor(colors.black)
        self.setLineWidth(0.5)
        self.line(18 * mm, 14 * mm, W - 18 * mm, 14 * mm)
        self.drawString(18 * mm, 10 * mm, self.footer_left)
        self.drawRightString(W - 18 * mm, 10 * mm, "Page %d of %d" % (num, total))
        if num > 1 and self.header_text:
            self.line(18 * mm, H - 13 * mm, W - 18 * mm, H - 13 * mm)
            self.drawString(18 * mm, H - 11.5 * mm, self.header_text)
            self.drawRightString(W - 18 * mm, H - 11.5 * mm, TAG)


def make_canvas(footer_left, header_text="", extra_pages=0):
    return type("NC", (NumberedCanvas,), dict(footer_left=footer_left, header_text=header_text,
                                               extra_pages=extra_pages))


def doc_template(path):
    doc = BaseDocTemplate(path, pagesize=A4, leftMargin=18 * mm, rightMargin=18 * mm, topMargin=17 * mm,
                          bottomMargin=18 * mm, title=TITLE, author="Unofficial CSE Practice Material")
    frame = Frame(doc.leftMargin, doc.bottomMargin, doc.width, doc.height, id="f", leftPadding=0,
                  rightPadding=0, topPadding=0, bottomPadding=0)
    doc.addPageTemplates([PageTemplate(id="p", frames=[frame])])
    return doc


# ------------------------------------------------------------------ cover page (exam)
def info_table(rows, widths):
    t = Table([[Paragraph("<b>%s</b>" % a, st_cell), Paragraph(b, st_cell)] for a, b in rows], colWidths=widths)
    t.setStyle(TableStyle([("GRID", (0, 0), (-1, -1), 0.7, colors.black),
                           ("BACKGROUND", (0, 0), (0, -1), colors.HexColor("#e6e6e6")),
                           ("VALIGN", (0, 0), (-1, -1), "MIDDLE"), ("TOPPADDING", (0, 0), (-1, -1), 4),
                           ("BOTTOMPADDING", (0, 0), (-1, -1), 4)]))
    return t


COVERAGE = [
    ("I", "Graphs, Charts, Tables, and Data Interpretation", "1 – 10", "10"),
    ("II", "Vocabulary: Synonyms and Antonyms", "11 – 30", "20"),
    ("III", "Idiomatic Expressions, Grammar, and Correct Spelling", "31 – 50", "20"),
    ("IV", "Analogy, Analytical Ability, and Logical Reasoning", "51 – 70", "20"),
    ("V", "Reading Comprehension (English and Filipino)", "71 – 90", "20"),
    ("VI", "Paragraph Organization", "91 – 105", "15"),
    ("VII", "Clerical Operations", "106 – 115", "10"),
    ("VIII", "Philippine Constitution, General Information, RA 6713, Human Rights, Peace, and Environmental Protection",
     "116 – 130", "15"),
    ("IX", "Numerical Reasoning: Number Series, Fractions, Percentages, Ratios, Algebra, and Word Problems",
     "131 – 180", "50"),
]


def coverage_table():
    data = [[Paragraph("<b>%s</b>" % h, st_cell) for h in ("Part", "Subject Area", "Items", "No.")]]
    for p, s, r, n in COVERAGE:
        data.append([Paragraph(p, st_cell), Paragraph(s, st_cell), Paragraph(r, st_cell), Paragraph(n, st_cell)])
    data.append([Paragraph("", st_cell), Paragraph("<b>TOTAL</b>", st_cell), Paragraph("<b>1 – 180</b>", st_cell),
                 Paragraph("<b>180</b>", st_cell)])
    t = Table(data, colWidths=[34, 330, 70, 40])
    t.setStyle(TableStyle([("GRID", (0, 0), (-1, -1), 0.7, colors.black),
                           ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#d0d0d0")),
                           ("BACKGROUND", (0, -1), (-1, -1), colors.HexColor("#eeeeee")),
                           ("VALIGN", (0, 0), (-1, -1), "MIDDLE"), ("TOPPADDING", (0, 0), (-1, -1), 3),
                           ("BOTTOMPADDING", (0, 0), (-1, -1), 3)]))
    return t


def title_block(main, sub):
    t = Table([[Paragraph(TAG, S("tg", fontName="DejaVu-Bold", fontSize=9, alignment=TA_CENTER,
                                 textColor=colors.white))],
               [Paragraph(main, S("tm", fontName="DejaVuSerif-Bold", fontSize=19, leading=24, alignment=TA_CENTER))],
               [Paragraph(sub, S("ts", fontSize=10, leading=13.5, alignment=TA_CENTER))]],
              colWidths=[W - 2 * 18 * mm])
    t.setStyle(TableStyle([("BOX", (0, 0), (-1, -1), 1.6, colors.black),
                           ("BACKGROUND", (0, 0), (-1, 0), colors.black),
                           ("TOPPADDING", (0, 0), (-1, -1), 6), ("BOTTOMPADDING", (0, 0), (-1, -1), 7)]))
    return t


def exam_cover():
    f = []
    f.append(title_block("CIVIL SERVICE EXAMINATION<br/>180-ITEM MOCK EXAMINATION",
                         "Professional and Subprofessional Levels • Practice Booklet"))
    f.append(Spacer(1, 10))
    f.append(info_table([
        ("Examination", "Unofficial CSE Practice Test covering both Professional and Subprofessional topics"),
        ("Number of items", "180 multiple-choice items (choices A to E)"),
        ("Time limit", "3 hours and 30 minutes (210 minutes)"),
        ("Practice target score", "80% — at least 144 correct answers out of 180"),
        ("Materials", "This booklet, the separate 180-item shading answer sheet, and a black ball-point pen. "
                      "Calculators, phones, and reference materials are not allowed."),
    ], [120, W - 2 * 18 * mm - 120]))
    f.append(Spacer(1, 10))
    f.append(info_table([
        ("Name", "&nbsp;"),
        ("Date taken", "&nbsp;"),
        ("Time started / finished", "&nbsp;"),
    ], [120, W - 2 * 18 * mm - 120]))
    f.append(Spacer(1, 10))
    f.append(Paragraph("<b>GENERAL INSTRUCTIONS</b>", S("gi", fontSize=10.5)))
    f.append(Spacer(1, 3))
    for i, t in enumerate([
        "Do not open this booklet until you are told to start. Write your name and examinee number on the answer sheet.",
        "Each item has five options. Choose the ONE best answer and shade completely the corresponding circle on "
        "the answer sheet. Shade only one circle per item.",
        "Do not write or make marks on the answer sheet except in the spaces provided. Use the margins of this "
        "booklet for scratch work.",
        "There is no penalty for wrong answers. Answer every item; if unsure, eliminate wrong options and make "
        "your best choice.",
        "Budget your time: about 70 seconds per item. Skip difficult items and return to them later.",
        "When you finish, check your answers against the separate Answer Key and compute your score: "
        "(number of correct answers ÷ 180) × 100.",
    ]):
        f.append(Paragraph("%d.&nbsp;&nbsp;%s" % (i + 1, t), S("gi%d" % i, fontSize=9, leading=12.6, leftIndent=14,
                                                              firstLineIndent=-14)))
    f.append(Spacer(1, 9))
    f.append(Paragraph("<b>TEST COVERAGE</b>", S("tc", fontSize=10.5)))
    f.append(Spacer(1, 4))
    f.append(coverage_table())
    f.append(Spacer(1, 10))
    f.append(Paragraph("<i>Disclaimer: This is an independently prepared practice material for review purposes "
                       "only. It is not an official Civil Service Commission (CSC) examination, and it is not "
                       "affiliated with or endorsed by the CSC. Actual examination content and format may differ.</i>",
                       S("disc", fontSize=7.8, leading=10.5, alignment=TA_JUSTIFY)))
    f.append(Spacer(1, 8))
    f.append(Paragraph("<b>DO NOT TURN THIS PAGE UNTIL YOU ARE TOLD TO BEGIN.</b>",
                       S("dn", fontSize=10.5, alignment=TA_CENTER)))
    f.append(PageBreak())
    return f


def exam_story():
    story = exam_cover()
    pending = []
    qi = iter(ITEMS)
    for b in content.BLOCKS:
        t = b["type"]
        if t == "section":
            if b["title"].startswith("PART I."):
                pass
            else:
                story.append(CondPageBreak(190))
            pending += [section_banner(b["title"], b["range"], b.get("subtitle", "")), Spacer(1, 6)]
        elif t == "dir":
            pending += [dir_box(b["text"]), Spacer(1, 7)]
        elif t == "passage":
            pending += [passage_box(b["title"], b["text"]), Spacer(1, 8)]
        elif t == "figure":
            pending += [figure_flow(b["key"], b["caption"]), Spacer(1, 8)]
        elif t == "table":
            pending += data_table(b["rows"], b["caption"], b["col_widths"]) + [Spacer(1, 8)]
        elif t == "q":
            item = next(qi)
            story.append(KeepTogether(pending + question_flow(item)))
            pending = []
    story.append(Spacer(1, 14))
    story.append(Paragraph("<b>*** END OF EXAMINATION ***</b>", S("end", fontSize=11, alignment=TA_CENTER)))
    story.append(Spacer(1, 4))
    story.append(Paragraph("Review your answers if time permits. Make sure you have shaded only one circle per item "
                           "on your answer sheet.", S("end2", fontSize=8.6, alignment=TA_CENTER)))
    return story


def build_exam(path, extra_pages=0):
    doc = doc_template(path)
    doc.build(exam_story(), canvasmaker=make_canvas(
        "Unofficial CSE Practice Test • 180-Item Mock Examination • Time limit: 3 h 30 min",
        "Civil Service Examination • 180-Item Mock Examination", extra_pages))


# ------------------------------------------------------------------ answer sheet
def bubble(c, x, y, r, mode="empty", lw=0.75):
    c.setLineWidth(lw)
    c.setStrokeColor(colors.black)
    if mode == "filled":
        c.setFillColor(colors.black)
        c.circle(x, y, r, stroke=1, fill=1)
        return
    c.setFillColor(colors.white)
    c.circle(x, y, r, stroke=1, fill=0)
    c.setFillColor(colors.black)
    if mode == "x":
        d = r * 0.62
        c.line(x - d, y - d, x + d, y + d)
        c.line(x - d, y + d, x + d, y - d)
    elif mode == "dot":
        c.circle(x, y, r * 0.35, stroke=0, fill=1)
    elif mode == "half":
        p = c.beginPath()
        p.moveTo(x, y)
        p.arcTo(x - r, y - r, x + r, y + r, startAng=90, extent=180)
        p.close()
        c.drawPath(p, stroke=0, fill=1)
    elif mode == "check":
        c.setLineWidth(1.1)
        c.line(x - r * 0.75, y, x - r * 0.15, y - r * 0.7)
        c.line(x - r * 0.15, y - r * 0.7, x + r * 1.05, y + r * 1.0)


def draw_answer_sheet(c, page_label):
    m = 20
    c.setStrokeColor(colors.black)
    c.setFillColor(colors.black)
    c.setLineWidth(1.4)
    c.rect(m, m, W - 2 * m, H - 2 * m)

    top = H - m
    hh = 250
    yb = top - hh
    c.setLineWidth(1.0)
    c.line(m, yb, W - m, yb)
    x1 = m + 152
    x2 = m + 350
    c.line(x1, yb, x1, top)
    c.line(x2, yb, x2, top)

    # ---- Column 1: examinee number
    c.setFont("DejaVu-Bold", 9)
    c.drawString(m + 8, top - 14, "EXAMINEE NO.")
    ncol, sp = 8, 15.5
    x0 = m + 26
    bx = [x0 + i * sp for i in range(ncol)]
    c.setLineWidth(0.7)
    for x in bx:
        c.rect(x - sp / 2, top - 38, sp, 17)
    rows = list(range(10))
    rs = 19.0
    yrow0 = top - 52
    c.setFont("DejaVu", 7.5)
    for ri, d in enumerate(rows):
        y = yrow0 - ri * rs
        c.drawRightString(m + 14, y - 2.6, str(d))
        for x in bx:
            bubble(c, x, y, 5.4, lw=0.7)
            c.setFont("DejaVu", 5.2)
            c.drawCentredString(x, y - 1.8, str(d))
            c.setFont("DejaVu", 7.5)
    c.setFont("DejaVu", 6.2)
    c.drawString(m + 8, yb + 6, "Write the digits in the boxes, then shade.")

    # ---- Column 2: instructions + examples + signatures
    c.setFont("DejaVu-Bold", 8.4)
    c.drawString(x1 + 7, top - 14, "INSTRUCTIONS FOR SHADING")
    lines = [
        "1. Do not fold, crumple, or staple this sheet.",
        "2. Use a black ball-point pen only.",
        "3. Shade ONE circle completely for each item.",
        "4. Make dark marks that fill the circle fully.",
        "5. Do not make stray marks on this sheet.",
        "6. Do not use correction fluid or tape.",
        "7. Items with two or more shades are wrong.",
    ]
    c.setFont("DejaVu", 7.0)
    for i, ln in enumerate(lines):
        c.drawString(x1 + 7, top - 28 - i * 10.4, ln)
    ey = top - 104
    c.setFont("DejaVu-Bold", 6.9)
    c.drawCentredString(x1 + 62, ey, "WRONG METHODS")
    c.drawCentredString(x1 + 160, ey, "CORRECT METHOD")
    for i, mode in enumerate(["x", "dot", "half", "check"]):
        bubble(c, x1 + 26 + i * 24, ey - 16, 6.3, mode)
    for i in range(3):
        bubble(c, x1 + 137 + i * 15.5, ey - 16, 6.3)
    bubble(c, x1 + 137 + 3 * 15.5, ey - 16, 6.3, "filled")
    c.setFont("DejaVu", 6.0)
    c.drawCentredString(x1 + 62, ey - 31, "(cross, dot, partial, check)")
    c.drawCentredString(x1 + 160, ey - 31, "(fully shaded)")
    # signature boxes
    sy = yb + 70
    c.setLineWidth(0.8)
    c.line(x1, sy, x2, sy)
    c.line((x1 + x2) / 2, yb, (x1 + x2) / 2, sy)
    c.setFont("DejaVu-Bold", 7.4)
    c.drawString(x1 + 6, sy - 11, "Examinee's Signature")
    c.drawString((x1 + x2) / 2 + 6, sy - 11, "Proctor's Signature")
    c.line(x1, sy + 40, x2, sy + 40)
    c.setFont("DejaVu-Bold", 7.4)
    c.drawString(x1 + 6, sy + 26, "TIME STARTED:")
    c.drawString(x1 + 6, sy + 9, "TIME FINISHED:")
    c.setLineWidth(0.5)
    c.setDash(1, 1.5)
    c.line(x1 + 72, sy + 25, x2 - 8, sy + 25)
    c.line(x1 + 72, sy + 8, x2 - 8, sy + 8)
    c.setDash()

    # ---- Column 3: title + fields + score
    cx = (x2 + W - m) / 2
    c.setFillColor(colors.black)
    c.rect(x2, top - 22, W - m - x2, 22, stroke=0, fill=1)
    c.setFillColor(colors.white)
    c.setFont("DejaVu-Bold", 9.2)
    c.drawCentredString(cx, top - 15, TAG)
    c.setFillColor(colors.black)
    c.setFont("DejaVuSerif-Bold", 13)
    c.drawCentredString(cx, top - 39, "180-ITEM SHADING")
    c.drawCentredString(cx, top - 54, "ANSWER SHEET")
    c.setFont("DejaVu", 6.6)
    c.drawCentredString(cx, top - 66, "CSE Mock Test • Professional & Subprofessional Topics")
    c.drawCentredString(cx, top - 75, "Time limit: 3 h 30 min • Practice target: 80% (144 of 180)")
    fields = [("Name:", "(Surname, First Name, M.I.)"), ("Date:", ""), ("Signature:", ""), ("Batch / Venue:", "")]
    fy = top - 95
    c.setFont("DejaVu-Bold", 8.2)
    for i, (lab, hint) in enumerate(fields):
        y = fy - i * 19.5
        c.setFont("DejaVu-Bold", 8.2)
        c.drawString(x2 + 8, y, lab)
        lw_ = c.stringWidth(lab, "DejaVu-Bold", 8.2)
        c.setLineWidth(0.5)
        c.setDash(1, 1.5)
        c.line(x2 + 12 + lw_, y - 1.5, W - m - 8, y - 1.5)
        c.setDash()
        if hint:
            c.setFont("DejaVu", 5.6)
            c.drawString(x2 + 12 + lw_, y - 8.5, hint)
    # score box
    by = yb + 8
    bh = 64
    c.setLineWidth(1.1)
    c.rect(x2 + 8, by, W - m - x2 - 16, bh)
    c.setFont("DejaVu-Bold", 8.4)
    c.drawString(x2 + 14, by + bh - 12, "FOR SCORING")
    c.setFont("DejaVu", 8.2)
    c.drawString(x2 + 14, by + bh - 29, "SCORE:")
    c.rect(x2 + 50, by + bh - 34, 38, 17)
    c.drawString(x2 + 91, by + bh - 29, "/ 180")
    c.drawString(x2 + 119, by + bh - 29, "RATING:")
    c.rect(x2 + 156, by + bh - 34, 30, 17)
    c.drawString(x2 + 189, by + bh - 29, "%")
    c.setFont("DejaVu", 6.4)
    c.drawString(x2 + 14, by + 17, "Rating = (Score ÷ 180) × 100   •   Target: 80% or higher")
    c.drawString(x2 + 14, by + 6, "Checked by:")
    c.setLineWidth(0.5)
    c.line(x2 + 54, by + 5, W - m - 16, by + 5)

    # ---- Answer grid
    gtop = yb - 8
    gbot = m + 22
    ncols, nrows = 5, 36
    colw = (W - 2 * m) / ncols
    head_h = 14
    gap = 3.0
    groups = 6
    rsp = (gtop - gbot - head_h - gap * (groups - 1)) / nrows
    r = min(5.1, rsp * 0.39)
    bsp = 15.2
    for ci in range(ncols):
        cx0 = m + ci * colw
        if ci:
            c.setLineWidth(0.6)
            c.line(cx0, gbot - 4, cx0, gtop + 4)
        bx0 = cx0 + 36
        c.setFont("DejaVu-Bold", 8.6)
        for li, L in enumerate(LETTERS):
            c.drawCentredString(bx0 + li * bsp, gtop - 10, L)
        for ri in range(nrows):
            n = ci * nrows + ri + 1
            y = gtop - head_h - (ri + 0.5) * rsp - (ri // 6) * gap
            c.setFont("DejaVu-Bold", 8.4)
            c.drawRightString(bx0 - 9, y - 3, str(n))
            for li in range(5):
                bubble(c, bx0 + li * bsp, y, r, lw=0.75)
        # group separators
        for g in range(1, groups):
            ysep = gtop - head_h - g * 6 * rsp - (g - 0.5) * gap
            c.setLineWidth(0.3)
            c.setDash(1, 2)
            c.line(cx0 + 8, ysep, cx0 + colw - 8, ysep)
            c.setDash()
    # footer
    c.setFont("DejaVu", 6.8)
    c.drawString(m + 6, m + 8, "Shade only one circle per item. Erasures and multiple shades invalidate the item. "
                                "Unofficial practice material — not a CSC form.")
    c.drawRightString(W - m - 6, m + 8, page_label)


def build_answer_sheet(path, page_label="Answer Sheet • Page 1 of 1"):
    c = rl_canvas.Canvas(path, pagesize=A4)
    c.setTitle("180-Item Shading Answer Sheet")
    draw_answer_sheet(c, page_label)
    c.showPage()
    c.save()


# ------------------------------------------------------------------ answer key
def key_story():
    f = []
    f.append(title_block("ANSWER KEY WITH EXPLANATIONS<br/>AND STEP-BY-STEP SOLUTIONS",
                         "Civil Service Examination 180-Item Mock Test • Professional and Subprofessional Topics"))
    f.append(Spacer(1, 8))
    f.append(Paragraph("<b>FOR CHECKING ONLY.</b> Do not read this key before taking the examination. Compute your "
                       "rating as (number of correct answers ÷ 180) × 100. The practice target is "
                       "<b>80%</b>, or at least <b>144</b> correct answers. (For reference, the actual CSE passing "
                       "rating is also 80.)", S("kn", fontSize=9, leading=12.5)))
    f.append(Spacer(1, 8))
    f.append(Paragraph("<b>QUICK ANSWER KEY</b>", S("qk", fontSize=10.5)))
    f.append(Spacer(1, 4))
    # 6 blocks of 30
    rows = []
    hdr = []
    for blk in range(6):
        hdr += [Paragraph("<b>No.</b>", st_cell), Paragraph("<b>Ans</b>", st_cell)]
    rows.append(hdr)
    for r in range(30):
        row = []
        for blk in range(6):
            it = ITEMS[blk * 30 + r]
            row += [Paragraph(str(it["n"]), S("kc", fontSize=8.4, leading=9.6, alignment=TA_CENTER)),
                    Paragraph("<b>%s</b>" % LETTERS[it["ans"]], S("ka", fontName="DejaVu-Bold", fontSize=8.4,
                                                                  leading=9.6, alignment=TA_CENTER))]
        rows.append(row)
    cw = []
    for blk in range(6):
        cw += [36, 44]
    t = Table(rows, colWidths=cw, hAlign="CENTER")
    sty = [("GRID", (0, 0), (-1, -1), 0.5, colors.black), ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
           ("TOPPADDING", (0, 0), (-1, -1), 1.3), ("BOTTOMPADDING", (0, 0), (-1, -1), 1.3),
           ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#d0d0d0"))]
    for blk in range(6):
        sty.append(("BACKGROUND", (blk * 2, 1), (blk * 2, -1), colors.HexColor("#eeeeee")))
        sty.append(("LINEAFTER", (blk * 2 + 1, 0), (blk * 2 + 1, -1), 1.4, colors.black))
    t.setStyle(TableStyle(sty))
    f.append(t)
    f.append(Spacer(1, 6))
    f.append(Paragraph("Answer distribution: " + ", ".join("%s = %d" % (LETTERS[i], COUNTS[i]) for i in range(5)),
                       S("dist", fontSize=8, alignment=TA_CENTER)))
    f.append(PageBreak())

    # score interpretation table
    f.append(Paragraph("<b>SCORE INTERPRETATION</b>", S("si", fontSize=10.5)))
    f.append(Spacer(1, 4))
    f.append(info_table([
        ("162 – 180 (90–100%)", "Excellent — exam-ready; keep sharp with timed drills."),
        ("144 – 161 (80–89%)", "Target met — review the explanations of the items you missed."),
        ("126 – 143 (70–79%)", "Near target — focus on your two weakest parts."),
        ("Below 126 (under 70%)", "Needs work — study the topics part by part, then retake under time pressure."),
    ], [150, W - 2 * 18 * mm - 150]))
    f.append(Spacer(1, 8))
    sub = [("Part", "Items", "Your score")] + [(p, r.replace(" ", ""), "____ / " + n) for p, s, r, n in COVERAGE]
    t2 = Table([[Paragraph("<b>%s</b>" % a if i == 0 else a, st_cell) for a in row] for i, row in enumerate(sub)],
               colWidths=[60, 100, 110], hAlign="LEFT")
    t2.setStyle(TableStyle([("GRID", (0, 0), (-1, -1), 0.6, colors.black),
                            ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#d0d0d0")),
                            ("TOPPADDING", (0, 0), (-1, -1), 2.5), ("BOTTOMPADDING", (0, 0), (-1, -1), 2.5)]))
    f.append(Paragraph("<b>Score per part</b> (use this to find your weak areas):", st_small))
    f.append(Spacer(1, 3))
    f.append(t2)
    f.append(Spacer(1, 12))

    st_k_head = S("kh", fontSize=9.2, leading=12.5, leftIndent=0)
    st_k_stem = S("ks", fontSize=8.3, leading=11, leftIndent=14, textColor=colors.HexColor("#333333"))
    st_k_exp = S("ke", fontSize=8.8, leading=12.2, leftIndent=14)
    qi = iter(ITEMS)
    for b in content.BLOCKS:
        if b["type"] == "section":
            f.append(CondPageBreak(120))
            f.append(section_banner(b["title"], b["range"], b.get("subtitle", "")))
            f.append(Spacer(1, 6))
        elif b["type"] == "q":
            it = next(qi)
            ans = it["opts"][it["ans"]]
            stem = it["stem"]
            if stem.startswith("(1) "):
                stem = "Paragraph arrangement item. " + re.sub(r"<br/>", " ", stem)
            blk = [Paragraph("<b>%d.&nbsp;&nbsp;Answer: %s</b>&nbsp;&nbsp;—&nbsp;%s" %
                             (it["n"], LETTERS[it["ans"]], fmt(ans)), st_k_head),
                   Paragraph("<i>Item:</i> " + fmt(stem), st_k_stem),
                   Paragraph("<b>Explanation/Solution:</b> " + fmt(it["expl"]), st_k_exp),
                   Spacer(1, 7)]
            f.append(KeepTogether(blk))
    f.append(Spacer(1, 10))
    f.append(Paragraph("<b>*** END OF ANSWER KEY ***</b>", S("ek", fontSize=10.5, alignment=TA_CENTER)))
    return f


def build_key(path):
    doc = doc_template(path)
    doc.build(key_story(), canvasmaker=make_canvas(
        "Unofficial CSE Practice Test • Answer Key with Explanations and Solutions",
        "Civil Service Examination 180-Item Mock Test • Answer Key"))


# ------------------------------------------------------------------ main
def main():
    make_figures()
    p_exam = os.path.join(OUT, "1_CSE_180-Item_Mock_Examination.pdf")
    p_sheet = os.path.join(OUT, "2_CSE_180-Item_Shading_Answer_Sheet.pdf")
    p_key = os.path.join(OUT, "3_CSE_Answer_Key_with_Explanations_and_Solutions.pdf")
    p_comb = os.path.join(OUT, "4_CSE_Mock_Examination_with_Answer_Sheet.pdf")

    build_exam(p_exam)
    build_answer_sheet(p_sheet)
    build_key(p_key)

    # combined: exam numbered "of N+1", then answer sheet as page N+1
    tmp_exam = os.path.join(FIG, "_exam_for_combined.pdf")
    tmp_sheet = os.path.join(FIG, "_sheet_for_combined.pdf")
    build_exam(tmp_exam, extra_pages=1)
    n = len(PdfReader(tmp_exam).pages)
    build_answer_sheet(tmp_sheet, "Answer Sheet • Page %d of %d" % (n + 1, n + 1))
    w = PdfWriter()
    for src in (tmp_exam, tmp_sheet):
        for pg in PdfReader(src).pages:
            w.add_page(pg)
    w.add_metadata({"/Title": "CSE 180-Item Mock Examination with Shading Answer Sheet"})
    with open(p_comb, "wb") as fh:
        w.write(fh)

    for p in (p_exam, p_sheet, p_key, p_comb):
        print("%-60s %3d pages" % (os.path.basename(p), len(PdfReader(p).pages)))
    print("Answer distribution:", dict(zip(LETTERS, COUNTS)))


if __name__ == "__main__":
    main()
