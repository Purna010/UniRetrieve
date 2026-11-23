"""
UniRetrieve Exhibition & Demonstration Guide — PDF Generator
Uses reportlab only (already installed). Run: python generate_exhibition_guide.py
"""

from reportlab.lib.pagesizes import A4
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import cm
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle,
    HRFlowable, PageBreak, KeepTogether
)
from reportlab.lib.enums import TA_CENTER, TA_LEFT, TA_JUSTIFY
from reportlab.platypus import ListFlowable, ListItem
from reportlab.lib.colors import HexColor
import os

# ── Colour palette ──────────────────────────────────────────────────────────
C_DARK    = HexColor("#0f172a")   # navy background
C_MID     = HexColor("#1e293b")   # card background
C_AMBER   = HexColor("#f59e0b")   # accent amber
C_TEAL    = HexColor("#14b8a6")   # teal accent
C_PURPLE  = HexColor("#8b5cf6")   # purple accent
C_RED     = HexColor("#ef4444")   # red accent
C_WHITE   = HexColor("#f8fafc")   # near-white text
C_MUTED   = HexColor("#64748b")   # muted text
C_LIGHT   = HexColor("#e2e8f0")   # light grey
C_BORDER  = HexColor("#334155")   # border lines
C_GREEN   = HexColor("#22c55e")   # green
C_BLUE    = HexColor("#3b82f6")   # blue

PAGE_W, PAGE_H = A4

OUTPUT = r"E:\UniRetrieve\UniRetrieve_Exhibition_Guide.pdf"

# ── Document ─────────────────────────────────────────────────────────────────
doc = SimpleDocTemplate(
    OUTPUT,
    pagesize=A4,
    rightMargin=1.8*cm, leftMargin=1.8*cm,
    topMargin=2*cm,     bottomMargin=2*cm,
    title="UniRetrieve Exhibition & Demonstration Guide",
    author="UniRetrieve Team",
)

styles = getSampleStyleSheet()

def S(name, **kw):
    """Create a named ParagraphStyle."""
    return ParagraphStyle(name, **kw)

# Custom styles
sTitle = S("sTitle",
    fontSize=28, leading=34, textColor=C_AMBER,
    fontName="Helvetica-Bold", alignment=TA_CENTER, spaceAfter=6)

sSubTitle = S("sSubTitle",
    fontSize=14, leading=18, textColor=C_TEAL,
    fontName="Helvetica-Bold", alignment=TA_CENTER, spaceAfter=4)

sMeta = S("sMeta",
    fontSize=10, leading=14, textColor=C_MUTED,
    fontName="Helvetica", alignment=TA_CENTER, spaceAfter=4)

sH1 = S("sH1",
    fontSize=16, leading=20, textColor=C_AMBER,
    fontName="Helvetica-Bold", spaceBefore=14, spaceAfter=6)

sH2 = S("sH2",
    fontSize=13, leading=17, textColor=C_TEAL,
    fontName="Helvetica-Bold", spaceBefore=10, spaceAfter=4)

sH3 = S("sH3",
    fontSize=11, leading=15, textColor=C_PURPLE,
    fontName="Helvetica-Bold", spaceBefore=8, spaceAfter=3)

sBody = S("sBody",
    fontSize=10, leading=14, textColor=C_LIGHT,
    fontName="Helvetica", alignment=TA_JUSTIFY, spaceAfter=4)

sBullet = S("sBullet",
    fontSize=10, leading=14, textColor=C_LIGHT,
    fontName="Helvetica", leftIndent=16, spaceAfter=2)

sCode = S("sCode",
    fontSize=9, leading=12, textColor=C_GREEN,
    fontName="Courier", leftIndent=12, spaceAfter=2,
    backColor=HexColor("#0d1f2d"), borderPad=4)

sLabel = S("sLabel",
    fontSize=8, leading=10, textColor=C_AMBER,
    fontName="Helvetica-Bold", spaceBefore=2, spaceAfter=1)

sCentered = S("sCentered",
    fontSize=10, leading=14, textColor=C_LIGHT,
    fontName="Helvetica", alignment=TA_CENTER, spaceAfter=4)

sSmall = S("sSmall",
    fontSize=8.5, leading=12, textColor=C_MUTED,
    fontName="Helvetica", spaceAfter=2)

sNote = S("sNote",
    fontSize=9, leading=12, textColor=C_AMBER,
    fontName="Helvetica-Oblique", leftIndent=12, spaceAfter=4)

def hr(color=C_BORDER, thickness=0.5):
    return HRFlowable(width="100%", thickness=thickness, color=color, spaceAfter=6, spaceBefore=6)

def tag_table(rows, col_widths):
    """Build a styled table."""
    t = Table(rows, colWidths=col_widths)
    return t

def section_banner(title, subtitle="", bg=C_DARK, fg=C_AMBER):
    data = [[Paragraph(f'<font color="{fg.hexval()}" size="14"><b>{title}</b></font>', styles["Normal"])]]
    if subtitle:
        data.append([Paragraph(f'<font color="#94a3b8" size="9">{subtitle}</font>', styles["Normal"])])
    t = Table(data, colWidths=[PAGE_W - 3.6*cm])
    t.setStyle(TableStyle([
        ("BACKGROUND", (0,0), (-1,-1), bg),
        ("LEFTPADDING",  (0,0), (-1,-1), 12),
        ("RIGHTPADDING", (0,0), (-1,-1), 12),
        ("TOPPADDING",   (0,0), (-1,-1), 8),
        ("BOTTOMPADDING",(0,0), (-1,-1), 8),
        ("ROUNDEDCORNERS", (0,0), (-1,-1), 6),
    ]))
    return t

def step_box(num, title, show_text, say_text, tip=""):
    """Single exhibition step card."""
    rows = [
        [
            Paragraph(f'<font color="#f59e0b" size="13"><b>Step {num}</b></font>', styles["Normal"]),
            Paragraph(f'<font color="#f8fafc" size="11"><b>{title}</b></font>', styles["Normal"]),
        ],
        [
            Paragraph("🖥  SHOW:", sLabel),
            Paragraph(show_text, sBody),
        ],
        [
            Paragraph("🗣  SAY:", sLabel),
            Paragraph(say_text, sBody),
        ],
    ]
    if tip:
        rows.append([
            Paragraph("💡 TIP:", sLabel),
            Paragraph(f'<i>{tip}</i>', sSmall),
        ])
    t = Table(rows, colWidths=[2.2*cm, PAGE_W - 3.6*cm - 2.2*cm])
    t.setStyle(TableStyle([
        ("BACKGROUND",   (0,0), (-1,-1), HexColor("#0f172a")),
        ("BACKGROUND",   (0,0), (1,0),   HexColor("#1e293b")),
        ("LEFTPADDING",  (0,0), (-1,-1), 8),
        ("RIGHTPADDING", (0,0), (-1,-1), 8),
        ("TOPPADDING",   (0,0), (-1,-1), 5),
        ("BOTTOMPADDING",(0,0), (-1,-1), 5),
        ("VALIGN",       (0,0), (-1,-1), "TOP"),
        ("BOX",          (0,0), (-1,-1), 0.8, C_BORDER),
        ("LINEBELOW",    (0,0), (1,0),   0.4, C_BORDER),
        ("SPAN",         (0,0), (0,0),   ),
    ]))
    return t

def feature_row(icon, name, role, tech, color=C_TEAL):
    return [
        Paragraph(f'<font size="14">{icon}</font>', sCentered),
        Paragraph(f'<font color="{color.hexval()}" size="10"><b>{name}</b></font>', styles["Normal"]),
        Paragraph(role, sSmall),
        Paragraph(f'<font color="#64748b" size="8">{tech}</font>', styles["Normal"]),
    ]

# ═════════════════════════════════════════════════════════════════════════════
# BUILD DOCUMENT
# ═════════════════════════════════════════════════════════════════════════════
story = []

# ─── COVER PAGE ─────────────────────────────────────────────────────────────
story.append(Spacer(1, 2.5*cm))

cover_data = [[
    Paragraph("🎓", S("logo", fontSize=52, alignment=TA_CENTER, spaceAfter=0))
]]
ct = Table(cover_data, colWidths=[PAGE_W - 3.6*cm])
ct.setStyle(TableStyle([
    ("ALIGN", (0,0), (-1,-1), "CENTER"),
    ("TOPPADDING", (0,0), (-1,-1), 20),
    ("BOTTOMPADDING", (0,0), (-1,-1), 10),
    ("BACKGROUND", (0,0), (-1,-1), HexColor("#1e293b")),
]))
story.append(ct)

story.append(Spacer(1, 0.5*cm))
story.append(Paragraph("UniRetrieve", sTitle))
story.append(Paragraph("Exhibition &amp; Demonstration Guide", sSubTitle))
story.append(Spacer(1, 0.3*cm))
story.append(hr(C_AMBER, 1.5))
story.append(Spacer(1, 0.3*cm))

tagline_data = [[
    Paragraph("AI-Powered Lost &amp; Found Platform for Multi-Campus Universities", sMeta),
]]
tt = Table(tagline_data, colWidths=[PAGE_W - 3.6*cm])
tt.setStyle(TableStyle([
    ("BACKGROUND", (0,0), (-1,-1), HexColor("#0f172a")),
    ("TOPPADDING", (0,0), (-1,-1), 10),
    ("BOTTOMPADDING", (0,0), (-1,-1), 10),
    ("LEFTPADDING", (0,0), (-1,-1), 20),
    ("RIGHTPADDING", (0,0), (-1,-1), 20),
]))
story.append(tt)

story.append(Spacer(1, 0.6*cm))

badges = [[
    Paragraph("🤖 YOLOv5 AI", sCentered),
    Paragraph("🔗 Blockchain", sCentered),
    Paragraph("🗺️ Google Maps", sCentered),
    Paragraph("🔐 OCR Verify", sCentered),
    Paragraph("⚡ Real-Time", sCentered),
]]
bt = Table(badges, colWidths=[(PAGE_W - 3.6*cm)/5]*5)
bt.setStyle(TableStyle([
    ("BACKGROUND",    (0,0), (-1,-1), HexColor("#1e293b")),
    ("BOX",           (0,0), (-1,-1), 0.5, C_BORDER),
    ("INNERGRID",     (0,0), (-1,-1), 0.5, C_BORDER),
    ("TOPPADDING",    (0,0), (-1,-1), 8),
    ("BOTTOMPADDING", (0,0), (-1,-1), 8),
    ("TEXTCOLOR",     (0,0), (-1,-1), C_LIGHT),
    ("FONTNAME",      (0,0), (-1,-1), "Helvetica-Bold"),
    ("FONTSIZE",      (0,0), (-1,-1), 9),
    ("ALIGN",         (0,0), (-1,-1), "CENTER"),
]))
story.append(bt)

story.append(Spacer(1, 0.6*cm))
story.append(Paragraph("Prepared for: Technical Exhibition &amp; Project Evaluation", sMeta))
story.append(Paragraph("November 2026  ·  Computer Science &amp; Engineering Department", sMeta))
story.append(Spacer(1, 1*cm))

campus_list = [
    "SDMIT Ujire", "Srinivas University Mangalore", "AJIET Mangalore",
    "SMVITM Bantakal", "KLS VDIT Haliyal", "KLE Tech Hubli"
]
campus_text = "   ·   ".join(campus_list)
story.append(Paragraph(f'<font color="#64748b" size="8">Partner Campuses: {campus_text}</font>', sCentered))

story.append(PageBreak())

# ─── SECTION 1: INTRODUCTION FOR EXHIBITORS ──────────────────────────────────
story.append(section_banner("SECTION 1", "Introduction for Exhibitors"))
story.append(Spacer(1, 0.3*cm))
story.append(Paragraph("Welcome, Judges &amp; Visitors!", sH1))
story.append(Paragraph(
    "UniRetrieve is a full-stack, AI-powered Lost &amp; Found management platform designed specifically for "
    "multi-campus university environments. Each year, thousands of students misplace belongings — ID cards, "
    "laptops, bags, water bottles, lab equipment — and existing bulletin-board or WhatsApp-group approaches "
    "fail to scale. UniRetrieve replaces this fragmented process with an intelligent, automated pipeline: "
    "computer-vision item classification, OCR-based student identity verification, real-time cross-campus "
    "matching, encrypted peer chat, and an immutable blockchain proof-of-return certificate.",
    sBody))
story.append(Spacer(1, 0.2*cm))

intro_highlights = [
    ["🏛️  Problem", "No scalable, verifiable system exists for campus lost-and-found across multiple institutions."],
    ["💡  Solution", "UniRetrieve — an AI + blockchain web platform that automates reporting, matching, verification &amp; handover."],
    ["👥  Users", "Students (report / claim items), Campus Security / Wardens (found items), Admins (analytics &amp; audit)."],
    ["📡  Infra", "React 18 frontend · Node.js backend · Python YOLOv5 AI · MongoDB · Ethereum Sepolia blockchain."],
]
it = Table(intro_highlights, colWidths=[3.5*cm, PAGE_W - 3.6*cm - 3.5*cm])
it.setStyle(TableStyle([
    ("BACKGROUND",    (0,0), (0,-1), HexColor("#1e293b")),
    ("BACKGROUND",    (1,0), (1,-1), HexColor("#0f172a")),
    ("TEXTCOLOR",     (0,0), (0,-1), C_AMBER),
    ("TEXTCOLOR",     (1,0), (1,-1), C_LIGHT),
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

story.append(Spacer(1, 0.4*cm))
story.append(Paragraph(
    "💡  Tip for Exhibitors: Keep the demo app open in two browser tabs — one logged in as a Student, "
    "one as an Admin — so you can switch roles seamlessly during the walkthrough.",
    sNote))

story.append(PageBreak())

# ─── SECTION 2: STEP-BY-STEP EXHIBITION WALKTHROUGH ──────────────────────────
story.append(section_banner("SECTION 2", "Step-by-Step Exhibition Walkthrough (12 Steps)"))
story.append(Spacer(1, 0.3*cm))
story.append(Paragraph("Complete Demonstration Script", sH1))
story.append(Paragraph(
    "Follow these 12 steps in order. Each card tells you exactly what to show on screen and what to say to judges.",
    sBody))
story.append(Spacer(1, 0.3*cm))

steps = [
    (1, "Landing Page — The Problem Statement",
     "Open http://localhost:5173 (or the hosted URL). Show the hero section: animated tagline, feature badges, campus partner logos.",
     "Every university campus faces the same invisible crisis — hundreds of items lost every semester with no efficient way to reunite them with owners. UniRetrieve is built to solve exactly that.",
     "Point to the animated statistics on the landing page — lost items per semester, recovery rate, response time."),

    (2, "Student Registration — Campus Geofencing",
     "Click 'Get Started' → 'Sign Up'. Fill in name, college email, select a campus from the dropdown. Show the 6 partner campus options.",
     "Registration is campus-aware. Each student is tied to a specific partner institution, and the platform enforces this boundary — you can only report and claim items within your enrolled campus ecosystem.",
     "Show that email must match a recognized campus domain pattern for verification."),

    (3, "Login &amp; Student Dashboard",
     "Log in with the student account. Show the main dashboard — active item feed, real-time notification bell, campus filter, quick-report button.",
     "Once logged in, students see a live feed of reported found items on their campus. The feed updates in real-time thanks to WebSocket connections — no page refresh needed.",
     "Toggle the notification bell to show that push notifications are enabled via VAPID Web Push."),

    (4, "Report a Found Item — AI Classification Pipeline",
     "Click 'Report Found Item'. Upload a test photo (e.g. a water bottle or bag). Watch the YOLOv5 AI spinner run, then show the auto-filled category and tags.",
     "Watch closely — the moment you upload this photo, our Python AI service runs it through a YOLOv5n neural network trained on 80 object classes. Within seconds, it identifies the object category, extracts dominant colour, and estimates a confidence score.",
     "Upload from the test_images folder for a clean demo. The AI endpoint is POST /api/cv/analyze."),

    (5, "AI Classification Result — Confidence &amp; Auto-Tags",
     "Show the returned JSON panel: detected class, confidence percentage, dominant colour, generated tags. Show the auto-filled form fields.",
     "The AI returns a confidence score — typically 85–97% for common campus items. It also extracts the dominant colour using colour-histogram analysis, which feeds directly into the matching algorithm. The student only needs to verify and submit.",
     "Mention that YOLOv5 uses ONNX runtime via OpenCV DNN — no GPU required, runs on a standard CPU."),

    (6, "Cross-Campus Matching — Similarity Score",
     "Submit the item report. Navigate to 'My Reports' and click the submitted item. Show the 'Potential Matches' panel with percentage similarity scores.",
     "As soon as an item is submitted, the platform instantly cross-references it against all lost-item claims using a weighted five-factor similarity formula: category weight 35%, title similarity 20%, tags 15%, geographic proximity 15%, and OCR-extracted text bonus 15%.",
     "Show two or three matches ranked by score. Hover over a match to show the breakdown tooltip if available."),

    (7, "Real-Time Notifications — WebSocket Push",
     "Open a second browser window (Incognito). Log in as the student who lost the matched item. Show the notification badge light up and the alert pop in.",
     "The moment a high-confidence match is found, the platform pushes a real-time alert to the owner via WebSocket. They receive a notification card showing the found item details, finder's campus, and a one-click link to initiate a claim.",
     "Use socket.io DevTools tab to show the event being emitted: 'match_alert' with payload."),

    (8, "Encrypted Peer Chat",
     "Click 'Message Finder' on the match card. Show the chat window opening with the conversation thread between finder and owner.",
     "UniRetrieve includes a built-in encrypted messaging system so the two parties can coordinate item handover without sharing personal contact details. All messages are stored server-side, end-to-end structured, and conversation IDs are logged for audit.",
     "Show that the chat loads conversation history — previous messages are persisted in MongoDB conversations collection."),

    (9, "Claim Verification — Two-Phase Adjudication",
     "Click 'Claim This Item'. Show Phase 1: challenge question (descriptive details about the item). Then Phase 2: upload a student ID photo for OCR verification.",
     "Claiming an item is a two-step verification process. First, the claimant must answer specific questions about the item that only the true owner would know. Then, they upload a student ID photo — Tesseract OCR extracts the USN or roll number and cross-checks it against their registered profile.",
     "Use one of the dummy ID card images in the test_images folder for the OCR demo."),

    (10, "Blockchain Proof-of-Return Certificate",
     "After claim approval, show the 'View Certificate' button. Click it to show the Ethereum transaction hash, block number, timestamp, and the smart contract address on Sepolia testnet.",
     "Every successful item return is permanently recorded on the Ethereum Sepolia blockchain via our UniRetrieveLedger smart contract. This creates an immutable, tamper-proof audit trail — the university administration can verify every return event independently, forever.",
     "Copy the transaction hash and show it on https://sepolia.etherscan.io — the block confirmation is live on-chain."),

    (11, "Admin Dashboard — Heatmap &amp; Analytics",
     "Switch to the Admin browser tab. Show the Campus Loss Heatmap on the Google Maps interface, the analytics cards (total reports, recovery rate, average resolution time), and the audit log table.",
     "Campus administrators get a bird's-eye view of item loss patterns. The heatmap reveals which campus zones — library, cafeteria, hostels — have the highest loss frequency, enabling targeted prevention strategies like additional signage or locker installations.",
     "Toggle between Normal and Satellite map view on the admin heatmap to show the multi-layer Google Maps engine."),

    (12, "Multi-Layer Google Maps — Normal / Satellite / 3D Terrain",
     "On the LocationPicker map (item report form), click through the three map type buttons: Map → Satellite → 3D Terrain. Then toggle the 3D View button to show the aerial pitch tilt.",
     "Our map engine uses direct Google Maps tile servers — Normal for street-level navigation, Satellite for aerial imagery, and 3D Terrain for topographic elevation view. The 3D tilt is a CSS perspective transform layered on Leaflet — no Google Maps API key required.",
     "Demonstrate switching map types: notice the instant tile swap — no lag because we use setUrl() not full layer replacement."),
]

for step in steps:
    story.append(KeepTogether([
        step_box(*step),
        Spacer(1, 0.25*cm),
    ]))

story.append(PageBreak())

# ─── SECTION 3: FEATURE HIGHLIGHTS ─────────────────────────────────────────
story.append(section_banner("SECTION 3", "Feature Highlights & Their Roles"))
story.append(Spacer(1, 0.3*cm))
story.append(Paragraph("10 Core Features of UniRetrieve", sH1))
story.append(Paragraph(
    "Each feature is purpose-built to solve a specific gap in the lost-and-found process.",
    sBody))
story.append(Spacer(1, 0.3*cm))

feat_header = [
    Paragraph("", styles["Normal"]),
    Paragraph('<b><font color="#f59e0b">Feature</font></b>', styles["Normal"]),
    Paragraph('<b><font color="#f59e0b">Role &amp; Purpose</font></b>', styles["Normal"]),
    Paragraph('<b><font color="#f59e0b">Technology Used</font></b>', styles["Normal"]),
]
feat_rows = [feat_header] + [
    feature_row("🤖", "YOLOv5 Visual Classification",
                "Automatically identifies the category, type, and colour of a found item from a photo — eliminates manual categorisation errors.",
                "Python · OpenCV DNN · YOLOv5n ONNX · Flask", C_AMBER),
    feature_row("📄", "Tesseract OCR Student ID Reading",
                "Extracts USN / roll number from uploaded student ID photos to verify claimant identity and boost match scoring for ID-card items.",
                "Tesseract.js · Node.js · Sharp image pre-processing", C_TEAL),
    feature_row("🔢", "Multi-Factor Cross-Matching Algorithm",
                "Ranks potential owner-finder pairs using a weighted 5-axis score: category, title, tags, geolocation, OCR text — prevents false matches.",
                "Custom Node.js scoring engine · MongoDB aggregation", C_PURPLE),
    feature_row("🔗", "Ethereum Blockchain Proof of Return",
                "Records every confirmed item return as an on-chain event via a Solidity smart contract — creates an immutable audit trail for institutions.",
                "Ethers.js · Hardhat · Solidity · Ethereum Sepolia Testnet", C_BLUE),
    feature_row("🗺️", "Google Maps Multi-Layer Engine",
                "Displays campus location pins, zone heatmaps, and item drop-off coordinates on interactive Normal / Satellite / 3D Terrain maps.",
                "Leaflet.js · Google Maps Tile Servers (no API key) · CSS 3D Perspective", C_GREEN),
    feature_row("🔐", "Two-Phase Claim Adjudication",
                "Prevents fraudulent claims through a descriptor challenge (knowledge factor) followed by OCR identity verification (ID factor).",
                "Tesseract.js · Custom challenge API · JWT session tokens", C_RED),
    feature_row("⚡", "WebSocket Real-Time Alerts",
                "Delivers instant match notifications to item owners without polling — sub-second latency for a seamless user experience.",
                "Socket.io · Node.js event bus · VAPID Web Push (Nodemailer fallback)", C_AMBER),
    feature_row("🕵️", "PII Face Blurring",
                "Automatically detects and blurs human faces in uploaded photos before they are stored — protects bystander privacy.",
                "OpenCV geometric fallback · Perceptual hashing · Python Flask middleware", C_TEAL),
    feature_row("🌡️", "Campus Loss Heatmap Telemetry",
                "Aggregates item-loss coordinates into an admin heatmap — highlights problem zones for targeted campus safety interventions.",
                "Leaflet HeatLayer plugin · MongoDB geo-queries · Admin React dashboard", C_PURPLE),
    feature_row("💬", "Encrypted Peer Chat",
                "Provides a secure in-app messaging channel between finder and owner for handover coordination — no personal contact info shared.",
                "Socket.io · MongoDB conversations collection · JWT-authenticated rooms", C_BLUE),
]
ft = Table(feat_rows, colWidths=[1.1*cm, 3.8*cm, 7.2*cm, 4.6*cm])
ft.setStyle(TableStyle([
    ("BACKGROUND",    (0,0), (-1,0),  HexColor("#1e293b")),
    ("BACKGROUND",    (0,1), (-1,-1), HexColor("#0f172a")),
    ("ROWBACKGROUNDS",(0,1), (-1,-1), [HexColor("#0f172a"), HexColor("#0d1a26")]),
    ("TEXTCOLOR",     (0,0), (-1,0),  C_AMBER),
    ("FONTNAME",      (0,0), (-1,0),  "Helvetica-Bold"),
    ("FONTSIZE",      (0,0), (-1,-1), 8.5),
    ("TOPPADDING",    (0,0), (-1,-1), 7),
    ("BOTTOMPADDING", (0,0), (-1,-1), 7),
    ("LEFTPADDING",   (0,0), (-1,-1), 7),
    ("BOX",           (0,0), (-1,-1), 0.5, C_BORDER),
    ("INNERGRID",     (0,0), (-1,-1), 0.3, C_BORDER),
    ("VALIGN",        (0,0), (-1,-1), "TOP"),
]))
story.append(ft)

story.append(PageBreak())

# ─── SECTION 4: USE OF OUR PROJECT ──────────────────────────────────────────
story.append(section_banner("SECTION 4", "Use of Our Project"))
story.append(Spacer(1, 0.3*cm))
story.append(Paragraph("What Problem Does UniRetrieve Solve?", sH1))
story.append(Paragraph(
    "Every academic campus loses thousands of items annually. Traditional methods — notice boards, "
    "WhatsApp groups, security desks — are fragmented, unverifiable, and unscalable across multiple campuses. "
    "UniRetrieve provides a centralised, automated, and evidence-backed solution.",
    sBody))

story.append(Paragraph("Primary Use Cases", sH2))

use_cases = [
    ("👨‍🎓 Student — Lost Item Owner",
     "• Files a Lost Item report with description, last seen location, and contact preference.\n"
     "• Receives automatic match alerts when a similar item is reported found on campus.\n"
     "• Verifies identity via OCR to claim their item.\n"
     "• Downloads a blockchain-signed certificate of recovery."),
    ("🧑‍🔧 Student / Staff — Found Item Finder",
     "• Photographs and uploads a found item — AI auto-classifies it instantly.\n"
     "• Pins the exact location on a Google Maps campus view.\n"
     "• Receives chat message from matched owner and coordinates handover.\n"
     "• Gets a notification when the item is officially returned."),
    ("🏛️ Campus Administration / Admin",
     "• Monitors the live heatmap of item loss hotspots across campus zones.\n"
     "• Reviews audit logs of every claim with blockchain transaction references.\n"
     "• Tracks KPIs: total reports, recovery rate, average resolution time, repeat offenders.\n"
     "• Exports reports for institutional records and policy review."),
    ("🔗 Multi-Campus Network Benefit",
     "• Items lost by a student from Campus A found by someone at Campus B are still matched.\n"
     "• Partner campuses (6 currently) share one unified platform with campus-scoped visibility.\n"
     "• Reduces inter-campus communication overhead for security personnel."),
]
for title, body in use_cases:
    story.append(KeepTogether([
        Paragraph(title, sH3),
        Paragraph(body.replace("\n", "<br/>"), sBullet),
        Spacer(1, 0.15*cm),
    ]))

story.append(Paragraph("Societal &amp; Institutional Value", sH2))
story.append(Paragraph(
    "Beyond convenience, UniRetrieve builds institutional trust. The blockchain audit trail means "
    "that no claim can be disputed without on-chain evidence. The PII face-blurring and OCR identity "
    "verification ensure GDPR-aligned privacy. Universities adopting UniRetrieve signal a commitment "
    "to student welfare, digital governance, and responsible AI deployment.",
    sBody))

story.append(PageBreak())

# ─── SECTION 5: USES OF TECHNOLOGIES ────────────────────────────────────────
story.append(section_banner("SECTION 5", "Uses of Technologies in Our Project"))
story.append(Spacer(1, 0.3*cm))
story.append(Paragraph("Technology Stack — What Each Layer Does", sH1))

tech_stack = [
    ("⚛️  React 18 + Vite 6", C_BLUE,
     "Frontend UI framework. Renders the student dashboard, item feed, map, chat, and admin analytics "
     "as a fast Single Page Application. Vite provides instant Hot Module Replacement during development "
     "and tree-shaken production builds for minimal bundle size."),
    ("🎨  Tailwind CSS + Framer Motion", C_TEAL,
     "Utility-first CSS gives consistent dark-mode design across all 15+ pages without writing custom CSS. "
     "Framer Motion adds GPU-accelerated entrance animations, micro-interactions on buttons, and smooth "
     "page transitions — making the UI feel professional and polished during the demo."),
    ("🟢  Node.js v24 + Express 5", C_GREEN,
     "The REST API backend handling authentication (JWT), item CRUD, match scoring, file uploads, "
     "OCR processing, email dispatch, and WebSocket events. Express 5 provides async error handling "
     "out of the box — no try/catch boilerplate needed."),
    ("🗄️  MongoDB + Mongoose", C_AMBER,
     "NoSQL document database storing Users, Items (with AI metadata), Matches, and Conversations. "
     "MongoDB's flexible schema accommodates the variable fields returned by AI classification "
     "(detected_class, confidence, dominant_colour) without schema migrations."),
    ("🐍  Python 3 + Flask", C_PURPLE,
     "Microservice host for the YOLOv5 AI pipeline and face-blurring logic. Flask exposes a lightweight "
     "REST endpoint (POST /analyze) that the Node.js backend calls after a photo upload. Keeping AI "
     "in a separate process prevents Node's event loop from blocking during heavy computation."),
    ("🤖  YOLOv5n (ONNX) + OpenCV DNN", C_RED,
     "Real-time object detection neural network. The 'n' (nano) variant is chosen for CPU inference "
     "speed — 50–80 ms per image on a standard laptop. OpenCV's DNN module loads the ONNX model, "
     "runs inference, and returns class IDs mapped to 80 COCO object categories."),
    ("📄  Tesseract.js", C_TEAL,
     "JavaScript port of Google's Tesseract OCR engine. Used server-side in Node.js to extract text "
     "from student ID card photos — specifically USN/roll numbers and names — for both item upload "
     "tagging and two-phase claim identity verification."),
    ("🔗  Ethers.js + Hardhat + Solidity", C_BLUE,
     "Blockchain integration stack. Solidity smart contract (UniRetrieveLedger.sol) stores return "
     "event hashes on Ethereum Sepolia testnet. Hardhat compiles and deploys the contract. "
     "Ethers.js is called from Node.js to sign and broadcast transactions after claim approval."),
    ("🗺️  Leaflet.js + Google Maps Tiles", C_GREEN,
     "Interactive map library rendering campus location pickers and admin heatmaps. Direct Google "
     "Maps tile server URLs (mt0–mt3.google.com/vt) provide Normal, Satellite, and 3D Terrain views "
     "without an API key. Leaflet HeatLayer plugin visualises loss-density for the admin dashboard."),
    ("⚡  Socket.io", C_AMBER,
     "Real-time bi-directional communication between server and client. Used for match alerts "
     "(server → client push on new match), live chat messaging (client ↔ client via server relay), "
     "and admin dashboard live-refresh when new items are submitted."),
    ("📧  Nodemailer + Web Push (VAPID)", C_PURPLE,
     "Dual notification system. Nodemailer sends transactional emails (OTP, claim approval, "
     "return certificate). VAPID Web Push delivers browser push notifications to offline users — "
     "so an owner gets notified even if they are not currently on the platform."),
    ("🔐  JWT (JSON Web Tokens)", C_RED,
     "Stateless authentication. Every API request carries a signed JWT containing user ID, "
     "campus, and role (student/admin). The server verifies the token without a database lookup — "
     "enabling horizontal scaling without session-store complexity."),
]

for icon_name, color, desc in tech_stack:
    row_data = [
        [
            Paragraph(f'<font color="{color.hexval()}" size="10"><b>{icon_name}</b></font>', styles["Normal"]),
            Paragraph(desc, sBody),
        ]
    ]
    rt = Table(row_data, colWidths=[4.5*cm, PAGE_W - 3.6*cm - 4.5*cm])
    rt.setStyle(TableStyle([
        ("BACKGROUND",    (0,0), (0,0), HexColor("#1e293b")),
        ("BACKGROUND",    (1,0), (1,0), HexColor("#0f172a")),
        ("TOPPADDING",    (0,0), (-1,-1), 6),
        ("BOTTOMPADDING", (0,0), (-1,-1), 6),
        ("LEFTPADDING",   (0,0), (-1,-1), 8),
        ("BOX",           (0,0), (-1,-1), 0.4, C_BORDER),
        ("VALIGN",        (0,0), (-1,-1), "TOP"),
    ]))
    story.append(rt)
    story.append(Spacer(1, 0.15*cm))

story.append(PageBreak())

# ─── SECTION 6: HOW FEATURES WORK ────────────────────────────────────────────
story.append(section_banner("SECTION 6", "Uses of Features & How They Work"))
story.append(Spacer(1, 0.3*cm))
story.append(Paragraph("Deep-Dive: Feature Mechanics", sH1))

features_detail = [
    ("🤖 YOLOv5 Visual Classification — How It Works", C_AMBER, [
        "1. Student uploads a photo → Node.js backend receives it via multipart/form-data.",
        "2. Backend POSTs the image bytes to the Python Flask microservice at POST /api/cv/analyze.",
        "3. Flask loads YOLOv5n.onnx via cv2.dnn.readNetFromONNX() and runs forward inference.",
        "4. Output tensor (25,200 × 85) is parsed: each row = [cx,cy,w,h, objectness, 80 class probs].",
        "5. Non-Maximum Suppression filters overlapping boxes; highest-confidence class is selected.",
        "6. COCO class ID is mapped to a campus category (e.g. 'bottle' → 'Water Bottle').",
        "7. For items not in COCO (ID cards, wallets), a perceptual-hash + geometric fallback is used.",
        "8. Dominant colour is extracted via K-Means colour histogram on the cropped bounding box.",
        "9. Response JSON: {detected_class, confidence, campus_category, dominant_colour, tags[]} is returned.",
        "10. Node.js pre-fills the report form with AI data; student verifies and submits.",
    ]),
    ("📄 Tesseract OCR Student ID Reading — How It Works", C_TEAL, [
        "1. Student uploads an ID card photo during claim verification (or item report for ID-card items).",
        "2. Node.js receives image → runs Sharp pre-processing: grayscale, contrast boost, resize to 300 DPI.",
        "3. Tesseract.js runs recognize() on the processed image with eng language pack.",
        "4. Output text is searched for USN patterns: regex /[A-Z0-9]{2}[A-Z]{2}\\d{2}[A-Z]{3}\\d{4}/.",
        "5. Extracted USN is compared to the user's registered USN in MongoDB.",
        "6. Match → identity confirmed, claim advances. Mismatch → claim rejected with reason.",
        "7. For item tagging: extracted text tokens are appended to the item's tags array for better matching.",
    ]),
    ("🔢 Multi-Factor Cross-Matching Algorithm — How It Works", C_PURPLE, [
        "Formula: Score = 0.35×Category + 0.20×Title + 0.15×Tags + 0.15×Geo + 0.15×OCR_boost",
        "• Category (35%): Exact match = 1.0, parent-category match = 0.6, no match = 0.",
        "• Title (20%): Levenshtein distance normalised over max string length → similarity ratio.",
        "• Tags (15%): Jaccard similarity between tag sets of lost and found items.",
        "• Geo (15%): Haversine distance between report coordinates; score = max(0, 1 - dist_km / 5).",
        "• OCR boost (15%): If OCR text from found item contains tokens from lost item description.",
        "All items in DB are scored against the new report; pairs above threshold (0.45) are returned.",
        "Results are sorted descending by score and displayed as match cards to the user.",
    ]),
    ("🔗 Ethereum Blockchain Proof of Return — How It Works", C_BLUE, [
        "1. Admin or system approves a claim after both verification phases pass.",
        "2. Node.js constructs a return event payload: {itemId, finderUsn, ownerUsn, timestamp, campusId}.",
        "3. Payload is hashed with SHA-256 → stored as bytes32 on-chain.",
        "4. Ethers.js wallet (funded Sepolia account) signs and sends a transaction calling recordReturn().",
        "5. Hardhat-deployed UniRetrieveLedger.sol emits a ReturnEvent log on-chain.",
        "6. Transaction hash and block number are stored in MongoDB for the item record.",
        "7. Frontend fetches this hash and displays it as the 'Proof of Return Certificate'.",
        "8. Anyone can verify by pasting the tx hash into https://sepolia.etherscan.io.",
    ]),
    ("🗺️ Google Maps Multi-Layer Engine — How It Works", C_GREEN, [
        "• Leaflet.js manages the map canvas (pan, zoom, marker, heatmap layer).",
        "• Three tile layer configs are defined: Normal (lyrs=m), Satellite (lyrs=y), 3D Terrain (lyrs=p).",
        "• Tile URL template: https://mt{s}.google.com/vt/lyrs=m&x={x}&y={y}&z={z}",
        "  Subdomains {s} = ['0','1','2','3'] — load-balanced across 4 Google tile servers.",
        "• Switching map type calls tileLayer.setUrl(newUrl) — no layer removal/re-add, so no lag.",
        "• 3D Tilt: CSS transform: rotateX(26deg) scale(1.04) applied to the Leaflet container div.",
        "  perspective: 1200px on parent container creates the aerial pitch illusion.",
        "• Heatmap: Leaflet.heat plugin ingests [lat, lng, intensity] tuples from MongoDB geo-queries.",
        "• Search: Nominatim OSM API for reverse geocoding and place lookup (no key required).",
    ]),
    ("🔐 Two-Phase Claim Adjudication — How It Works", C_RED, [
        "Phase 1 — Knowledge Challenge:",
        "• System generates 3 questions about the item from its metadata (colour, brand, distinguishing marks).",
        "• Claimant must answer at least 2 of 3 correctly within a 10-minute session window.",
        "• Answers are fuzzy-matched (Levenshtein) to allow minor spelling variations.",
        "Phase 2 — Identity Verification:",
        "• Claimant uploads a clear photo of their student ID card.",
        "• Tesseract OCR extracts USN/roll number from the photo.",
        "• Extracted USN is compared to the registered profile USN.",
        "• Only on dual-phase pass does the claim status change to 'Approved' and blockchain event fire.",
    ]),
    ("⚡ WebSocket Real-Time Alerts — How It Works", C_AMBER, [
        "• On server start, Socket.io attaches to the Express HTTP server.",
        "• Each authenticated user joins a personal room: socket.join('user_' + userId).",
        "• When a new item is submitted, the matching engine runs synchronously post-save.",
        "• For every match above threshold, server emits: io.to('user_' + ownerId).emit('match_alert', data).",
        "• Client React hook useEffect listens for 'match_alert' event and updates notification state.",
        "• Notification badge count increments; toast popup shows match summary.",
        "• Web Push (VAPID) fires as a fallback for users who are offline at match time.",
    ]),
]

for feat_title, color, points in features_detail:
    story.append(KeepTogether([
        Paragraph(f'<font color="{color.hexval()}">{feat_title}</font>', sH2),
        *[Paragraph(f"• {p}" if not p.startswith("•") and not p.startswith("Phase") and not p.startswith("Formula") else p, sBullet)
          for p in points],
        Spacer(1, 0.2*cm),
    ]))

story.append(PageBreak())

# ─── SECTION 7: WHY THESE TECHNOLOGIES ───────────────────────────────────────
story.append(section_banner("SECTION 7", "Why We Are Using These Technologies & Features"))
story.append(Spacer(1, 0.3*cm))
story.append(Paragraph("Design Rationale &amp; Justification", sH1))
story.append(Paragraph(
    "Every technology and feature in UniRetrieve was selected after evaluating alternatives. "
    "Below is the rationale for each key decision.",
    sBody))
story.append(Spacer(1, 0.2*cm))

why_header = [
    Paragraph('<b><font color="#f59e0b">Technology / Feature</font></b>', styles["Normal"]),
    Paragraph('<b><font color="#f59e0b">Alternatives Considered</font></b>', styles["Normal"]),
    Paragraph('<b><font color="#f59e0b">Why We Chose This</font></b>', styles["Normal"]),
]
why_rows = [why_header] + [
    [
        Paragraph('<font color="#14b8a6"><b>YOLOv5n (ONNX)</b></font>\nfor object detection', styles["Normal"]),
        Paragraph("TensorFlow MobileNet, ResNet, manual keyword entry", sSmall),
        Paragraph("Fastest CPU inference among YOLO variants (50–80 ms). ONNX format is framework-agnostic. No GPU needed — runs on demo laptop. 80 COCO classes cover most campus items.", sSmall),
    ],
    [
        Paragraph('<font color="#14b8a6"><b>Tesseract.js</b></font>\nfor OCR on Node.js', styles["Normal"]),
        Paragraph("Google Vision API, AWS Textract, Python pytesseract", sSmall),
        Paragraph("Runs entirely server-side — no external API cost or internet dependency. JavaScript native — no cross-language call needed. Sufficient accuracy for structured ID card text.", sSmall),
    ],
    [
        Paragraph('<font color="#14b8a6"><b>MongoDB</b></font>\nfor data storage', styles["Normal"]),
        Paragraph("PostgreSQL, Firebase Realtime DB, MySQL", sSmall),
        Paragraph("Schema-free — AI-returned fields (confidence, tags[]) vary per item. Mongoose ODM gives type safety. Native JSON storage matches Node.js and React data flow. Geospatial indexes for proximity queries.", sSmall),
    ],
    [
        Paragraph('<font color="#14b8a6"><b>Ethereum Sepolia</b></font>\nfor audit trail', styles["Normal"]),
        Paragraph("IPFS, centralised audit log, Hyperledger Fabric", sSmall),
        Paragraph("Public testnet — anyone can verify tx hash independently. Solidity is the most mature smart contract language. Sepolia is free and stable. Demonstrates real-world blockchain integration, not a simulation.", sSmall),
    ],
    [
        Paragraph('<font color="#14b8a6"><b>Leaflet + Google Tiles</b></font>\ninstead of Google Maps SDK', styles["Normal"]),
        Paragraph("Google Maps JS SDK (paid), Mapbox (paid after 50k requests), OpenStreetMap tiles", sSmall),
        Paragraph("Google tiles are free, high-resolution, and familiar to users. Leaflet is open-source with no usage limits. No API key billing risk during demo or production. setUrl() switching is faster than SDK layer toggles.", sSmall),
    ],
    [
        Paragraph('<font color="#14b8a6"><b>Socket.io</b></font>\nfor real-time events', styles["Normal"]),
        Paragraph("Long polling, Server-Sent Events (SSE), Firebase Realtime DB", sSmall),
        Paragraph("Socket.io handles WebSocket with automatic fallback to long-polling — works in restricted campus networks. Room-based broadcasting perfectly maps to per-user and per-campus notification scopes.", sSmall),
    ],
    [
        Paragraph('<font color="#14b8a6"><b>React 18 + Vite</b></font>\nfor frontend', styles["Normal"]),
        Paragraph("Next.js, Angular, Vue.js, plain HTML/JS", sSmall),
        Paragraph("React's component model maps naturally to complex UI state (item cards, chat, map, notifications). Vite's instant HMR accelerates development. Concurrent Mode in React 18 improves perceived performance.", sSmall),
    ],
    [
        Paragraph('<font color="#14b8a6"><b>Python Flask</b></font>\nfor AI microservice', styles["Normal"]),
        Paragraph("Running AI inside Node.js (onnxruntime-node), FastAPI, Django", sSmall),
        Paragraph("Python's AI/ML ecosystem (OpenCV, NumPy, Pillow) is unmatched. Separating AI as a microservice prevents Node event loop blocking. Flask's minimal overhead suits a single-endpoint service.", sSmall),
    ],
    [
        Paragraph('<font color="#14b8a6"><b>Two-Phase Claim</b></font>\nverification', styles["Normal"]),
        Paragraph("Single password verification, manual admin approval only", sSmall),
        Paragraph("Single-factor verification is gameable — anyone can claim if they know the item exists. Dual-factor (knowledge + identity document) raises the bar to near-fraud-proof without admin bottleneck.", sSmall),
    ],
    [
        Paragraph('<font color="#14b8a6"><b>PII Face Blurring</b></font>\nbefore storage', styles["Normal"]),
        Paragraph("No processing, manual review, opt-in blur", sSmall),
        Paragraph("Campus items are often photographed in public spaces — bystanders appear in photos. Automatic pre-storage blurring ensures GDPR/privacy compliance without burdening the uploader.", sSmall),
    ],
]
wt = Table(why_rows, colWidths=[3.8*cm, 3.8*cm, PAGE_W - 3.6*cm - 7.6*cm])
wt.setStyle(TableStyle([
    ("BACKGROUND",    (0,0), (-1,0),  HexColor("#1e293b")),
    ("BACKGROUND",    (0,1), (-1,-1), HexColor("#0f172a")),
    ("ROWBACKGROUNDS",(0,1), (-1,-1), [HexColor("#0f172a"), HexColor("#0d1a26")]),
    ("TEXTCOLOR",     (0,0), (-1,0),  C_AMBER),
    ("FONTNAME",      (0,0), (-1,0),  "Helvetica-Bold"),
    ("FONTSIZE",      (0,0), (-1,-1), 8),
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
summary_rows = [
    ["🎯 Automated", "Reduces staff workload — AI does classification, algorithm does matching, blockchain does auditing."],
    ["🔒 Verifiable", "Every claim has an on-chain fingerprint. Disputes are resolved with cryptographic evidence."],
    ["📡 Real-Time",  "WebSocket notifications mean owners are alerted within seconds, not hours."],
    ["🌐 Scalable",   "Microservice architecture allows AI, backend, and DB to scale independently."],
    ["🛡️ Private",    "PII blurring + JWT auth + OCR identity check = privacy-first design."],
    ["🆓 Cost-Free",  "No paid APIs — Google tiles (free), Tesseract (open-source), Sepolia (testnet). Zero licensing cost."],
]
st = Table(summary_rows, colWidths=[2.8*cm, PAGE_W - 3.6*cm - 2.8*cm])
st.setStyle(TableStyle([
    ("BACKGROUND",    (0,0), (0,-1), HexColor("#1e293b")),
    ("BACKGROUND",    (1,0), (1,-1), HexColor("#0f172a")),
    ("TEXTCOLOR",     (0,0), (0,-1), C_AMBER),
    ("TEXTCOLOR",     (1,0), (1,-1), C_LIGHT),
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

story.append(Spacer(1, 0.6*cm))
story.append(hr(C_AMBER, 1.0))
story.append(Spacer(1, 0.3*cm))
story.append(Paragraph(
    "UniRetrieve — Bridging AI, Blockchain &amp; Campus Life  ·  Built with ❤️ by the UniRetrieve Team  ·  2026",
    sCentered))
story.append(Paragraph(
    "SDMIT Ujire · Srinivas University · AJIET · SMVITM · KLS VDIT · KLE Tech Hubli",
    S("footer2", fontSize=8, alignment=TA_CENTER, textColor=C_MUTED)))

# ─── BUILD PDF ───────────────────────────────────────────────────────────────
doc.build(story)
print(f"✅  PDF saved → {OUTPUT}")
print(f"📄  File size: {os.path.getsize(OUTPUT):,} bytes")
