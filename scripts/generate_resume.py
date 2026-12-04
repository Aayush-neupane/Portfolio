"""Generate public/assets/resume.pdf from the site's own data files.

Usage:  python3 scripts/generate_resume.py
Reads:  public/data/resume.json (summary, experience, skills, projects,
        education, certifications)
Writes: public/assets/resume.pdf  (the file linked by the Resume section)
Requires: fpdf2  (pip install fpdf2)
"""
import json
from pathlib import Path

from fpdf import FPDF

ROOT = Path(__file__).resolve().parent.parent
DATA = json.loads((ROOT / "public" / "data" / "resume.json").read_text())
OUT = ROOT / "public" / "assets" / "resume.pdf"

INK = (30, 30, 30)
MUTED = (108, 108, 108)
ACCENT = (192, 69, 63)
RULE = (226, 226, 226)
SOFT = (247, 243, 237)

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


class Resume(FPDF):
    def __init__(self):
        super().__init__(format="A4")
        self.set_margins(16, 14, 16)
        self.set_auto_page_break(True, margin=14)
        self.set_title(f"{NAME} - Resume")
        self.set_author(NAME)
        self.set_subject(ROLE)
        self.set_creator("aayushnp.com")
        self.set_keywords("Aayush Neupane, web developer, game developer, Nepal")

    def footer(self):
        self.set_y(-12)
        self.set_draw_color(*RULE)
        self.set_line_width(0.25)
        self.line(self.l_margin, self.get_y(), self.w - self.r_margin, self.get_y())
        self.set_font("helvetica", "", 7.4)
        self.set_text_color(*MUTED)
        self.set_y(-10)
        self.set_x(self.l_margin)
        self.cell(90, 4, "Aayush Neupane  |  aayushnp.com", align="L")
        self.cell(0, 4, f"Page {self.page_no()}", align="R")

    def section(self, title):
        self.ln(4)
        self.set_fill_color(*ACCENT)
        self.rect(self.l_margin, self.get_y() + 1.2, 2.4, 2.4, "F")
        self.set_x(self.l_margin + 5)
        self.set_font("helvetica", "B", 9.2)
        self.set_text_color(*INK)
        self.cell(0, 5, title.upper(), new_x="LMARGIN", new_y="NEXT")
        self.set_draw_color(*RULE)
        self.set_line_width(0.3)
        self.line(self.l_margin, self.get_y(), self.w - self.r_margin, self.get_y())
        self.ln(2.6)

    def bullet(self, text):
        self.set_font("helvetica", "", 9.1)
        self.set_text_color(*INK)
        self.set_x(self.l_margin + 1)
        self.cell(4.5, 4.4, "-")
        self.multi_cell(0, 4.4, text)
        self.ln(0.2)


def start_section(title, keep=30):
    if pdf.will_page_break(keep):
        pdf.add_page()
    pdf.section(title)


def role_title(title, dates):
    pdf.set_font("helvetica", "B", 10.2)
    pdf.set_text_color(*INK)
    pdf.cell(118, 5.2, title)
    pdf.set_font("helvetica", "", 8.8)
    pdf.set_text_color(*MUTED)
    pdf.cell(0, 5.2, dates, align="R", new_x="LMARGIN", new_y="NEXT")


def role_company(job):
    pdf.set_font("helvetica", "I", 9)
    if job.get("website"):
        pdf.set_text_color(*ACCENT)
        pdf.set_font("helvetica", "IU", 9)
        pdf.write(4.7, job["company"], link=job["website"])
        pdf.set_font("helvetica", "I", 9)
        pdf.set_text_color(*MUTED)
    else:
        pdf.set_text_color(*MUTED)
        pdf.write(4.7, job["company"])
    if job.get("location"):
        pdf.write(4.7, f"  /  {job['location']}")
    pdf.ln(4.7)


pdf = Resume()
pdf.add_page()

# ---- Header ----
pdf.set_fill_color(*ACCENT)
pdf.rect(0, 0, pdf.w, 3.2, "F")
pdf.set_y(14)

pdf.set_font("helvetica", "B", 24)
pdf.set_text_color(*INK)
pdf.cell(0, 10, NAME, new_x="LMARGIN", new_y="NEXT")

pdf.set_font("helvetica", "B", 10.6)
pdf.set_text_color(*ACCENT)
pdf.cell(0, 5.4, ROLE, new_x="LMARGIN", new_y="NEXT")

pdf.set_font("helvetica", "", 8.6)
pdf.set_text_color(*MUTED)
pdf.cell(0, 4.7, f"{LOCATION}  |  {PHONE}  |  {EMAIL}", new_x="LMARGIN", new_y="NEXT")

pdf.set_font("helvetica", "B", 8.6)
pdf.set_text_color(*ACCENT)
pdf.write(4.7, SITE, link=f"https://{SITE}")
pdf.set_font("helvetica", "", 8.6)
pdf.set_text_color(*MUTED)
pdf.write(4.7, "  |  ")
pdf.write(4.7, GITHUB, link=f"https://{GITHUB}")
pdf.write(4.7, "  |  ")
pdf.write(4.7, LINKEDIN, link=f"https://{LINKEDIN}")
pdf.ln(3)

# ---- Summary ----
pdf.section("Profile")
pdf.set_font("helvetica", "", 9.3)
pdf.set_text_color(*INK)
pdf.multi_cell(0, 4.7, DATA["summary"])

# ---- Experience ----
start_section("Experience", 50)
for job in DATA["experience"]:
    role_title(job["title"], f"{job['startDate']} - {job['endDate']}")
    role_company(job)
    if job.get("description"):
        pdf.set_font("helvetica", "", 9)
        pdf.set_text_color(*MUTED)
        pdf.multi_cell(0, 4.4, job["description"])
        pdf.ln(1.2)
    for achievement in job.get("achievements", []):
        pdf.bullet(achievement)
    pdf.ln(2.2)

# ---- Selected projects ----
start_section("Selected Projects", 40)
projects = DATA.get("projects") or [
    {"title": t, "description": d, "url": u, "tech": []} for t, d, u in PROJECTS_FALLBACK
]
for project in projects:
    pdf.set_font("helvetica", "B", 9.6)
    pdf.set_text_color(*INK)
    pdf.cell(0, 4.8, project["title"], new_x="LMARGIN", new_y="NEXT")
    pdf.set_font("helvetica", "", 8.8)
    pdf.set_text_color(*MUTED)
    pdf.multi_cell(0, 4.2, project.get("description", ""))
    pdf.set_font("helvetica", "", 8.2)
    tech = project.get("tech") or []
    if tech:
        pdf.set_text_color(*MUTED)
        pdf.write(4.2, "  /  ".join(tech))
        pdf.set_text_color(*ACCENT)
        pdf.write(4.2, "   ")
    url = project.get("url", "")
    if url:
        pdf.set_text_color(*ACCENT)
        pdf.write(4.2, url.replace("https://", ""), link=url)
    pdf.ln(4.8)

# ---- Skills ----
start_section("Skills", 35)
skills = DATA.get("skills") or [{"label": l, "items": i.split(", ")} for l, i in SKILLS_FALLBACK]
for group in skills:
    pdf.set_font("helvetica", "B", 8.9)
    pdf.set_text_color(*INK)
    pdf.cell(29, 4.5, f"{group['label']}:")
    pdf.set_font("helvetica", "", 8.8)
    pdf.set_text_color(*MUTED)
    pdf.multi_cell(0, 4.5, " · ".join(group.get("items", [])))
    pdf.ln(0.3)

# ---- Education ----
start_section("Education", 35)
for ed in DATA["education"]:
    pdf.set_font("helvetica", "B", 9.2)
    pdf.set_text_color(*INK)
    pdf.cell(118, 4.8, ed["degree"])
    pdf.set_font("helvetica", "", 8.6)
    pdf.set_text_color(*MUTED)
    pdf.cell(0, 4.8, ed.get("graduationYear", ""), align="R", new_x="LMARGIN", new_y="NEXT")
    detail = ed.get("institution", "")
    if ed.get("location"):
        detail += f"  /  {ed['location']}"
    if ed.get("gpa"):
        detail += f"  /  GPA {ed['gpa']}"
    pdf.set_font("helvetica", "", 8.8)
    pdf.set_text_color(*MUTED)
    pdf.multi_cell(0, 4.2, detail)
    pdf.ln(1.3)

# ---- Awards ----
start_section("Awards & Certifications", 35)
for cert in DATA["certifications"]:
    pdf.bullet(f"{cert['name']}  -  {cert['issuer']} ({cert['year']})")

OUT.write_bytes(bytes(pdf.output()))
print(f"wrote {OUT} ({OUT.stat().st_size} bytes, {pdf.pages_count} page(s))")
