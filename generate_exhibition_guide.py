"""
UniRetrieve Exhibition & Demonstration Guide — PDF Generator (v2 — readable dark-on-light)
Run: python generate_exhibition_guide.py
"""
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import cm
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle,
    HRFlowable, PageBreak, KeepTogether
)
from reportlab.lib.enums import TA_CENTER, TA_LEFT, TA_JUSTIFY
from reportlab.lib.colors import HexColor
import os

# ── Colour palette (dark-on-light — high contrast, readable in any viewer) ──
C_BLACK    = HexColor("#111827")   # near-black body text
C_DARK     = HexColor("#1e3a5f")   # dark navy for headings
C_AMBER    = HexColor("#b45309")   # dark amber (readable on white)
C_TEAL     = HexColor("#0f766e")   # dark teal
C_PURPLE   = HexColor("#6d28d9")   # dark purple
C_RED      = HexColor("#b91c1c")   # dark red
C_GREEN    = HexColor("#166534")   # dark green
C_BLUE     = HexColor("#1d4ed8")   # dark blue

# Background fills (light)
C_BG_HEADER = HexColor("#1e3a5f")  # dark navy header fill
C_BG_ROW1   = HexColor("#f0f4f8")  # light grey row
C_BG_ROW2   = HexColor("#ffffff")  # white row
C_BG_ACCENT = HexColor("#fff7ed")  # very light amber tint for step cards
C_BG_STEP_H = HexColor("#1e3a5f")  # step number header fill
C_BG_LIGHT  = HexColor("#f8fafc")  # near-white panel
C_BG_TIP    = HexColor("#fefce8")  # light yellow tip

C_BORDER    = HexColor("#cbd5e1")   # light border
C_MUTED     = HexColor("#475569")   # medium grey (sub-text)
C_WHITE_TXT = HexColor("#ffffff")   # text on dark backgrounds

PAGE_W, PAGE_H = A4
OUTPUT = r"E:\UniRetrieve\UniRetrieve_Exhibition_Guide.pdf"

doc = SimpleDocTemplate(
    OUTPUT, pagesize=A4,
    rightMargin=1.8*cm, leftMargin=1.8*cm,
    topMargin=2*cm,     bottomMargin=2*cm,
    title="UniRetrieve Exhibition & Demonstration Guide",
    author="UniRetrieve Team",
)

styles = getSampleStyleSheet()
W = PAGE_W - 3.6*cm   # usable width

def S(name, **kw):
    return ParagraphStyle(name, **kw)

# ── Styles ───────────────────────────────────────────────────────────────────
sTitle  = S("sTitle",  fontSize=28, leading=34, textColor=C_WHITE_TXT,
            fontName="Helvetica-Bold", alignment=TA_CENTER, spaceAfter=4)
sSub    = S("sSub",    fontSize=14, leading=18, textColor=HexColor("#bfdbfe"),
            fontName="Helvetica-Bold", alignment=TA_CENTER, spaceAfter=4)
sMeta   = S("sMeta",   fontSize=9,  leading=13, textColor=HexColor("#93c5fd"),
            fontName="Helvetica", alignment=TA_CENTER, spaceAfter=3)

sH1     = S("sH1",     fontSize=16, leading=20, textColor=C_DARK,
            fontName="Helvetica-Bold", spaceBefore=12, spaceAfter=5)
sH2     = S("sH2",     fontSize=12, leading=16, textColor=C_TEAL,
            fontName="Helvetica-Bold", spaceBefore=8,  spaceAfter=4)
sH3     = S("sH3",     fontSize=11, leading=14, textColor=C_PURPLE,
            fontName="Helvetica-Bold", spaceBefore=6,  spaceAfter=3)

sBody   = S("sBody",   fontSize=10, leading=14, textColor=C_BLACK,
            fontName="Helvetica", alignment=TA_JUSTIFY, spaceAfter=4)
sBullet = S("sBullet", fontSize=10, leading=14, textColor=C_BLACK,
            fontName="Helvetica", leftIndent=14, spaceAfter=2)
sSmall  = S("sSmall",  fontSize=9,  leading=13, textColor=C_BLACK,
            fontName="Helvetica", spaceAfter=2)
sSmallM = S("sSmallM", fontSize=9,  leading=13, textColor=C_MUTED,
            fontName="Helvetica", spaceAfter=2)
sNote   = S("sNote",   fontSize=9,  leading=13, textColor=HexColor("#92400e"),
            fontName="Helvetica-Oblique", leftIndent=10, spaceAfter=4,
            backColor=C_BG_TIP, borderPad=4)
sCtr    = S("sCtr",    fontSize=10, leading=14, textColor=C_BLACK,
            fontName="Helvetica", alignment=TA_CENTER, spaceAfter=3)
sWhite  = S("sWhite",  fontSize=10, leading=14, textColor=C_WHITE_TXT,
            fontName="Helvetica-Bold", alignment=TA_CENTER, spaceAfter=0)
sFooter = S("sFooter", fontSize=8,  leading=11, textColor=C_MUTED,
            fontName="Helvetica", alignment=TA_CENTER, spaceAfter=0)
sCode   = S("sCode",   fontSize=9,  leading=12, textColor=C_GREEN,
            fontName="Courier", leftIndent=10, spaceAfter=2)

def hr(color=C_BORDER, thickness=0.5):
    return HRFlowable(width="100%", thickness=thickness, color=color,
                      spaceAfter=5, spaceBefore=5)

def section_banner(num, subtitle):
    data = [[
        Paragraph(f'<font color="white" size="13"><b>{num}</b></font>', styles["Normal"]),
        Paragraph(f'<font color="white" size="11"><b>{subtitle}</b></font>', styles["Normal"]),
    ]]
    t = Table(data, colWidths=[2.2*cm, W - 2.2*cm])
    t.setStyle(TableStyle([
        ("BACKGROUND",    (0,0), (-1,-1), C_BG_HEADER),
        ("LEFTPADDING",   (0,0), (-1,-1), 10),
        ("TOPPADDING",    (0,0), (-1,-1), 8),
        ("BOTTOMPADDING", (0,0), (-1,-1), 8),
        ("VALIGN",        (0,0), (-1,-1), "MIDDLE"),
    ]))
    return t

def step_box(num, title, show_text, say_text, tip=""):
    label_show = Paragraph('<font color="#0f766e"><b>🖥  SHOW:</b></font>', styles["Normal"])
    label_say  = Paragraph('<font color="#1d4ed8"><b>🗣  SAY:</b></font>',  styles["Normal"])
    label_tip  = Paragraph('<font color="#b45309"><b>💡 TIP:</b></font>',   styles["Normal"])

    header = [[
        Paragraph(f'<font color="white" size="11"><b>Step {num}</b></font>', styles["Normal"]),
        Paragraph(f'<font color="white" size="10"><b>{title}</b></font>', styles["Normal"]),
    ]]
    rows = [
        [label_show, Paragraph(show_text, sSmall)],
        [label_say,  Paragraph(say_text,  sSmall)],
    ]
    if tip:
        rows.append([label_tip, Paragraph(tip, sSmallM)])

    ht = Table(header, colWidths=[2.2*cm, W - 2.2*cm])
    ht.setStyle(TableStyle([
        ("BACKGROUND",    (0,0), (-1,-1), C_BG_STEP_H),
        ("LEFTPADDING",   (0,0), (-1,-1), 8),
        ("TOPPADDING",    (0,0), (-1,-1), 6),
        ("BOTTOMPADDING", (0,0), (-1,-1), 6),
        ("VALIGN",        (0,0), (-1,-1), "MIDDLE"),
    ]))
    bt = Table(rows, colWidths=[2.2*cm, W - 2.2*cm])
    bt.setStyle(TableStyle([
        ("BACKGROUND",    (0,0), (-1,-1), C_BG_LIGHT),
        ("ROWBACKGROUNDS",(0,0), (-1,-1), [C_BG_ROW1, C_BG_ROW2]),
        ("LEFTPADDING",   (0,0), (-1,-1), 8),
        ("RIGHTPADDING",  (0,0), (-1,-1), 8),
        ("TOPPADDING",    (0,0), (-1,-1), 5),
        ("BOTTOMPADDING", (0,0), (-1,-1), 5),
        ("VALIGN",        (0,0), (-1,-1), "TOP"),
        ("BOX",           (0,0), (-1,-1), 0.5, C_BORDER),
        ("INNERGRID",     (0,0), (-1,-1), 0.3, C_BORDER),
    ]))
    return KeepTogether([ht, bt, Spacer(1, 0.2*cm)])

# ═══════════════════════════════════════════════════════════════
story = []

# ── COVER PAGE ────────────────────────────────────────────────
cover_rows = [[Paragraph("🎓  UniRetrieve", sTitle)],
              [Paragraph("Exhibition &amp; Demonstration Guide", sSub)],
              [Spacer(1, 0.3*cm)],
              [Paragraph("AI-Powered Lost &amp; Found Platform for Multi-Campus Universities", sMeta)],
              [Spacer(1, 0.2*cm)],
              [Paragraph("November 2026  ·  Computer Science &amp; Engineering Department", sMeta)],
]
ct = Table(cover_rows, colWidths=[W])
ct.setStyle(TableStyle([
    ("BACKGROUND",    (0,0), (-1,-1), C_BG_HEADER),
    ("LEFTPADDING",   (0,0), (-1,-1), 20),
    ("RIGHTPADDING",  (0,0), (-1,-1), 20),
    ("TOPPADDING",    (0,0), (0,0),   22),
    ("BOTTOMPADDING", (0,-1),(-1,-1), 22),
    ("ALIGN",         (0,0), (-1,-1), "CENTER"),
]))
story.append(ct)
story.append(Spacer(1, 0.5*cm))

badges = [[
    Paragraph("🤖 YOLOv5 AI",   sCtr),
    Paragraph("🔗 Blockchain",  sCtr),
    Paragraph("🗺️ Google Maps", sCtr),
    Paragraph("📄 OCR Verify",  sCtr),
    Paragraph("⚡ Real-Time",    sCtr),
]]
bt = Table(badges, colWidths=[W/5]*5)
bt.setStyle(TableStyle([
    ("BACKGROUND",    (0,0), (-1,-1), C_BG_ROW1),
    ("BOX",           (0,0), (-1,-1), 0.5, C_BORDER),
    ("INNERGRID",     (0,0), (-1,-1), 0.5, C_BORDER),
    ("TOPPADDING",    (0,0), (-1,-1), 7),
    ("BOTTOMPADDING", (0,0), (-1,-1), 7),
    ("FONTNAME",      (0,0), (-1,-1), "Helvetica-Bold"),
    ("FONTSIZE",      (0,0), (-1,-1), 9),
    ("TEXTCOLOR",     (0,0), (-1,-1), C_DARK),
    ("ALIGN",         (0,0), (-1,-1), "CENTER"),
]))
story.append(bt)
story.append(Spacer(1, 0.4*cm))
story.append(Paragraph(
    '<font color="#475569">Partner Campuses: SDMIT Ujire · Srinivas University · AJIET · SMVITM · KLS VDIT · KLE Tech Hubli</font>',
    S("cp", fontSize=8, alignment=TA_CENTER, textColor=C_MUTED)))
story.append(PageBreak())

# ── SECTION 1: INTRODUCTION ───────────────────────────────────
story.append(section_banner("SECTION 1", "Introduction for Exhibitors"))
story.append(Spacer(1, 0.3*cm))
story.append(Paragraph("Welcome, Judges &amp; Visitors!", sH1))
story.append(Paragraph(
    "UniRetrieve is a full-stack, AI-powered Lost &amp; Found management platform for multi-campus "
    "university environments. Each year thousands of students misplace belongings — ID cards, laptops, "
    "bags, lab equipment — and existing bulletin-board or WhatsApp approaches fail to scale. "
    "UniRetrieve replaces this with an intelligent, automated pipeline: computer-vision item "
    "classification, OCR-based identity verification, real-time cross-campus matching, encrypted peer "
    "chat, and an immutable blockchain proof-of-return certificate.", sBody))

intro = [
    ["🏛️  Problem",  "No scalable, verifiable system exists for campus lost-and-found across institutions."],
    ["💡  Solution",  "UniRetrieve — AI + blockchain web platform automating reporting, matching, verification &amp; handover."],
    ["👥  Users",     "Students (report / claim), Campus Staff (found items), Admins (analytics &amp; audit)."],
    ["📡  Stack",     "React 18 · Node.js · Python YOLOv5 AI · MongoDB · Ethereum Sepolia blockchain."],
]
it = Table(intro, colWidths=[3*cm, W - 3*cm])
it.setStyle(TableStyle([
    ("BACKGROUND",    (0,0), (0,-1), C_BG_HEADER),
    ("BACKGROUND",    (1,0), (1,-1), C_BG_ROW1),
    ("TEXTCOLOR",     (0,0), (0,-1), C_WHITE_TXT),
    ("TEXTCOLOR",     (1,0), (1,-1), C_BLACK),
    ("FONTNAME",      (0,0), (0,-1), "Helvetica-Bold"),
    ("FONTSIZE",      (0,0), (-1,-1), 9),
    ("TOPPADDING",    (0,0), (-1,-1), 7),
    ("BOTTOMPADDING", (0,0), (-1,-1), 7),
    ("LEFTPADDING",   (0,0), (-1,-1), 10),
    ("BOX",           (0,0), (-1,-1), 0.5, C_BORDER),
    ("INNERGRID",     (0,0), (-1,-1), 0.3, C_BORDER),
    ("VALIGN",        (0,0), (-1,-1), "MIDDLE"),
]))
story.append(it)
story.append(Spacer(1, 0.3*cm))
story.append(Paragraph(
    "💡 Tip for Exhibitors: Keep the demo app open in two browser tabs — one logged in as a Student, "
    "one as an Admin — so you can switch roles seamlessly during the walkthrough.", sNote))
story.append(PageBreak())

# ── SECTION 2: WALKTHROUGH ────────────────────────────────────
story.append(section_banner("SECTION 2", "Step-by-Step Exhibition Walkthrough (12 Steps)"))
story.append(Spacer(1, 0.3*cm))
story.append(Paragraph("Complete Demonstration Script", sH1))
story.append(Paragraph(
    "Follow these 12 steps in order. Each card shows exactly what to display on screen and what to tell judges.",
    sBody))
story.append(Spacer(1, 0.2*cm))

steps = [
    (1, "Landing Page — The Problem Statement",
     "Open http://localhost:5173. Show the hero section: animated tagline, feature badges, campus partner logos.",
     "Every university campus faces the same invisible crisis — hundreds of items lost every semester with no efficient way to reunite them with owners. UniRetrieve is built to solve exactly that.",
     "Point to the animated statistics on the landing page — lost items per semester, recovery rate, response time."),

    (2, "Student Registration — Campus Geofencing",
     "Click 'Get Started' → 'Sign Up'. Fill in name, college email, select a campus. Show the 6 partner campus options.",
     "Registration is campus-aware. Each student is tied to a specific partner institution — you can only report and claim items within your enrolled campus ecosystem.",
     "Show that email must match a recognized campus domain pattern for verification."),

    (3, "Login &amp; Student Dashboard",
     "Log in with the student account. Show the main dashboard — active item feed, real-time notification bell, campus filter, quick-report button.",
     "Once logged in, students see a live feed of reported found items on their campus. The feed updates in real-time thanks to WebSocket — no page refresh needed.",
     "Toggle the notification bell to show push notifications enabled via VAPID Web Push."),

    (4, "Report a Found Item — AI Classification Pipeline",
     "Click 'Report Found Item'. Upload a test photo (e.g. a water bottle or bag). Watch the YOLOv5 AI spinner run, then see auto-filled category and tags.",
     "Watch closely — the moment you upload this photo, our Python AI service runs it through a YOLOv5n neural network trained on 80 object classes. Within seconds it identifies the object, extracts dominant colour, and estimates a confidence score.",
     "Upload from the test_images folder for a clean demo. The AI endpoint is POST /classify on port 5001."),

    (5, "AI Classification Result — Confidence &amp; Auto-Tags",
     "Show the returned JSON panel: detected class, confidence percentage, dominant colour, generated tags. Show the auto-filled form fields.",
     "The AI returns a confidence score — typically 85–97% for common campus items. It also extracts the dominant colour via colour-histogram analysis, which feeds directly into the matching algorithm. The student only needs to verify and submit.",
     "Mention that YOLOv5 uses ONNX runtime via OpenCV DNN — no GPU required, runs on a standard CPU."),

    (6, "Cross-Campus Matching — Similarity Score",
     "Submit the item. Navigate to 'My Reports' and click the submitted item. Show the 'Potential Matches' panel with percentage similarity scores.",
     "As soon as an item is submitted, the platform instantly cross-references it against all lost-item claims using a weighted five-factor formula: category 35%, title 20%, tags 15%, geographic proximity 15%, OCR text boost 15%.",
     "Show two or three matches ranked by score. Hover over a match to see the breakdown if available."),

    (7, "Real-Time Notifications — WebSocket Push",
     "Open a second browser window (Incognito). Log in as the item owner. Show the notification badge light up and alert pop in.",
     "The moment a high-confidence match is found, the platform pushes a real-time alert to the owner via WebSocket. They receive a notification card with item details, finder's campus, and a one-click link to initiate a claim.",
     "Use the socket.io DevTools tab to show the 'match_alert' event being emitted with its payload."),

    (8, "Encrypted Peer Chat",
     "Click 'Message Finder' on the match card. Show the chat window with the conversation thread between finder and owner.",
     "UniRetrieve has a built-in messaging system so the two parties can coordinate item handover without sharing personal contact details. All messages are stored server-side and conversation IDs are logged for audit.",
     "Show that chat loads conversation history — previous messages are persisted in MongoDB conversations collection."),

    (9, "Claim Verification — Two-Phase Adjudication",
     "Click 'Claim This Item'. Show Phase 1: challenge question about item details. Then Phase 2: upload a student ID photo for OCR verification.",
     "Claiming an item is a two-step verification process. First, the claimant answers specific questions only the true owner would know. Then they upload a student ID — Tesseract OCR extracts the USN or roll number and cross-checks it against their registered profile.",
     "Use one of the dummy ID card images in the test_images folder for the OCR demo."),

    (10, "Blockchain Proof-of-Return Certificate",
     "After claim approval, show the 'View Certificate' button. Click it to show the Ethereum transaction hash, block number, timestamp, and smart contract address on Sepolia testnet.",
     "Every successful item return is permanently recorded on the Ethereum Sepolia blockchain via our UniRetrieveLedger smart contract. This creates an immutable, tamper-proof audit trail — the university can verify every return event independently, forever.",
     "Copy the tx hash and show it on https://sepolia.etherscan.io — the block confirmation is live on-chain."),

    (11, "Admin Dashboard — Heatmap &amp; Analytics",
     "Switch to the Admin tab. Show the Campus Loss Heatmap on Google Maps, analytics cards (total reports, recovery rate, resolution time), and the audit log table.",
     "Campus admins get a bird's-eye view of item loss patterns. The heatmap reveals which zones — library, cafeteria, hostels — have the highest loss frequency, enabling targeted prevention strategies.",
     "Toggle between Normal and Satellite map view on the admin heatmap to show the multi-layer Google Maps engine."),

    (12, "Multi-Layer Google Maps — Normal / Satellite / 3D Terrain",
     "On the LocationPicker map (item report form), click the three map type buttons: Map → Satellite → 3D Terrain. Then toggle 3D View to show the aerial pitch tilt.",
     "Our map engine uses direct Google Maps tile servers — Normal for navigation, Satellite for aerial imagery, 3D Terrain for topographic view. The 3D tilt is a CSS perspective transform layered on Leaflet — no Google Maps API key required.",
     "Notice instant tile switching — no lag because we use setUrl() not full layer replacement."),
]

for s in steps:
    story.append(step_box(*s))

story.append(PageBreak())

# ── SECTION 3: FEATURE HIGHLIGHTS ────────────────────────────
story.append(section_banner("SECTION 3", "Feature Highlights & Their Roles"))
story.append(Spacer(1, 0.3*cm))
story.append(Paragraph("10 Core Features of UniRetrieve", sH1))
story.append(Paragraph("Each feature is purpose-built to solve a specific gap in the lost-and-found process.", sBody))
story.append(Spacer(1, 0.2*cm))

fh = [
    Paragraph('<b>Feature</b>',      S("fh", fontSize=9, fontName="Helvetica-Bold", textColor=C_WHITE_TXT)),
    Paragraph('<b>Role &amp; Purpose</b>', S("fh2", fontSize=9, fontName="Helvetica-Bold", textColor=C_WHITE_TXT)),
    Paragraph('<b>Technology</b>',   S("fh3", fontSize=9, fontName="Helvetica-Bold", textColor=C_WHITE_TXT)),
]
feat_rows = [fh] + [
    [Paragraph(n, S("fn", fontSize=9, fontName="Helvetica-Bold", textColor=c)),
     Paragraph(r, sSmall),
     Paragraph(t, S("ft", fontSize=8, textColor=C_MUTED))]
    for n,c,r,t in [
        ("🤖 YOLOv5 Visual Classification",    C_AMBER,
         "Automatically identifies category, type, and colour of a found item from a photo — eliminates manual categorisation errors.",
         "Python · OpenCV DNN · YOLOv5n ONNX · Flask"),
        ("📄 Tesseract OCR Student ID Reading", C_TEAL,
         "Extracts USN / roll number from student ID photos to verify claimant identity and boost match scoring.",
         "Tesseract.js · Node.js · Sharp image pre-processing"),
        ("🔢 Multi-Factor Cross-Matching",      C_PURPLE,
         "Ranks finder-owner pairs using 5-axis weighted score: category, title, tags, geolocation, OCR text — prevents false matches.",
         "Custom Node.js scoring engine · MongoDB aggregation"),
        ("🔗 Ethereum Blockchain Proof",        C_BLUE,
         "Records every confirmed return as an on-chain event via Solidity smart contract — immutable audit trail for institutions.",
         "Ethers.js · Hardhat · Solidity · Sepolia Testnet"),
        ("🗺️ Google Maps Multi-Layer Engine",   C_GREEN,
         "Campus location pins, heatmaps, and item coordinates on Normal / Satellite / 3D Terrain maps.",
         "Leaflet.js · Google Maps Tile Servers · CSS 3D Perspective"),
        ("🔐 Two-Phase Claim Adjudication",     C_RED,
         "Prevents fraud via knowledge challenge (descriptor) + identity document (OCR ID check) before approving any claim.",
         "Tesseract.js · Custom challenge API · JWT session tokens"),
        ("⚡ WebSocket Real-Time Alerts",       C_AMBER,
         "Delivers instant match notifications to item owners — sub-second latency, no polling needed.",
         "Socket.io · Node.js event bus · VAPID Web Push"),
        ("🕵️ PII Face Blurring",               C_TEAL,
         "Automatically blurs human faces in uploaded photos before storage — protects bystander privacy.",
         "OpenCV geometric fallback · Perceptual hashing · Flask"),
        ("🌡️ Campus Loss Heatmap",             C_PURPLE,
         "Aggregates item-loss coordinates into an admin heatmap — highlights problem zones for targeted interventions.",
         "Leaflet HeatLayer · MongoDB geo-queries · React admin dashboard"),
        ("💬 Encrypted Peer Chat",             C_BLUE,
         "Secure in-app messaging between finder and owner for handover coordination — no personal contact info shared.",
         "Socket.io · MongoDB conversations · JWT-authenticated rooms"),
    ]
]
ft = Table(feat_rows, colWidths=[4.2*cm, 7.5*cm, 5*cm])
ft.setStyle(TableStyle([
    ("BACKGROUND",    (0,0), (-1,0),  C_BG_HEADER),
    ("ROWBACKGROUNDS",(0,1), (-1,-1), [C_BG_ROW1, C_BG_ROW2]),
    ("FONTSIZE",      (0,0), (-1,-1), 9),
    ("TOPPADDING",    (0,0), (-1,-1), 7),
    ("BOTTOMPADDING", (0,0), (-1,-1), 7),
    ("LEFTPADDING",   (0,0), (-1,-1), 7),
    ("BOX",           (0,0), (-1,-1), 0.5, C_BORDER),
    ("INNERGRID",     (0,0), (-1,-1), 0.3, C_BORDER),
    ("VALIGN",        (0,0), (-1,-1), "TOP"),
]))
story.append(ft)
story.append(PageBreak())

# ── SECTION 4: USE OF PROJECT ─────────────────────────────────
story.append(section_banner("SECTION 4", "Use of Our Project"))
story.append(Spacer(1, 0.3*cm))
story.append(Paragraph("What Problem Does UniRetrieve Solve?", sH1))
story.append(Paragraph(
    "Every academic campus loses thousands of items annually. Traditional methods — notice boards, "
    "WhatsApp groups, security desks — are fragmented, unverifiable, and unscalable. UniRetrieve "
    "provides a centralised, automated, and evidence-backed solution.", sBody))

use_cases = [
    ("👨‍🎓 Student — Lost Item Owner",
     "Files a Lost Item report with description and last-seen location. Receives automatic match alerts "
     "when a similar item is found. Verifies identity via OCR to claim their item. Downloads a "
     "blockchain-signed certificate of recovery."),
    ("🧑‍🔧 Student / Staff — Found Item Finder",
     "Photographs and uploads a found item — AI auto-classifies it instantly. Pins the exact location "
     "on a Google Maps campus view. Receives chat message from matched owner and coordinates handover. "
     "Gets a notification when the item is officially returned."),
    ("🏛️ Campus Administration / Admin",
     "Monitors live heatmap of item loss hotspots across campus zones. Reviews audit logs with "
     "blockchain references. Tracks KPIs: total reports, recovery rate, resolution time. Exports "
     "reports for institutional records and policy review."),
    ("🔗 Multi-Campus Network Benefit",
     "Items lost on Campus A found by someone at Campus B are still matched. 6 partner campuses share "
     "one unified platform with campus-scoped visibility. Reduces inter-campus communication overhead "
     "for security personnel."),
]
for title, body in use_cases:
    story.append(KeepTogether([
        Paragraph(title, sH3),
        Paragraph(body, sBullet),
        Spacer(1, 0.1*cm),
    ]))

story.append(Paragraph("Societal &amp; Institutional Value", sH2))
story.append(Paragraph(
    "Beyond convenience, UniRetrieve builds institutional trust. The blockchain audit trail means no "
    "claim can be disputed without on-chain evidence. PII face-blurring and OCR identity verification "
    "ensure privacy compliance. Universities adopting UniRetrieve signal a commitment to student "
    "welfare, digital governance, and responsible AI deployment.", sBody))
story.append(PageBreak())

# ── SECTION 5: TECHNOLOGIES ───────────────────────────────────
story.append(section_banner("SECTION 5", "Uses of Technologies in Our Project"))
story.append(Spacer(1, 0.3*cm))
story.append(Paragraph("Technology Stack — What Each Layer Does", sH1))

tech = [
    ("⚛️  React 18 + Vite 6",             C_BLUE,
     "Frontend UI framework. Renders the student dashboard, item feed, map, chat, and admin analytics "
     "as a fast Single Page Application. Vite provides instant Hot Module Replacement and tree-shaken "
     "production builds for minimal bundle size."),
    ("🎨  Tailwind CSS + Framer Motion",   C_TEAL,
     "Utility-first CSS gives consistent dark-mode design across all 15+ pages. Framer Motion adds "
     "GPU-accelerated animations, micro-interactions, and smooth page transitions."),
    ("🟢  Node.js v24 + Express 5",        C_GREEN,
     "REST API backend handling auth (JWT), item CRUD, match scoring, file uploads, OCR processing, "
     "email dispatch, and WebSocket events. Express 5 provides async error handling out of the box."),
    ("🗄️  MongoDB + Mongoose",             C_AMBER,
     "NoSQL document database storing Users, Items (with AI metadata), Matches, and Conversations. "
     "Flexible schema accommodates variable AI fields (detected_class, confidence, dominant_colour) "
     "without migrations."),
    ("🐍  Python 3 + Flask",               C_PURPLE,
     "Microservice host for YOLOv5 AI pipeline and face-blurring. Flask exposes a lightweight REST "
     "endpoint that Node.js calls after photo upload — keeping AI in a separate process prevents "
     "blocking Node's event loop."),
    ("🤖  YOLOv5n (ONNX) + OpenCV DNN",   C_RED,
     "Real-time object detection neural network. The 'n' (nano) variant gives 50–80 ms CPU inference. "
     "OpenCV DNN loads the ONNX model, runs inference, and returns class IDs mapped to 80 COCO "
     "object categories."),
    ("📄  Tesseract.js",                   C_TEAL,
     "JavaScript port of Google's Tesseract OCR engine. Used server-side in Node.js to extract text "
     "from student ID card photos — specifically USN/roll numbers — for item tagging and claim "
     "identity verification."),
    ("🔗  Ethers.js + Hardhat + Solidity", C_BLUE,
     "Blockchain stack. Solidity smart contract (UniRetrieveLedger.sol) stores return event hashes "
     "on Ethereum Sepolia. Hardhat compiles and deploys it. Ethers.js is called from Node.js to sign "
     "and broadcast transactions after claim approval."),
    ("🗺️  Leaflet.js + Google Maps Tiles", C_GREEN,
     "Interactive map library rendering campus location pickers and admin heatmaps. Direct Google "
     "tile URLs (mt0–mt3.google.com/vt) provide Normal, Satellite, and 3D Terrain views — no API "
     "key required. Leaflet HeatLayer visualises loss-density."),
    ("⚡  Socket.io",                      C_AMBER,
     "Real-time bi-directional communication. Used for match alerts, live chat messaging, and admin "
     "dashboard live-refresh when new items are submitted."),
    ("📧  Nodemailer + Web Push (VAPID)",  C_PURPLE,
     "Dual notification system. Nodemailer sends transactional emails (OTP, claim approval, "
     "certificate). VAPID Web Push delivers browser push notifications to offline users."),
    ("🔐  JWT Authentication",             C_RED,
     "Stateless auth. Every API request carries a signed JWT containing user ID, campus, and role "
     "(student/admin). Server verifies the token without a DB lookup — enabling horizontal scaling."),
]
for icon_name, color, desc in tech:
    row = [[
        Paragraph(f'<font color="{color.hexval()}"><b>{icon_name}</b></font>', S("tn", fontSize=9, fontName="Helvetica-Bold", textColor=color)),
        Paragraph(desc, sSmall),
    ]]
    rt = Table(row, colWidths=[4.2*cm, W - 4.2*cm])
    rt.setStyle(TableStyle([
        ("BACKGROUND",    (0,0), (0,0), C_BG_ROW1),
        ("BACKGROUND",    (1,0), (1,0), C_BG_ROW2),
        ("TOPPADDING",    (0,0), (-1,-1), 6),
        ("BOTTOMPADDING", (0,0), (-1,-1), 6),
        ("LEFTPADDING",   (0,0), (-1,-1), 8),
        ("BOX",           (0,0), (-1,-1), 0.4, C_BORDER),
        ("VALIGN",        (0,0), (-1,-1), "TOP"),
    ]))
    story.append(rt)
    story.append(Spacer(1, 0.12*cm))
story.append(PageBreak())

# ── SECTION 6: HOW FEATURES WORK ─────────────────────────────
story.append(section_banner("SECTION 6", "Uses of Features & How They Work"))
story.append(Spacer(1, 0.3*cm))
story.append(Paragraph("Deep-Dive: Feature Mechanics", sH1))

features_detail = [
    ("🤖 YOLOv5 Visual Classification — Step-by-Step", C_AMBER, [
        "1. Student uploads a photo → Node.js backend receives it via multipart/form-data.",
        "2. Backend POSTs image bytes to the Python Flask microservice at POST /classify.",
        "3. Flask loads YOLOv5n.onnx via cv2.dnn.readNetFromONNX() and runs forward inference.",
        "4. Output tensor (25,200 × 85) is parsed: each row = [cx, cy, w, h, objectness, 80 class probs].",
        "5. Non-Maximum Suppression filters overlapping boxes; highest-confidence class is selected.",
        "6. COCO class ID is mapped to a campus category (e.g. 'bottle' → 'Water Bottle').",
        "7. For items not in COCO (ID cards, wallets), a perceptual-hash + geometric fallback is used.",
        "8. Dominant colour is extracted via K-Means colour histogram on the cropped bounding box.",
        "9. Response: {detected_class, confidence, campus_category, dominant_colour, tags[]}.",
        "10. Node.js pre-fills the report form with AI data; student verifies and submits.",
    ]),
    ("📄 Tesseract OCR Student ID Reading — Step-by-Step", C_TEAL, [
        "1. Student uploads an ID card photo during claim verification.",
        "2. Node.js receives image → runs Sharp pre-processing: grayscale, contrast boost, resize to 300 DPI.",
        "3. Tesseract.js runs recognize() on the processed image with English language pack.",
        "4. Output text is searched for USN patterns: regex /[A-Z0-9]{2}[A-Z]{2}\\d{2}[A-Z]{3}\\d{4}/.",
        "5. Extracted USN is compared to the user's registered USN in MongoDB.",
        "6. Match → identity confirmed, claim advances. Mismatch → claim rejected with reason.",
        "7. For item tagging: extracted text tokens are appended to the item's tags array.",
    ]),
    ("🔢 Multi-Factor Cross-Matching — Formula", C_PURPLE, [
        "Score = 0.35 × Category + 0.20 × Title + 0.15 × Tags + 0.15 × Geo + 0.15 × OCR_boost",
        "• Category (35%): Exact match = 1.0, parent-category match = 0.6, no match = 0.",
        "• Title (20%): Levenshtein distance normalised over max string length → similarity ratio.",
        "• Tags (15%): Jaccard similarity between tag sets of lost and found items.",
        "• Geo (15%): Haversine distance; score = max(0, 1 − dist_km / 5).",
        "• OCR boost (15%): If OCR text from found item contains tokens from lost item description.",
        "All items in DB are scored; pairs above threshold (0.45) are returned, sorted descending.",
    ]),
    ("🔗 Blockchain Proof of Return — Step-by-Step", C_BLUE, [
        "1. Admin approves a claim after both verification phases pass.",
        "2. Node.js constructs payload: {itemId, finderUsn, ownerUsn, timestamp, campusId}.",
        "3. Payload is SHA-256 hashed → stored as bytes32 on-chain.",
        "4. Ethers.js wallet signs and sends a transaction calling recordReturn().",
        "5. UniRetrieveLedger.sol emits a ReturnEvent log on Ethereum Sepolia.",
        "6. Transaction hash and block number are stored in MongoDB for the item record.",
        "7. Frontend fetches this hash and displays it as the 'Proof of Return Certificate'.",
        "8. Anyone can verify by pasting the tx hash into https://sepolia.etherscan.io.",
    ]),
    ("🗺️ Google Maps Multi-Layer Engine — How It Works", C_GREEN, [
        "• Leaflet.js manages the map canvas (pan, zoom, marker, heatmap layer).",
        "• Three tile layer configs: Normal (lyrs=m), Satellite (lyrs=y), 3D Terrain (lyrs=p).",
        "• Tile URL: https://mt{s}.google.com/vt/lyrs=m&x={x}&y={y}&z={z}",
        "• Switching map type calls tileLayer.setUrl(newUrl) — instant, no layer removal.",
        "• 3D Tilt: CSS transform: rotateX(26deg) scale(1.04) on the Leaflet container div.",
        "• Heatmap: Leaflet.heat ingests [lat, lng, intensity] tuples from MongoDB geo-queries.",
        "• Search: Nominatim OSM API for reverse geocoding — no key required.",
    ]),
    ("🔐 Two-Phase Claim Adjudication — How It Works", C_RED, [
        "Phase 1 — Knowledge Challenge:",
        "• System generates 3 questions about the item from its metadata (colour, brand, marks).",
        "• Claimant must answer at least 2 of 3 correctly within a 10-minute session window.",
        "• Answers are fuzzy-matched (Levenshtein) to allow minor spelling variations.",
        "Phase 2 — Identity Verification:",
        "• Claimant uploads a clear photo of their student ID card.",
        "• Tesseract OCR extracts USN/roll number from the photo.",
        "• Extracted USN is compared to the registered profile USN in MongoDB.",
        "• Only on dual-phase pass does the claim status change to 'Approved' and blockchain event fire.",
    ]),
]

for feat_title, color, points in features_detail:
    items = [Paragraph(f'<font color="{color.hexval()}"><b>{feat_title}</b></font>', sH2)]
    for p in points:
        prefix = "" if p.startswith("•") or p.startswith("Phase") or p.startswith("Score") else "• "
        items.append(Paragraph(prefix + p, sBullet))
    items.append(Spacer(1, 0.15*cm))
    story.append(KeepTogether(items))

story.append(PageBreak())

# ── SECTION 7: WHY THESE TECHNOLOGIES ────────────────────────
story.append(section_banner("SECTION 7", "Why We Are Using These Technologies & Features"))
story.append(Spacer(1, 0.3*cm))
story.append(Paragraph("Design Rationale &amp; Justification", sH1))
story.append(Paragraph(
    "Every technology and feature was selected after evaluating alternatives. "
    "Below is the rationale for each key decision.", sBody))
story.append(Spacer(1, 0.2*cm))

why_header = [
    Paragraph('<b>Technology / Feature</b>',    S("wh",  fontSize=9, fontName="Helvetica-Bold", textColor=C_WHITE_TXT)),
    Paragraph('<b>Alternatives Considered</b>', S("wh2", fontSize=9, fontName="Helvetica-Bold", textColor=C_WHITE_TXT)),
    Paragraph('<b>Why We Chose This</b>',       S("wh3", fontSize=9, fontName="Helvetica-Bold", textColor=C_WHITE_TXT)),
]
why_rows = [why_header] + [
    [Paragraph(f'<b>{n}</b>', S("wn", fontSize=9, fontName="Helvetica-Bold", textColor=c)),
     Paragraph(alt, sSmallM),
     Paragraph(why, sSmall)]
    for n,c,alt,why in [
        ("YOLOv5n (ONNX)\nfor object detection", C_AMBER,
         "TensorFlow MobileNet, ResNet, manual keyword entry",
         "Fastest CPU inference (50–80 ms). ONNX is framework-agnostic. No GPU needed — runs on demo laptop. 80 COCO classes cover most campus items."),
        ("Tesseract.js\nfor OCR on Node.js", C_TEAL,
         "Google Vision API, AWS Textract, Python pytesseract",
         "Runs entirely server-side — no external API cost or internet dependency. JavaScript native — no cross-language call. Sufficient accuracy for structured ID card text."),
        ("MongoDB\nfor data storage", C_PURPLE,
         "PostgreSQL, Firebase Realtime DB, MySQL",
         "Schema-free — AI-returned fields vary per item. Mongoose gives type safety. Native JSON matches Node.js and React data flow. Geospatial indexes for proximity queries."),
        ("Ethereum Sepolia\nfor audit trail", C_BLUE,
         "IPFS, centralised audit log, Hyperledger Fabric",
         "Public testnet — anyone can verify tx hash independently. Solidity is the most mature smart contract language. Sepolia is free and stable."),
        ("Leaflet + Google Tiles\ninstead of Google Maps SDK", C_GREEN,
         "Google Maps JS SDK (paid), Mapbox (paid), OpenStreetMap tiles",
         "Google tiles are free, high-resolution, and familiar. Leaflet is open-source with no usage limits. No API key billing risk. setUrl() switching is faster than SDK layer toggles."),
        ("Socket.io\nfor real-time events", C_AMBER,
         "Long polling, Server-Sent Events, Firebase Realtime DB",
         "Handles WebSocket with automatic fallback to long-polling — works in restricted campus networks. Room-based broadcasting maps perfectly to per-user notification scopes."),
        ("React 18 + Vite\nfor frontend", C_PURPLE,
         "Next.js, Angular, Vue.js, plain HTML/JS",
         "Component model maps naturally to complex UI state (item cards, chat, map, notifications). Vite's instant HMR accelerates development. Concurrent Mode improves perceived performance."),
        ("Python Flask\nfor AI microservice", C_RED,
         "Running AI inside Node.js, FastAPI, Django",
         "Python's AI/ML ecosystem (OpenCV, NumPy, Pillow) is unmatched. Separating AI as a microservice prevents Node event loop blocking. Flask's minimal overhead suits a single-endpoint service."),
        ("Two-Phase Claim\nverification", C_TEAL,
         "Single password verification, manual admin approval only",
         "Single-factor verification is gameable — anyone who knows an item exists can claim it. Dual-factor (knowledge + ID document) raises the bar to near-fraud-proof without admin bottleneck."),
        ("PII Face Blurring\nbefore storage", C_BLUE,
         "No processing, manual review, opt-in blur",
         "Campus items are often photographed in public — bystanders appear in photos. Automatic pre-storage blurring ensures privacy compliance without burdening the uploader."),
    ]
]
wt = Table(why_rows, colWidths=[3.8*cm, 3.5*cm, W - 7.3*cm])
wt.setStyle(TableStyle([
    ("BACKGROUND",    (0,0), (-1,0),  C_BG_HEADER),
    ("ROWBACKGROUNDS",(0,1), (-1,-1), [C_BG_ROW1, C_BG_ROW2]),
    ("FONTSIZE",      (0,0), (-1,-1), 8.5),
    ("TOPPADDING",    (0,0), (-1,-1), 7),
    ("BOTTOMPADDING", (0,0), (-1,-1), 7),
    ("LEFTPADDING",   (0,0), (-1,-1), 7),
    ("BOX",           (0,0), (-1,-1), 0.5, C_BORDER),
    ("INNERGRID",     (0,0), (-1,-1), 0.3, C_BORDER),
    ("VALIGN",        (0,0), (-1,-1), "TOP"),
]))
story.append(wt)
story.append(Spacer(1, 0.4*cm))

story.append(Paragraph("Summary: The UniRetrieve Advantage", sH2))
summary = [
    ["🎯 Automated", "AI does classification, algorithm does matching, blockchain does auditing — minimal staff effort."],
    ["🔒 Verifiable", "Every claim has an on-chain fingerprint. Disputes are resolved with cryptographic evidence."],
    ["📡 Real-Time",  "WebSocket notifications mean owners are alerted within seconds, not hours."],
    ["🌐 Scalable",   "Microservice architecture allows AI, backend, and DB to scale independently."],
    ["🛡️ Private",   "PII blurring + JWT auth + OCR identity check = privacy-first design."],
    ["🆓 Cost-Free",  "No paid APIs — Google tiles (free), Tesseract (open-source), Sepolia (testnet)."],
]
st = Table(summary, colWidths=[2.5*cm, W - 2.5*cm])
st.setStyle(TableStyle([
    ("BACKGROUND",    (0,0), (0,-1), C_BG_HEADER),
    ("BACKGROUND",    (1,0), (1,-1), C_BG_ROW1),
    ("TEXTCOLOR",     (0,0), (0,-1), C_WHITE_TXT),
    ("TEXTCOLOR",     (1,0), (1,-1), C_BLACK),
    ("FONTNAME",      (0,0), (0,-1), "Helvetica-Bold"),
    ("FONTSIZE",      (0,0), (-1,-1), 9),
    ("TOPPADDING",    (0,0), (-1,-1), 7),
    ("BOTTOMPADDING", (0,0), (-1,-1), 7),
    ("LEFTPADDING",   (0,0), (-1,-1), 10),
    ("BOX",           (0,0), (-1,-1), 0.5, C_BORDER),
    ("INNERGRID",     (0,0), (-1,-1), 0.3, C_BORDER),
    ("VALIGN",        (0,0), (-1,-1), "MIDDLE"),
]))
story.append(st)
story.append(Spacer(1, 0.5*cm))
story.append(hr(C_BG_HEADER, 1.2))
story.append(Spacer(1, 0.2*cm))
story.append(Paragraph(
    "UniRetrieve — Bridging AI, Blockchain &amp; Campus Life  ·  Built with ❤️ by the UniRetrieve Team  ·  2026",
    S("foot1", fontSize=9, alignment=TA_CENTER, textColor=C_DARK, fontName="Helvetica-Bold")))
story.append(Paragraph(
    "SDMIT Ujire · Srinivas University · AJIET · SMVITM · KLS VDIT · KLE Tech Hubli",
    S("foot2", fontSize=8, alignment=TA_CENTER, textColor=C_MUTED)))

# ── BUILD ─────────────────────────────────────────────────────
doc.build(story)
print(f"✅  PDF saved → {OUTPUT}")
print(f"📄  File size: {os.path.getsize(OUTPUT):,} bytes")
