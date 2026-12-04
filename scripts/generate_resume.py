"""Generate public/assets/resume.pdf from the site's own data files.

Usage:  python3 scripts/generate_resume.py
Reads:  public/data/resume.json (summary, experience, skills, projects,
        education, certifications)
Writes: public/assets/resume.pdf  (the file linked by the Resume section)
Requires: fpdf2, fonttools, brotli  (pip install fpdf2 fonttools brotli)

The layout mirrors the site's editorial identity: Instrument Serif for the
name and company lines, Plus Jakarta Sans for body copy, JetBrains Mono for
labels and metadata, with a warm paper sidebar.
"""
import json
import tempfile
from pathlib import Path

from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fpdf import FPDF

ROOT = Path(__file__).resolve().parent.parent
DATA = json.loads((ROOT / "public" / "data" / "resume.json").read_text())
OUT = ROOT / "public" / "assets" / "resume.pdf"
FONT_SRC = ROOT / "src" / "assets" / "fonts"

INK = (35, 33, 29)
MUTED = (109, 103, 95)
ACCENT = (182, 71, 47)
RULE = (225, 217, 202)
SOFT = (246, 241, 231)

PAGE_W, PAGE_H = 210, 297
MARGIN = 14
BOTTOM = 283
MAIN_X = MARGIN
MAIN_W = 114
SIDE_X = 136
SIDE_W = 60
SIDE_PAD = 5.5

NAME = "Aayush Neupane"
ROLE = "Web Developer & Game Developer"
LOCATION = "Jhapa, Nepal"
PHONE = "+977 9862862023"
EMAIL = "contact@aayushnp.com"
SITE = "aayushnp.com"
GITHUB = "github.com/aayush-neupane"
LINKEDIN = "linkedin.com/in/aayushnp"

SKILLS_FALLBACK = [
    ("Languages", "JavaScript, TypeScript, HTML, CSS, Python, C#, C++"),
    ("Frontend", "React, Next.js, Tailwind CSS, Bootstrap, GSAP, responsive design"),
    ("Backend", "Node.js, Express, Prisma, PostgreSQL, Neon, Supabase, REST APIs"),
    ("Game & 3D", "Unity, C#, Three.js, game design fundamentals"),
    ("Design", "Figma, Canva, brand identity, UI/UX, photography"),
    ("Tools", "Git, GitHub, VS Code, Vercel, Cloudflare, Linux basics"),
    ("Spoken", "English, Nepali, Hindi"),
]

PROJECTS_FALLBACK = [
    ("Pana", "Zero-code website builder with predesigned sites, live preview and publishing.",
     "https://pana.it.com/"),
    ("Crystal Cabin Detailing", "Booking site with service packages and a scheduling flow.",
     "https://crystalcabindetailing.ca/"),
    ("Cup & Guff", "Night-delivery ordering site for a Damak kitchen.",
     "https://cupnguff.com.np/"),
]


def static_ttf(tmp, source, weight=None, name=None):
    """Convert a site woff2 (variable or static) into a static TTF for fpdf."""
    font = TTFont(FONT_SRC / source)
    if weight and "fvar" in font:
        font = instantiateVariableFont(font, {"wght": weight})
    font.flavor = None
    path = Path(tmp) / (name or Path(source).stem + ".ttf")
    font.save(path)
    return str(path)


class Resume(FPDF):
    def __init__(self, tmp):
        super().__init__(format="A4")
        self.set_margins(MARGIN, 13, MARGIN)
        self.set_auto_page_break(True, margin=14)
        self.set_title(f"{NAME} - Resume")
        self.set_author(NAME)
        self.set_subject(ROLE)
        self.set_creator("aayushnp.com")
        self.set_keywords("Aayush Neupane, web developer, game developer, Nepal")
        self.alias_nb_pages()

        self.add_font("Serif", "", static_ttf(tmp, "instrument-serif-normal-400-latin.woff2"))
        self.add_font("Serif", "I", static_ttf(tmp, "instrument-serif-italic-400-latin.woff2"))
        self.add_font("Sans", "", static_ttf(tmp, "plus-jakarta-sans-normal-200-800-latin.woff2", 400))
        self.add_font("Sans", "B", static_ttf(tmp, "plus-jakarta-sans-normal-200-800-latin.woff2", 700))
        self.add_font("Mono", "", static_ttf(tmp, "jetbrains-mono-normal-400-latin.woff2", 400))
        self.add_font("Mono", "B", static_ttf(tmp, "jetbrains-mono-normal-700-latin.woff2", 700))

    def footer(self):
        self.set_y(-11)
        self.set_draw_color(*RULE)
        self.set_line_width(0.25)
        self.line(MARGIN, self.get_y(), PAGE_W - MARGIN, self.get_y())
        self.set_y(-8.6)
        self.set_font("Mono", "", 6.3)
        self.set_text_color(*MUTED)
        self.set_x(MARGIN)
        self.cell(100, 3.6, f"{NAME}  /  {SITE}")
        self.cell(0, 3.6, f"Page {self.page_no()} / {{nb}}", align="R")


def section(pdf, x, y, w, num, title):
    pdf.set_xy(x, y)
    pdf.set_font("Mono", "B", 7)
    pdf.set_text_color(*ACCENT)
    pdf.cell(8, 4.2, num)
    pdf.set_text_color(*INK)
    pdf.cell(0, 4.2, title.upper())
    pdf.set_draw_color(*RULE)
    pdf.set_line_width(0.3)
    pdf.line(x, y + 5.6, x + w, y + 5.6)
    return y + 9.0


def bullet(pdf, x, y, w, text):
    pdf.set_fill_color(*ACCENT)
    pdf.rect(x + 0.5, y + 1.5, 1.05, 1.05, "F")
    pdf.set_xy(x + 4.2, y)
    pdf.set_font("Sans", "", 7.8)
    pdf.set_text_color(*INK)
    pdf.multi_cell(w - 4.2, 3.5, text, align="L")
    return pdf.get_y()


def experience(pdf, y):
    for job in DATA["experience"]:
        pdf.set_xy(MAIN_X, y)
        pdf.set_font("Sans", "B", 9.6)
        pdf.set_text_color(*INK)
        date_w = 34
        pdf.cell(MAIN_W - date_w, 4.6, job["title"])
        pdf.set_font("Mono", "", 6.4)
        pdf.set_text_color(*MUTED)
        pdf.cell(date_w, 4.6, f"{job['startDate']} - {job['endDate']}",
                 align="R", new_x="LMARGIN", new_y="NEXT")

        pdf.set_x(MAIN_X)
        pdf.set_font("Serif", "I", 8.8)
        if job.get("website"):
            pdf.set_text_color(*ACCENT)
            pdf.write(4.4, job["company"], link=job["website"])
        else:
            pdf.set_text_color(*MUTED)
            pdf.write(4.4, job["company"])
        if job.get("location"):
            pdf.set_font("Sans", "", 7.4)
            pdf.set_text_color(*MUTED)
            pdf.write(4.4, f"  /  {job['location']}")
        pdf.ln(4.9)

        if job.get("description"):
            pdf.set_x(MAIN_X)
            pdf.set_font("Sans", "", 7.8)
            pdf.set_text_color(*MUTED)
            pdf.multi_cell(MAIN_W, 3.5, job["description"], align="L")
            pdf.ln(1.0)

        for achievement in job.get("achievements", []):
            y = bullet(pdf, MAIN_X, pdf.get_y(), MAIN_W, achievement)
        pdf.set_y(y + 2.5)
        y = pdf.get_y()
    return y


def projects(pdf, y):
    projects_data = DATA.get("projects") or [
        {"title": t, "description": d, "url": u, "tech": []} for t, d, u in PROJECTS_FALLBACK
    ]
    for project in projects_data:
        pdf.set_xy(MAIN_X, y)
        pdf.set_font("Sans", "B", 9.2)
        pdf.set_text_color(*INK)
        pdf.cell(MAIN_W - 34, 4.3, project["title"])
        url = project.get("url", "")
        pdf.set_font("Mono", "", 6.2)
        pdf.set_text_color(*ACCENT)
        pdf.cell(34, 4.3, url.replace("https://", ""), align="R",
                 link=url, new_x="LMARGIN", new_y="NEXT")

        pdf.set_x(MAIN_X)
        pdf.set_font("Sans", "", 7.6)
        pdf.set_text_color(*MUTED)
        pdf.multi_cell(MAIN_W, 3.4, project.get("description", ""), align="L")

        tech = project.get("tech") or []
        if tech:
            pdf.set_x(MAIN_X)
            pdf.set_font("Mono", "", 6.1)
            pdf.set_text_color(*ACCENT)
            pdf.cell(0, 3.4, "  ·  ".join(tech), new_x="LMARGIN", new_y="NEXT")
        pdf.ln(2.5)
        y = pdf.get_y()
    return y


def sidebar(pdf, y):
    x = SIDE_X + SIDE_PAD
    w = SIDE_W - 2 * SIDE_PAD

    pdf.set_fill_color(*SOFT)
    pdf.rect(SIDE_X, y - 1, SIDE_W, BOTTOM - y + 1, "F",
             round_corners=True, corner_radius=3)
    y += 5

    y = section(pdf, x, y, w, "03", "Toolkit")
    skills = DATA.get("skills") or [
        {"label": label, "items": items.split(", ")} for label, items in SKILLS_FALLBACK
    ]
    for group in skills:
        pdf.set_xy(x, y)
        pdf.set_font("Mono", "", 6.0)
        pdf.set_text_color(*MUTED)
        pdf.cell(w, 3.4, group["label"].upper(), new_x="LMARGIN", new_y="NEXT")
        pdf.set_x(x)
        pdf.set_font("Sans", "", 7.4)
        pdf.set_text_color(*INK)
        pdf.multi_cell(w, 3.35, " · ".join(group.get("items", [])), align="L")
        y = pdf.get_y() + 2.0

    y = section(pdf, x, y + 2.5, w, "04", "Education")
    for ed in DATA["education"]:
        pdf.set_xy(x, y)
        pdf.set_font("Sans", "B", 7.6)
        pdf.set_text_color(*INK)
        pdf.multi_cell(w, 3.5, ed["degree"], align="L")
        pdf.set_x(x)
        pdf.set_font("Sans", "", 7.1)
        pdf.set_text_color(*MUTED)
        pdf.multi_cell(w, 3.3, ed.get("institution", ""), align="L")
        meta = "  /  ".join(v for v in [ed.get("graduationYear"), f"GPA {ed['gpa']}" if ed.get("gpa") else ""] if v)
        pdf.set_x(x)
        pdf.set_font("Mono", "", 6.1)
        pdf.set_text_color(*ACCENT)
        pdf.cell(w, 3.4, meta, new_x="LMARGIN", new_y="NEXT")
        y = pdf.get_y() + 2.6

    y = section(pdf, x, y + 2.5, w, "05", "Awards")
    for cert in DATA.get("certifications", []):
        gutter = 8.5 if cert.get("year") else 0
        pdf.set_xy(x, y)
        if cert.get("year"):
            pdf.set_font("Mono", "", 6.0)
            pdf.set_text_color(*ACCENT)
            pdf.cell(gutter, 3.3, cert["year"])
        pdf.set_xy(x + gutter, y)
        pdf.set_font("Sans", "B", 7.3)
        pdf.set_text_color(*INK)
        pdf.multi_cell(w - gutter, 3.3, cert["name"], align="L")
        pdf.set_x(x)
        pdf.set_font("Sans", "", 6.8)
        pdf.set_text_color(*MUTED)
        pdf.multi_cell(w, 3.2, cert.get("issuer", ""), align="L")
        y = pdf.get_y() + 2.4
    return y


def build(tmp):
    pdf = Resume(tmp)
    pdf.add_page()

    # ---- Accent edge + header ----
    pdf.set_fill_color(*ACCENT)
    pdf.rect(0, 0, PAGE_W, 2.2, "F")

    pdf.set_y(12.5)
    pdf.set_font("Serif", "", 32)
    pdf.set_text_color(*INK)
    pdf.cell(pdf.get_string_width("Aayush "), 13, "Aayush ", new_x="END")
    pdf.set_font("Serif", "I", 32)
    pdf.cell(0, 13, "Neupane", new_x="LMARGIN", new_y="NEXT")

    pdf.set_xy(MARGIN, 27.2)
    pdf.set_font("Mono", "B", 7.2)
    pdf.set_text_color(*ACCENT)
    pdf.cell(0, 4.2, ROLE.upper(), new_x="LMARGIN", new_y="NEXT")

    contact_x = PAGE_W - MARGIN - 72
    contact = [
        (EMAIL, ACCENT, "Mono", "B", f"mailto:{EMAIL}"),
        (SITE, MUTED, "Mono", "", f"https://{SITE}"),
        (f"{PHONE}  /  {LOCATION}", MUTED, "Mono", "", ""),
        (GITHUB, MUTED, "Mono", "", f"https://{GITHUB}"),
        (LINKEDIN, MUTED, "Mono", "", f"https://{LINKEDIN}"),
    ]
    for i, (text, color, family, style, link) in enumerate(contact):
        pdf.set_xy(contact_x, 13.5 + i * 3.9)
        pdf.set_font(family, style, 6.7)
        pdf.set_text_color(*color)
        pdf.cell(72, 3.9, text, align="R", link=link)

    pdf.set_draw_color(*RULE)
    pdf.set_line_width(0.3)
    pdf.line(MARGIN, 38.5, PAGE_W - MARGIN, 38.5)

    # ---- Profile ----
    pdf.set_xy(MARGIN, 43.5)
    pdf.set_font("Serif", "I", 10.4)
    pdf.set_text_color(*INK)
    pdf.multi_cell(PAGE_W - 2 * MARGIN, 4.9, DATA["summary"], align="L")

    body_y = max(pdf.get_y() + 5, 64.5)

    # Sidebar first: if the main column ever spills onto page 2, the page-1
    # sidebar is already drawn in place.
    sidebar(pdf, body_y)

    y = section(pdf, MAIN_X, body_y, MAIN_W, "01", "Experience")
    y = experience(pdf, y)
    y = section(pdf, MAIN_X, y + 1, MAIN_W, "02", "Selected Work")
    projects(pdf, y)

    # shortcut: one-page layout tuned to the current content. If the main
    # column grows, fpdf flows it to page 2 without the sidebar; switch to a
    # paginated two-column layout before adding much more.
    if pdf.pages_count > 1:
        print(f"warning: content spilled to {pdf.pages_count} pages")
    return pdf


def main():
    with tempfile.TemporaryDirectory() as tmp:
        pdf = build(tmp)
        OUT.write_bytes(bytes(pdf.output()))
    print(f"wrote {OUT} ({OUT.stat().st_size} bytes, {pdf.pages_count} page(s))")


if __name__ == "__main__":
    main()
