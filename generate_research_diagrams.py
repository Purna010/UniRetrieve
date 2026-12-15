"""
UniRetrieve Research Paper Diagram Generator
Produces IEEE / academic research-paper quality diagrams matching the exact
Times New Roman, rounded-rectangle, clean-arrow visual pattern of the reference figures.

Outputs to: E:\\UniRetrieve\\diagram img\\
Formats:
  - Vector PDF (.pdf)
  - 300-DPI PNG (.png) rendered directly from vector PDF
  - Editable Microsoft Word (.docx) using native VML grouped/ungroupable AutoShapes & arrow connectors
"""

import os
import math
from lxml import etree
from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.colors import black, white
import pymupdf
from docx import Document
from docx.shared import Pt, Inches
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement, parse_xml
from docx.oxml.ns import nsdecls, qn

OUT_DIR = r"E:\UniRetrieve\diagram img"
os.makedirs(OUT_DIR, exist_ok=True)

# Register genuine Times New Roman TTF if present on Windows
TIMES_REG = r"C:\Windows\Fonts\times.ttf"
TIMES_BOLD = r"C:\Windows\Fonts\timesbd.ttf"
if os.path.exists(TIMES_REG) and os.path.exists(TIMES_BOLD):
    pdfmetrics.registerFont(TTFont("TimesNR", TIMES_REG))
    pdfmetrics.registerFont(TTFont("TimesNR-Bold", TIMES_BOLD))
    FONT_REG = "TimesNR"
    FONT_BOLD = "TimesNR-Bold"
else:
    FONT_REG = "Times-Roman"
    FONT_BOLD = "Times-Bold"

# ─────────────────────────────────────────────────────────────────────────────
# DIAGRAM DATA MODELS (All coordinates in points, top-down y=0 at top)
# ─────────────────────────────────────────────────────────────────────────────

def make_fig1():
    """Figure 1: High-Level System Architecture (based on sysArch.tldr + current stack)"""
    W, H = 456, 470
    boxes = [
        {"id": "user",    "cx": 228, "y": 14,  "w": 190, "h": 36, "lines": ["User", "(Student, Reporter, and Campus Admin)"]},
        {"id": "ui",      "cx": 228, "y": 68,  "w": 226, "h": 36, "lines": ["Frontend UI", "(React 18, Google Maps, and Real-Time Chat)"]},
        {"id": "backend", "cx": 228, "y": 122, "w": 206, "h": 36, "lines": ["Backend Server", "(Node.js, Express 5, and Socket.io)"]},
        {"id": "logic",   "cx": 228, "y": 176, "w": 258, "h": 36, "lines": ["Application Logic Layer", "(Item Management, Two-Phase Claims, and RBAC)"]},
        # 3-way parallel intelligence layer
        {"id": "ai",      "cx": 74,  "y": 248, "w": 138, "h": 48, "lines": ["AI & OCR Engine", "(YOLOv5n Classification,", "Color, and Tesseract OCR)"]},
        {"id": "geo",     "cx": 228, "y": 248, "w": 142, "h": 48, "lines": ["Geospatial & Matching", "(5-Factor Similarity,", "Haversine, and Heatmaps)"]},
        {"id": "cv",      "cx": 382, "y": 248, "w": 138, "h": 48, "lines": ["Vision Privacy Guard", "(OpenCV PII Face Blur", "and ID Verification)"]},
        # Converging persistence, blockchain & analytics
        {"id": "chain",   "cx": 228, "y": 330, "w": 246, "h": 36, "lines": ["Blockchain & ZK Layer", "(Ethereum Sepolia ClaimsLedger & zk-SNARKs)"]},
        {"id": "db",      "cx": 228, "y": 384, "w": 230, "h": 36, "lines": ["Database Layer", "(MongoDB: Users, Items, Matches, and Chats)"]},
        {"id": "dash",    "cx": 228, "y": 438, "w": 246, "h": 36, "lines": ["Analytics Dashboard & Reports", "(Campus Loss Heatmaps and Proof Certificates)"]},
    ]
    # Note: bottom of last box = 474 -> adjust canvas height slightly
    H = 486
    arrows = [
        ("user", "ui", "center", "center"),
        ("ui", "backend", "center", "center"),
        ("backend", "logic", "center", "center"),
        # Fan-out from logic to 3 branches
        ("logic", "ai", "left_third", "center"),
        ("logic", "geo", "center", "center"),
        ("logic", "cv", "right_third", "center"),
        # Converge from 3 branches to chain
        ("ai", "chain", "center", "left_third"),
        ("geo", "chain", "center", "center"),
        ("cv", "chain", "center", "right_third"),
        # Down trunk
        ("chain", "db", "center", "center"),
        ("db", "dash", "center", "center"),
    ]
    return {
        "key": "Figure1_System_Architecture",
        "fig_num": "Figure 1:",
        "caption": "High-level architecture of the UniRetrieve AI- and blockchain-based campus asset recovery system.",
        "W": W, "H": H, "font_size": 9.5, "boxes": boxes, "arrows": arrows
    }


def make_fig2():
    """Figure 2: System Flowchart (vertical Start -> End workflow matching Reference Fig 2)"""
    W, H = 430, 560
    labels = [
        "Start",
        "User Registration / Campus-Scoped Login (JWT / ERP SSO)",
        "Lost or Found Item Report Submission",
        "Image Upload & OpenCV PII Face Redaction",
        "YOLOv5n Item Classification & Dominant Color Extraction",
        "Tesseract OCR Text & Student ID Keyword Extraction",
        "Google Maps Location Tagging (Normal / Satellite / 3D Terrain)",
        "Multi-Factor Cross-Matching (Category, Title, Tags, Geo, OCR)",
        "Real-Time Match Alert (Socket.io, Web Push, and Email)",
        "Encrypted Peer Chat & Two-Phase Claim Verification",
        "Ethereum Sepolia Blockchain Recording & Proof Certificate",
        "End",
    ]
    box_w = 310
    box_h = 26
    gap = 18
    y0 = 14
    boxes = []
    arrows = []
    for i, lbl in enumerate(labels):
        bid = f"step_{i}"
        boxes.append({"id": bid, "cx": W / 2, "y": y0 + i * (box_h + gap), "w": box_w, "h": box_h, "lines": [lbl]})
        if i > 0:
            arrows.append((f"step_{i-1}", bid, "center", "center"))
    H = y0 + len(labels) * box_h + (len(labels) - 1) * gap + 12
    return {
        "key": "Figure2_System_Flowchart",
        "fig_num": "Figure 2:",
        "caption": "System flowchart of the UniRetrieve AI-powered campus lost-and-found recovery pipeline.",
        "W": W, "H": H, "font_size": 9.5, "boxes": boxes, "arrows": arrows
    }


def make_fig3():
    """Figure 3: Multi-Factor Item Matching & Verification Workflow (matching Reference Fig 3)"""
    W, H = 420, 310
    labels = [
        "Reported Lost / Found Item Input (Photo, Description, GPS)",
        "Visual Classification & Color Analysis (YOLOv5n ONNX)",
        "Text & Student ID Recognition (Tesseract OCR Keywords)",
        "Geospatial Proximity Scoring (Haversine Distance & Campus Zone)",
        "Weighted Multi-Factor Similarity Score & Ranked Match List",
        "Two-Phase Claim Adjudication & Blockchain Proof Anchoring",
    ]
    box_w = 340
    box_h = 28
    gap = 20
    y0 = 14
    boxes = []
    arrows = []
    for i, lbl in enumerate(labels):
        bid = f"wf_{i}"
        boxes.append({"id": bid, "cx": W / 2, "y": y0 + i * (box_h + gap), "w": box_w, "h": box_h, "lines": [lbl]})
        if i > 0:
            arrows.append((f"wf_{i-1}", bid, "center", "center"))
    H = y0 + len(labels) * box_h + (len(labels) - 1) * gap + 12
    return {
        "key": "Figure3_Matching_Workflow",
        "fig_num": "Figure 3:",
        "caption": "Item matching and claim verification workflow combining computer vision, OCR, geospatial proximity, and blockchain anchoring.",
        "W": W, "H": H, "font_size": 9.5, "boxes": boxes, "arrows": arrows
    }


def make_fig4():
    """Figure 4: Modular Block Diagram (based on blockdiag.tldr & UI.tldr + latest updates)"""
    W, H = 440, 424
    boxes = [
        # Dual top inputs
        {"id": "lost_in",   "cx": 118, "y": 14,  "w": 170, "h": 34, "lines": ["Lost Item Input", "(Description, Photo, Last-Seen GPS)"]},
        {"id": "found_in",  "cx": 322, "y": 14,  "w": 170, "h": 34, "lines": ["Found Item Input", "(Item Photo, Drop-Off GPS, OCR Text)"]},
        # Dual preprocessing
        {"id": "txt_proc",  "cx": 118, "y": 72,  "w": 178, "h": 46, "lines": ["Text & OCR Processing", "(Cleaning, Tokenization,", "and USN / Keyword Extraction)"]},
        {"id": "img_proc",  "cx": 322, "y": 72,  "w": 178, "h": 46, "lines": ["Image & Vision Processing", "(YOLOv5n Classification,", "Color, and PII Face Redaction)"]},
        # Unified pipeline blocks
        {"id": "ml_match",  "cx": 220, "y": 152, "w": 274, "h": 42, "lines": ["Matching & ML Analysis Engine", "(5-Factor Similarity Scoring and Category Ranking)"]},
        {"id": "geo_proc",  "cx": 220, "y": 218, "w": 274, "h": 42, "lines": ["Geospatial Processing Layer", "(Google Maps Pinning, Haversine, and Loss Heatmaps)"]},
        {"id": "sec_ver",   "cx": 220, "y": 284, "w": 274, "h": 42, "lines": ["Security, Verification & Blockchain", "(Two-Phase Claim, Peer Chat, and Sepolia ClaimsLedger)"]},
        {"id": "db_store",  "cx": 220, "y": 350, "w": 274, "h": 42, "lines": ["Database & Analytics Layer", "(MongoDB Records, Admin KPIs, and Proof Certificates)"]},
    ]
    H = 406
    arrows = [
        ("lost_in", "txt_proc", "center", "center"),
        ("found_in", "img_proc", "center", "center"),
        ("txt_proc", "ml_match", "center", "left_quarter"),
        ("img_proc", "ml_match", "center", "right_quarter"),
        ("ml_match", "geo_proc", "center", "center"),
        ("geo_proc", "sec_ver", "center", "center"),
        ("sec_ver", "db_store", "center", "center"),
    ]
    return {
        "key": "Figure4_Block_Diagram",
        "fig_num": "Figure 4:",
        "caption": "Modular block diagram of UniRetrieve showing dual-stream item processing, cross-matching, and ledger storage.",
        "W": W, "H": H, "font_size": 9.5, "boxes": boxes, "arrows": arrows
    }


def make_fig5_uml():
    """Figure 5: UML Class Diagram of the UniRetrieve System"""
    W, H = 480, 430
    # 3 columns: w=136 each, gap=26, margin=10 => Col1 cx=78, Col2 cx=242, Col3 cx=404
    classes = [
        # Row 1 (y=14, h=126)
        {
            "id": "User", "cx": 78, "y": 14, "w": 136, "h": 126,
            "stereotype": "", "name": "User",
            "attrs": [
                "- id: String",
                "- name: String",
                "- email: String",
                "- role: String",
                "- studentId: String",
                "- collegeId: String",
                "- isStaff: Boolean",
            ],
            "methods": [
                "+ register(): AuthToken",
                "+ login(): AuthToken",
                "+ verifyERP(): Boolean",
            ]
        },
        {
            "id": "Item", "cx": 242, "y": 14, "w": 136, "h": 126,
            "stereotype": "", "name": "Item",
            "attrs": [
                "- id: String",
                "- type: 'lost' | 'found'",
                "- title: String",
                "- category: String",
                "- location: GeoJSONPoint",
                "- aiCategory: String",
                "- ocrKeywords: String[]",
                "- blockchainHash: String",
            ],
            "methods": [
                "+ createReport(): Item",
                "+ findMatches(): Match[]",
            ]
        },
        {
            "id": "Match", "cx": 404, "y": 14, "w": 136, "h": 126,
            "stereotype": "", "name": "Match",
            "attrs": [
                "- id: String",
                "- lostItemId: String",
                "- foundItemId: String",
                "- similarityScore: Number",
                "- ocrVerified: Boolean",
                "- verification: Object",
                "- claimTxHash: String",
                "- status: String",
            ],
            "methods": [
                "+ submitClaim(): Match",
                "+ resolveClaim(ok): void",
            ]
        },
        # Row 2 (y=176, h=104)
        {
            "id": "Conversation", "cx": 78, "y": 176, "w": 136, "h": 104,
            "stereotype": "", "name": "Conversation",
            "attrs": [
                "- id: String",
                "- matchId: String",
                "- participants: UserRef[]",
                "- itemTitle: String",
                "- unread: Number",
            ],
            "methods": [
                "+ createThread(): Conv",
                "+ markAsRead(): void",
            ]
        },
        {
            "id": "VisionAIService", "cx": 242, "y": 176, "w": 136, "h": 104,
            "stereotype": "<<microservice>>", "name": "VisionAIService",
            "attrs": [
                "- model: YOLOv5n (ONNX)",
                "- classesCount: 80",
                "- ocrEngine: Tesseract.js",
            ],
            "methods": [
                "+ classifyBatch(): PredictDTO",
                "+ redactPII(img): Base64",
                "+ extractOCR(img): String[]",
            ]
        },
        {
            "id": "Notification", "cx": 404, "y": 176, "w": 136, "h": 104,
            "stereotype": "", "name": "Notification",
            "attrs": [
                "- id: String",
                "- userId: String",
                "- type: String",
                "- title, message: String",
                "- read: Boolean",
            ],
            "methods": [
                "+ sendWebPush(): void",
                "+ sendEmail(): void",
                "+ emitSocketAlert(): void",
            ]
        },
        # Row 3 (y=318, h=96)
        {
            "id": "Message", "cx": 78, "y": 318, "w": 136, "h": 96,
            "stereotype": "", "name": "Message",
            "attrs": [
                "- id: String",
                "- conversationId: String",
                "- senderId: String",
                "- text: String",
                "- time: String",
            ],
            "methods": [
                "+ postMessage(): Message",
            ]
        },
        {
            "id": "BlockchainRelayer", "cx": 242, "y": 318, "w": 136, "h": 96,
            "stereotype": "<<service>>", "name": "BlockchainRelayer",
            "attrs": [
                "- network: Sepolia (11155111)",
                "- contractAddress: Address",
                "- provider: JsonRpcProvider",
            ],
            "methods": [
                "+ registerItemOnChain()",
                "+ logClaimOnChain()",
                "+ verifyZkProof(): Boolean",
            ]
        },
        {
            "id": "ClaimsLedger", "cx": 404, "y": 318, "w": 136, "h": 96,
            "stereotype": "<<smart contract>>", "name": "ClaimsLedger",
            "attrs": [
                "- owner: address",
                "- items: ItemRecordMap",
                "- claims: ClaimRecordMap",
            ],
            "methods": [
                "+ registerItem(id, hash)",
                "+ logClaim(matchId, sid)",
                "+ resolveClaim(matchId, ok)",
            ]
        },
    ]

    # Orthogonal connectors with exact waypoints, line style, markers, and labels
    connectors = [
        # User -> Item
        {"pts": [(146, 77), (174, 77)], "dashed": False, "start": "none", "end": "open_v",
         "labels": [(160, 70, "reports"), (152, 85, "1"), (167, 85, "0..*")]},
        # Item -> Match
        {"pts": [(310, 77), (336, 77)], "dashed": False, "start": "none", "end": "open_v",
         "labels": [(323, 70, "matches"), (316, 85, "2"), (329, 85, "0..*")]},
        # User -> Conversation
        {"pts": [(78, 140), (78, 176)], "dashed": False, "start": "none", "end": "open_v",
         "labels": [(100, 158, "participates"), (88, 148, "1..*"), (89, 167, "0..*")]},
        # Conversation ◆-> Message (Composition)
        {"pts": [(78, 280), (78, 318)], "dashed": False, "start": "diamond_filled", "end": "open_v",
         "labels": [(96, 299, "contains"), (87, 290, "1"), (89, 309, "0..*")]},
        # Item ..> VisionAIService
        {"pts": [(242, 140), (242, 176)], "dashed": True, "start": "none", "end": "open_v",
         "labels": [(263, 158, "<<uses>>")]},
        # Match -> Notification
        {"pts": [(404, 140), (404, 176)], "dashed": False, "start": "none", "end": "open_v",
         "labels": [(424, 158, "triggers"), (413, 148, "1"), (415, 167, "0..*")]},
        # Item ..> BlockchainRelayer (via left gutter x=160)
        {"pts": [(194, 140), (194, 154), (160, 154), (160, 298), (194, 298), (194, 318)],
         "dashed": True, "start": "none", "end": "open_v",
         "labels": [(217, 308, "<<anchors>>")]},
        # Match ..> BlockchainRelayer (via right gutter x=323)
        {"pts": [(356, 140), (356, 154), (323, 154), (323, 298), (290, 298), (290, 318)],
         "dashed": True, "start": "none", "end": "open_v",
         "labels": [(266, 308, "<<notarizes>>")]},
        # BlockchainRelayer ..> ClaimsLedger
        {"pts": [(310, 366), (336, 366)], "dashed": True, "start": "none", "end": "open_v",
         "labels": [(323, 359, "<<tx>>")]},
    ]
    return {
        "kind": "uml",
        "key": "Figure5_UML_Class_Diagram",
        "fig_num": "Figure 5:",
        "caption": "UML class diagram depicting UniRetrieve core entities, AI/OCR microservices, and Ethereum Sepolia smart-contract integration.",
        "W": W, "H": H, "font_size": 7.0, "classes": classes, "connectors": connectors
    }


def make_fig6_usecase():
    """Figure 6: UML Use Case Diagram of the UniRetrieve System"""
    W, H = 480, 464
    boundary = {"x": 114, "y": 14, "w": 252, "h": 436, "title": "UniRetrieve System"}

    actors = [
        {"id": "student", "cx": 46,  "cy": 146, "lines": ["Student /", "Reporter"]},
        {"id": "admin",   "cx": 46,  "cy": 358, "lines": ["Campus Admin /", "Security"]},
        {"id": "ai",      "cx": 434, "cy": 182, "lines": ["YOLOv5 &", "Tesseract OCR"]},
        {"id": "chain",   "cx": 434, "cy": 374, "lines": ["Ethereum", "Sepolia"]},
    ]

    # 11 clean oval use cases inside system boundary (cx=240, w=206, h=25)
    uc_labels = [
        ("uc1",  "Register / Campus Login (JWT & SSO)"),
        ("uc2",  "Select Location on Google Maps"),
        ("uc3",  "Report Item & AI Scan (YOLOv5n)"),
        ("uc4",  "PII Face Redaction (OpenCV Blur)"),
        ("uc5",  "Multi-Factor Match & Push Alerts"),
        ("uc6",  "Encrypted Peer-to-Peer Chat"),
        ("uc7",  "Submit Two-Phase Claim & ID OCR"),
        ("uc8",  "Adjudicate & Approve Claims"),
        ("uc9",  "Record Proof on ClaimsLedger"),
        ("uc10", "View Loss Heatmap & Analytics"),
        ("uc11", "Verify Blockchain Certificate"),
    ]
    use_cases = []
    uc_y0 = 42
    uc_h = 25
    uc_gap = 12
    for idx, (uid, text) in enumerate(uc_labels):
        use_cases.append({
            "id": uid, "cx": 240, "y": uc_y0 + idx * (uc_h + uc_gap),
            "w": 212, "h": uc_h, "text": text
        })

    # Clean actor <-> use case associations (zero crossing lines)
    assocs = [
        ("student", "uc1"),
        ("student", "uc2"),
        ("student", "uc3"),
        ("student", "uc5"),
        ("student", "uc6"),
        ("student", "uc7"),
        ("admin",   "uc8"),
        ("admin",   "uc9"),
        ("admin",   "uc10"),
        ("admin",   "uc11"),
        ("ai",      "uc3"),
        ("ai",      "uc4"),
        ("ai",      "uc7"),
        ("chain",   "uc9"),
        ("chain",   "uc11"),
    ]
    return {
        "kind": "usecase",
        "key": "Figure6_UML_Use_Case_Diagram",
        "fig_num": "Figure 6:",
        "caption": "UML use case diagram illustrating interactions among students, campus administrators, AI/OCR services, and the Ethereum Sepolia ledger.",
        "W": W, "H": H, "font_size": 8.0,
        "boundary": boundary, "actors": actors, "use_cases": use_cases, "assocs": assocs
    }


def make_fig7_activity():
    """Figure 7: UML Activity Diagram of the UniRetrieve Recovery Pipeline"""
    W, H = 480, 514
    cx_main = 176
    nodes = [
        {"kind": "start", "id": "start", "cx": cx_main, "cy": 18, "r": 6},
        {"kind": "action", "id": "auth", "cx": cx_main, "y": 40, "w": 222, "h": 24,
         "lines": ["User Authentication (JWT / ERP SSO)"]},
        {"kind": "action", "id": "report", "cx": cx_main, "y": 80, "w": 244, "h": 24,
         "lines": ["Report Item & Pin Location (Google Maps)"]},
        {"kind": "bar", "id": "fork", "cx": cx_main, "y": 120, "w": 200, "h": 3.5},
        {"kind": "action", "id": "vision", "cx": 100, "y": 140, "w": 146, "h": 30,
         "lines": ["PII Face Blur &", "YOLOv5n Classification"]},
        {"kind": "action", "id": "ocr", "cx": 252, "y": 140, "w": 146, "h": 30,
         "lines": ["Tesseract OCR Text", "Keyword Extraction"]},
        {"kind": "bar", "id": "join", "cx": cx_main, "y": 186, "w": 200, "h": 3.5},
        {"kind": "action", "id": "match", "cx": cx_main, "y": 206, "w": 248, "h": 26,
         "lines": ["Anchor Hash on Sepolia & Run 5-Factor Match"]},
        {"kind": "decision", "id": "dec_match", "cx": cx_main, "cy": 264, "hw": 68, "hh": 18,
         "lines": ["Match >= 60%?"]},
        {"kind": "action", "id": "await", "cx": 398, "y": 248, "w": 116, "h": 32,
         "lines": ["Store Active Record", "& Monitor Feed"]},
        {"kind": "action", "id": "alert", "cx": cx_main, "y": 302, "w": 248, "h": 26,
         "lines": ["Send Real-Time Alert (Socket.io / Push / Email)"]},
        {"kind": "action", "id": "claim", "cx": cx_main, "y": 344, "w": 248, "h": 26,
         "lines": ["Encrypted Peer Chat & Submit Claim (ID OCR)"]},
        {"kind": "decision", "id": "dec_claim", "cx": cx_main, "cy": 402, "hw": 68, "hh": 18,
         "lines": ["Claim Approved?"]},
        {"kind": "action", "id": "reject", "cx": 398, "y": 386, "w": 116, "h": 32,
         "lines": ["Log Rejection &", "Notify Claimant"]},
        {"kind": "action", "id": "resolve", "cx": cx_main, "y": 440, "w": 258, "h": 26,
         "lines": ["Log Resolution on ClaimsLedger & Issue Proof"]},
        {"kind": "end", "id": "end", "cx": cx_main, "cy": 494, "r": 7.5},
    ]

    flows = [
        {"pts": [(cx_main, 24), (cx_main, 40)], "labels": []},
        {"pts": [(cx_main, 64), (cx_main, 80)], "labels": []},
        {"pts": [(cx_main, 104), (cx_main, 120)], "labels": []},
        {"pts": [(100, 123.5), (100, 140)], "labels": []},
        {"pts": [(252, 123.5), (252, 140)], "labels": []},
        {"pts": [(100, 170), (100, 186)], "labels": []},
        {"pts": [(252, 170), (252, 186)], "labels": []},
        {"pts": [(cx_main, 189.5), (cx_main, 206)], "labels": []},
        {"pts": [(cx_main, 232), (cx_main, 246)], "labels": []},
        # Decision 1 branches
        {"pts": [(cx_main, 282), (cx_main, 302)], "labels": [(192, 291, "[Yes]")]},
        {"pts": [(244, 264), (340, 264)], "labels": [(292, 257, "[No]")]},
        # Alert -> Claim -> Decision 2
        {"pts": [(cx_main, 328), (cx_main, 344)], "labels": []},
        {"pts": [(cx_main, 370), (cx_main, 384)], "labels": []},
        # Decision 2 branches
        {"pts": [(cx_main, 420), (cx_main, 440)], "labels": [(192, 429, "[Yes]")]},
        {"pts": [(244, 402), (340, 402)], "labels": [(292, 395, "[No]")]},
        # Resolve -> End
        {"pts": [(cx_main, 466), (cx_main, 486.5)], "labels": []},
        # Right collector rail merging [No] branches cleanly into Final Node
        {"pts": [(456, 264), (468, 264), (468, 494), (183.5, 494)], "labels": []},
        {"pts": [(456, 402), (468, 402)], "no_arrow": True, "labels": []},
    ]
    return {
        "kind": "activity",
        "key": "Figure7_UML_Activity_Diagram",
        "fig_num": "Figure 7:",
        "caption": "UML activity diagram illustrating concurrent AI/OCR processing, cross-matching decisions, two-phase claims, and blockchain recording.",
        "W": W, "H": H, "font_size": 8.5, "nodes": nodes, "flows": flows
    }


def resolve_anchor(box, side, anchor_type):
    """Return (x, y) in top-down coordinates for an arrow endpoint."""
    cx = box["cx"]
    x_left = cx - box["w"] / 2.0
    x_right = cx + box["w"] / 2.0
    y = box["y"] + box["h"] if side == "bottom" else box["y"]

    if anchor_type == "center":
        return cx, y
    elif anchor_type == "left_third":
        return cx - box["w"] * 0.25, y
    elif anchor_type == "right_third":
        return cx + box["w"] * 0.25, y
    elif anchor_type == "left_quarter":
        return cx - box["w"] * 0.30, y
    elif anchor_type == "right_quarter":
        return cx + box["w"] * 0.30, y
    return cx, y


def wrap_caption(fig_num, caption, max_chars=74):
    """Split caption cleanly into centered lines matching academic style."""
    full = f"{fig_num} {caption}"
    words = full.split()
    lines = []
    cur = ""
    for w in words:
        cand = (cur + " " + w).strip()
        if len(cand) <= max_chars:
            cur = cand
        else:
            if cur:
                lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)
    return lines


# ─────────────────────────────────────────────────────────────────────────────
# PDF & PNG RENDERER (ReportLab Vector PDF -> PyMuPDF 300-DPI PNG)
# ─────────────────────────────────────────────────────────────────────────────

def draw_diagram_on_canvas(c, diag, page_w, page_h, center_vertically=True):
    W = diag["W"]
    H = diag["H"]
    cap_lines = wrap_caption(diag["fig_num"], diag["caption"], max_chars=76)
    cap_h = len(cap_lines) * 13 + 8
    total_h = H + cap_h

    ox = (page_w - W) / 2.0
    if center_vertically:
        oy_top = (page_h + total_h) / 2.0  # ReportLab y goes bottom-up
    else:
        oy_top = page_h - 36

    def pt(x, y_down):
        return ox + x, oy_top - y_down

    # White background (clean for paper embedding)
    c.setFillColor(white)
    c.rect(0, 0, page_w, page_h, stroke=0, fill=1)

    if diag.get("kind") == "uml":
        _draw_uml_on_canvas(c, diag, ox, oy_top, pt)
    elif diag.get("kind") == "usecase":
        _draw_usecase_on_canvas(c, diag, ox, oy_top, pt)
    elif diag.get("kind") == "activity":
        _draw_activity_on_canvas(c, diag, ox, oy_top, pt)
    else:
        _draw_flow_on_canvas(c, diag, ox, oy_top, pt)

    # Draw caption centered below diagram (bold "Figure X:" + regular rest)
    cap_y_start = oy_top - H - 10
    cap_fsize = 9.5
    for idx, line in enumerate(cap_lines):
        ly = cap_y_start - idx * 12.5
        if idx == 0 and line.startswith(diag["fig_num"]):
            prefix = diag["fig_num"]
            rest = line[len(prefix):]
            w_pre = pdfmetrics.stringWidth(prefix, FONT_BOLD, cap_fsize)
            w_rest = pdfmetrics.stringWidth(rest, FONT_REG, cap_fsize)
            total_w = w_pre + w_rest
            start_x = ox + W / 2.0 - total_w / 2.0
            c.setFont(FONT_BOLD, cap_fsize)
            c.drawString(start_x, ly, prefix)
            c.setFont(FONT_REG, cap_fsize)
            c.drawString(start_x + w_pre, ly, rest)
        else:
            c.setFont(FONT_REG, cap_fsize)
            c.drawCentredString(ox + W / 2.0, ly, line)


def _draw_flow_on_canvas(c, diag, ox, oy_top, pt):
    box_map = {b["id"]: b for b in diag["boxes"]}

    # Draw boxes
    c.setLineWidth(0.9)
    for b in diag["boxes"]:
        x0, y_top = pt(b["cx"] - b["w"] / 2.0, b["y"])
        y_bot = y_top - b["h"]
        c.setFillColor(white)
        c.setStrokeColor(black)
        c.roundRect(x0, y_bot, b["w"], b["h"], radius=5.5, stroke=1, fill=1)

        # Draw centered text lines
        lines = b["lines"]
        fsize = diag["font_size"]
        leading = fsize * 1.24
        text_block_h = (len(lines) - 1) * leading
        # Baseline adjustment for Times New Roman vertical centering
        y_center = y_bot + b["h"] / 2.0
        first_baseline = y_center + text_block_h / 2.0 - fsize * 0.32

        c.setFillColor(black)
        c.setFont(FONT_REG, fsize)
        for idx, line in enumerate(lines):
            c.drawCentredString(ox + b["cx"], first_baseline - idx * leading, line)

    # Draw arrows with crisp LaTeX/TikZ stealth arrowheads
    c.setLineWidth(0.9)
    c.setStrokeColor(black)
    c.setFillColor(black)
    for src_id, dst_id, src_anc, dst_anc in diag["arrows"]:
        sx, sy_d = resolve_anchor(box_map[src_id], "bottom", src_anc)
        ex, ey_d = resolve_anchor(box_map[dst_id], "top", dst_anc)
        x1, y1 = pt(sx, sy_d)
        x2, y2 = pt(ex, ey_d)

        dx = x2 - x1
        dy = y2 - y1
        dist = math.hypot(dx, dy)
        if dist < 1e-3:
            continue
        ux, uy = dx / dist, dy / dist

        # Shorten shaft slightly so tip hits edge cleanly
        tip_len = 6.2
        notch_len = 4.4
        half_w = 2.6
        shaft_end_x = x2 - ux * notch_len
        shaft_end_y = y2 - uy * notch_len

        c.line(x1, y1, shaft_end_x, shaft_end_y)

        # Perpendicular vector
        px, py = -uy, ux
        p = c.beginPath()
        p.moveTo(x2, y2)
        p.lineTo(x2 - ux * tip_len + px * half_w, y2 - uy * tip_len + py * half_w)
        p.lineTo(x2 - ux * notch_len, y2 - uy * notch_len)
        p.lineTo(x2 - ux * tip_len - px * half_w, y2 - uy * tip_len - py * half_w)
        p.close()
        c.drawPath(p, stroke=0, fill=1)


def _draw_uml_on_canvas(c, diag, ox, oy_top, pt):
    fsize = diag["font_size"]
    leading = 8.6

    # 1. Draw UML Class Boxes (3 compartments)
    for cls in diag["classes"]:
        x0, y_top = pt(cls["cx"] - cls["w"] / 2.0, cls["y"])
        bw, bh = cls["w"], cls["h"]
        y_bot = y_top - bh

        c.setLineWidth(0.9)
        c.setFillColor(white)
        c.setStrokeColor(black)
        c.roundRect(x0, y_bot, bw, bh, radius=3.5, stroke=1, fill=1)

        has_stereo = bool(cls["stereotype"])
        hdr_h = 20.5 if has_stereo else 14.5
        y_div1 = y_top - hdr_h

        c.setFillColor(black)
        if has_stereo:
            c.setFont(FONT_REG, 6.4)
            c.drawCentredString(ox + cls["cx"], y_top - 7.8, cls["stereotype"])
            c.setFont(FONT_BOLD, 8.2)
            c.drawCentredString(ox + cls["cx"], y_top - 16.5, cls["name"])
        else:
            c.setFont(FONT_BOLD, 8.2)
            c.drawCentredString(ox + cls["cx"], y_top - 10.2, cls["name"])

        c.setLineWidth(0.7)
        c.line(x0, y_div1, x0 + bw, y_div1)

        # Attributes compartment
        attrs_h = max(12.0, len(cls["attrs"]) * leading + 5.5)
        y_div2 = y_div1 - attrs_h

        c.setFont(FONT_REG, fsize)
        for i, attr in enumerate(cls["attrs"]):
            ay = y_div1 - 9.0 - i * leading
            c.drawString(x0 + 4.5, ay, attr)

        c.setLineWidth(0.7)
        c.line(x0, y_div2, x0 + bw, y_div2)

        # Methods compartment
        c.setFont(FONT_REG, fsize)
        for i, meth in enumerate(cls["methods"]):
            my = y_div2 - 9.0 - i * leading
            c.drawString(x0 + 4.5, my, meth)

    # 2. Draw UML Orthogonal Connectors + Markers + Labels
    for conn in diag["connectors"]:
        pts_rl = [pt(x, y) for x, y in conn["pts"]]
        c.saveState()
        c.setLineWidth(0.85)
        c.setStrokeColor(black)
        if conn["dashed"]:
            c.setDash(3.2, 2.2)

        p = c.beginPath()
        p.moveTo(pts_rl[0][0], pts_rl[0][1])
        for px, py in pts_rl[1:]:
            p.lineTo(px, py)
        c.drawPath(p, stroke=1, fill=0)
        c.restoreState()

        # Start marker (filled composition diamond)
        if conn["start"] == "diamond_filled" and len(pts_rl) >= 2:
            x1, y1 = pts_rl[0]
            x2, y2 = pts_rl[1]
            dx, dy = x2 - x1, y2 - y1
            d = math.hypot(dx, dy) or 1.0
            ux, uy = dx / d, dy / d
            px, py = -uy, ux
            dp = c.beginPath()
            dp.moveTo(x1, y1)
            dp.lineTo(x1 + ux * 4.5 + px * 3.0, y1 + uy * 4.5 + py * 3.0)
            dp.lineTo(x1 + ux * 9.0, y1 + uy * 9.0)
            dp.lineTo(x1 + ux * 4.5 - px * 3.0, y1 + uy * 4.5 - py * 3.0)
            dp.close()
            c.setFillColor(black)
            c.drawPath(dp, stroke=0, fill=1)

        # End marker (classic UML open V arrowhead)
        if conn["end"] == "open_v" and len(pts_rl) >= 2:
            x1, y1 = pts_rl[-2]
            x2, y2 = pts_rl[-1]
            dx, dy = x2 - x1, y2 - y1
            d = math.hypot(dx, dy) or 1.0
            ux, uy = dx / d, dy / d
            px, py = -uy, ux
            c.setLineWidth(0.9)
            c.setStrokeColor(black)
            c.line(x2, y2, x2 - ux * 5.8 + px * 2.8, y2 - uy * 5.8 + py * 2.8)
            c.line(x2, y2, x2 - ux * 5.8 - px * 2.8, y2 - uy * 5.8 - py * 2.8)

        # Connector labels & multiplicities
        c.setFont(FONT_REG, 6.7)
        c.setFillColor(black)
        for lx, ly_d, txt in conn["labels"]:
            rlx, rly = pt(lx, ly_d)
            c.drawCentredString(rlx, rly - 2.0, txt)


def _draw_usecase_on_canvas(c, diag, ox, oy_top, pt):
    b = diag["boundary"]
    bx0, by_top = pt(b["x"], b["y"])
    by_bot = by_top - b["h"]

    # 1. System Boundary Box
    c.setLineWidth(0.95)
    c.setFillColor(white)
    c.setStrokeColor(black)
    c.roundRect(bx0, by_bot, b["w"], b["h"], radius=4.0, stroke=1, fill=1)

    c.setFillColor(black)
    c.setFont(FONT_BOLD, 9.5)
    c.drawCentredString(ox + b["x"] + b["w"] / 2.0, by_top - 16.0, b["title"])

    uc_map = {u["id"]: u for u in diag["use_cases"]}
    actor_map = {a["id"]: a for a in diag["actors"]}

    # 2. Actor <-> Use Case Association Lines (drawn behind shapes)
    c.setLineWidth(0.85)
    c.setStrokeColor(black)
    for aid, uid in diag["assocs"]:
        a = actor_map[aid]
        u = uc_map[uid]
        is_left = a["cx"] < u["cx"]
        ax_d = a["cx"] + (14 if is_left else -14)
        ay_d = a["cy"] - 2
        ux_d = u["cx"] - u["w"] / 2.0 if is_left else u["cx"] + u["w"] / 2.0
        uy_d = u["y"] + u["h"] / 2.0
        x1, y1 = pt(ax_d, ay_d)
        x2, y2 = pt(ux_d, uy_d)
        c.line(x1, y1, x2, y2)

    # 3. Oval Use Cases
    fsize = diag["font_size"]
    for u in diag["use_cases"]:
        ux0, uy_top = pt(u["cx"] - u["w"] / 2.0, u["y"])
        uy_bot = uy_top - u["h"]
        c.setLineWidth(0.9)
        c.setFillColor(white)
        c.setStrokeColor(black)
        c.ellipse(ux0, uy_bot, ux0 + u["w"], uy_top, stroke=1, fill=1)

        c.setFillColor(black)
        c.setFont(FONT_REG, fsize)
        c.drawCentredString(ox + u["cx"], uy_bot + u["h"] / 2.0 - fsize * 0.32, u["text"])

    # 4. Stick Figure Actors
    for a in diag["actors"]:
        cx, cy = a["cx"], a["cy"]
        # Head circle
        hx, hy = pt(cx, cy - 16)
        c.setLineWidth(0.9)
        c.setFillColor(white)
        c.setStrokeColor(black)
        c.circle(hx, hy, 6.5, stroke=1, fill=1)
        # Torso
        tx1, ty1 = pt(cx, cy - 9.5)
        tx2, ty2 = pt(cx, cy + 8)
        c.line(tx1, ty1, tx2, ty2)
        # Arms
        ar1x, ar1y = pt(cx - 10, cy - 2)
        ar2x, ar2y = pt(cx + 10, cy - 2)
        c.line(ar1x, ar1y, ar2x, ar2y)
        # Legs
        llx, lly = pt(cx - 8, cy + 21)
        rlx, rly = pt(cx + 8, cy + 21)
        c.line(tx2, ty2, llx, lly)
        c.line(tx2, ty2, rlx, rly)

        # Actor label below stick figure
        c.setFillColor(black)
        c.setFont(FONT_BOLD, 8.0)
        for idx, line in enumerate(a["lines"]):
            lx, ly = pt(cx, cy + 31 + idx * 9.5)
            c.drawCentredString(lx, ly, line)


def _draw_activity_on_canvas(c, diag, ox, oy_top, pt):
    fsize = diag["font_size"]

    # 1. Draw Nodes
    for n in diag["nodes"]:
        k = n["kind"]
        if k == "start":
            sx, sy = pt(n["cx"], n["cy"])
            c.setFillColor(black)
            c.setStrokeColor(black)
            c.circle(sx, sy, n["r"], stroke=1, fill=1)
        elif k == "end":
            ex, ey = pt(n["cx"], n["cy"])
            c.setLineWidth(1.0)
            c.setFillColor(white)
            c.setStrokeColor(black)
            c.circle(ex, ey, n["r"], stroke=1, fill=1)
            c.setFillColor(black)
            c.circle(ex, ey, 4.5, stroke=0, fill=1)
        elif k == "bar":
            bx, by_top = pt(n["cx"] - n["w"] / 2.0, n["y"])
            c.setFillColor(black)
            c.setStrokeColor(black)
            c.rect(bx, by_top - n["h"], n["w"], n["h"], stroke=0, fill=1)
        elif k == "action":
            x0, y_top = pt(n["cx"] - n["w"] / 2.0, n["y"])
            y_bot = y_top - n["h"]
            c.setLineWidth(0.9)
            c.setFillColor(white)
            c.setStrokeColor(black)
            c.roundRect(x0, y_bot, n["w"], n["h"], radius=6.0, stroke=1, fill=1)

            lines = n["lines"]
            fs = 8.0 if len(lines) > 1 or n["w"] < 150 else fsize
            leading = fs * 1.2
            text_block_h = (len(lines) - 1) * leading
            first_base = y_bot + n["h"] / 2.0 + text_block_h / 2.0 - fs * 0.32
            c.setFillColor(black)
            c.setFont(FONT_REG, fs)
            for idx, line in enumerate(lines):
                c.drawCentredString(ox + n["cx"], first_base - idx * leading, line)
        elif k == "decision":
            top_p = pt(n["cx"], n["cy"] - n["hh"])
            rgt_p = pt(n["cx"] + n["hw"], n["cy"])
            bot_p = pt(n["cx"], n["cy"] + n["hh"])
            lft_p = pt(n["cx"] - n["hw"], n["cy"])
            c.setLineWidth(0.9)
            c.setFillColor(white)
            c.setStrokeColor(black)
            p = c.beginPath()
            p.moveTo(*top_p)
            p.lineTo(*rgt_p)
            p.lineTo(*bot_p)
            p.lineTo(*lft_p)
            p.close()
            c.drawPath(p, stroke=1, fill=1)

            c.setFillColor(black)
            c.setFont(FONT_REG, 7.8)
            dcx, dcy = pt(n["cx"], n["cy"])
            c.drawCentredString(dcx, dcy - 2.6, n["lines"][0])

    # 2. Draw Flow Arrows & Guard Labels
    for fl in diag["flows"]:
        pts_rl = [pt(x, y) for x, y in fl["pts"]]
        c.setLineWidth(0.85)
        c.setStrokeColor(black)
        c.setFillColor(black)

        if fl.get("no_arrow"):
            for i in range(len(pts_rl) - 1):
                c.line(pts_rl[i][0], pts_rl[i][1], pts_rl[i+1][0], pts_rl[i+1][1])
            continue

        # Draw segments up to final point (shorten last segment for stealth arrowhead)
        for i in range(len(pts_rl) - 2):
            c.line(pts_rl[i][0], pts_rl[i][1], pts_rl[i+1][0], pts_rl[i+1][1])

        x1, y1 = pts_rl[-2]
        x2, y2 = pts_rl[-1]
        dx, dy = x2 - x1, y2 - y1
        dist = math.hypot(dx, dy) or 1.0
        ux, uy = dx / dist, dy / dist
        tip_len, notch_len, half_w = 5.8, 4.1, 2.4
        c.line(x1, y1, x2 - ux * notch_len, y2 - uy * notch_len)

        px, py = -uy, ux
        ap = c.beginPath()
        ap.moveTo(x2, y2)
        ap.lineTo(x2 - ux * tip_len + px * half_w, y2 - uy * tip_len + py * half_w)
        ap.lineTo(x2 - ux * notch_len, y2 - uy * notch_len)
        ap.lineTo(x2 - ux * tip_len - px * half_w, y2 - uy * tip_len - py * half_w)
        ap.close()
        c.drawPath(ap, stroke=0, fill=1)

        c.setFont(FONT_REG, 7.6)
        for lx, ly_d, txt in fl["labels"]:
            rlx, rly = pt(lx, ly_d)
            c.drawCentredString(rlx, rly - 2.2, txt)


def generate_pdf_and_png(diag):
    cap_lines = wrap_caption(diag["fig_num"], diag["caption"], max_chars=76)
    cap_h = len(cap_lines) * 13 + 18
    pad_x = 24
    pad_y = 14
    pw = diag["W"] + pad_x * 2
    ph = diag["H"] + cap_h + pad_y * 2

    pdf_path = os.path.join(OUT_DIR, f"{diag['key']}.pdf")
    png_path = os.path.join(OUT_DIR, f"{diag['key']}.png")

    c = canvas.Canvas(pdf_path, pagesize=(pw, ph))
    c.setTitle(f"{diag['fig_num']} {diag['caption']}")
    c.setAuthor("UniRetrieve Research Team")
    draw_diagram_on_canvas(c, diag, pw, ph, center_vertically=True)
    c.showPage()
    c.save()

    # Render tight crisp 300 DPI PNG from vector PDF
    doc = pymupdf.open(pdf_path)
    pix = doc[0].get_pixmap(dpi=300, alpha=False)
    pix.save(png_path)
    doc.close()
    return pdf_path, png_path


def generate_combined_pdf(diags):
    out_pdf = os.path.join(OUT_DIR, "UniRetrieve_All_Diagrams.pdf")
    # Standard A4 size (595 x 842 pt)
    pw, ph = 595.27, 841.89
    c = canvas.Canvas(out_pdf, pagesize=(pw, ph))
    c.setTitle("UniRetrieve Research Paper Diagrams")
    for d in diags:
        draw_diagram_on_canvas(c, d, pw, ph, center_vertically=True)
        c.showPage()
    c.save()
    return out_pdf


# ─────────────────────────────────────────────────────────────────────────────
# EDITABLE MICROSOFT WORD (.DOCX) GENERATOR USING NATIVE VML VECTOR SHAPES
# ─────────────────────────────────────────────────────────────────────────────

def build_vml_diagram_element(diag, group_id_base=1000):
    """
    Build a centered <w:p> containing a <w:pict><v:group>...</v:group></w:pict>
    with individually editable <v:roundrect> AutoShapes (with Times New Roman textboxes)
    and editable <v:line>/<v:polyline> arrow connectors.
    """
    W = int(round(diag["W"]))
    H = int(round(diag["H"]))

    ns_w = "http://schemas.openxmlformats.org/wordprocessingml/2006/main"
    ns_v = "urn:schemas-microsoft-com:vml"
    ns_o = "urn:schemas-microsoft-com:office:office"

    nsmap = {"w": ns_w, "v": ns_v, "o": ns_o}

    p = etree.Element(f"{{{ns_w}}}p", nsmap=nsmap)
    pPr = etree.SubElement(p, f"{{{ns_w}}}pPr")
    jc = etree.SubElement(pPr, f"{{{ns_w}}}jc")
    jc.set(f"{{{ns_w}}}val", "center")
    spacing = etree.SubElement(pPr, f"{{{ns_w}}}spacing")
    spacing.set(f"{{{ns_w}}}before", "120")
    spacing.set(f"{{{ns_w}}}after", "80")

    r = etree.SubElement(p, f"{{{ns_w}}}r")
    pict = etree.SubElement(r, f"{{{ns_w}}}pict")

    group = etree.SubElement(pict, f"{{{ns_v}}}group")
    group.set("id", f"_x0000_s{group_id_base}")
    group.set("style", f"width:{W}pt;height:{H}pt")
    group.set("coordorigin", "0,0")
    group.set("coordsize", f"{W},{H}")

    shape_seq = group_id_base + 1

    if diag.get("kind") == "uml":
        _populate_uml_vml_group(group, diag, shape_seq, ns_w, ns_v)
        return p
    elif diag.get("kind") == "usecase":
        _populate_usecase_vml_group(group, diag, shape_seq, ns_w, ns_v)
        return p
    elif diag.get("kind") == "activity":
        _populate_activity_vml_group(group, diag, shape_seq, ns_w, ns_v)
        return p

    box_map = {b["id"]: b for b in diag["boxes"]}

    # Add editable rounded rectangles
    for b in diag["boxes"]:
        left = int(round(b["cx"] - b["w"] / 2.0))
        top = int(round(b["y"]))
        bw = int(round(b["w"]))
        bh = int(round(b["h"]))

        # Proportional corner radius (~5.5pt corner regardless of box height)
        min_dim = max(1, min(bw, bh))
        arc_ratio = min(0.25, 5.5 / min_dim)
        arc_val = f"{int(round(arc_ratio * 65536))}f"

        rr = etree.SubElement(group, f"{{{ns_v}}}roundrect")
        rr.set("id", f"_x0000_s{shape_seq}")
        shape_seq += 1
        rr.set("style", f"position:absolute;left:{left};top:{top};width:{bw};height:{bh};v-text-anchor:middle")
        rr.set("arcsize", arc_val)
        rr.set("fillcolor", "white")
        rr.set("strokecolor", "black")
        rr.set("strokeweight", "0.9pt")

        # Vertical centering inset calculation as fallback across Word/LibreOffice/WPS
        fsize = diag["font_size"]
        num_lines = len(b["lines"])
        est_text_h = num_lines * (fsize * 1.2)
        v_pad = max(1, int(round((bh - est_text_h) / 2.0 - 1)))

        tb = etree.SubElement(rr, f"{{{ns_v}}}textbox")
        tb.set("inset", f"3pt,{v_pad}pt,3pt,{v_pad}pt")

        txbx = etree.SubElement(tb, f"{{{ns_w}}}txbxContent")
        for line in b["lines"]:
            tp = etree.SubElement(txbx, f"{{{ns_w}}}p")
            tpPr = etree.SubElement(tp, f"{{{ns_w}}}pPr")
            tjc = etree.SubElement(tpPr, f"{{{ns_w}}}jc")
            tjc.set(f"{{{ns_w}}}val", "center")
            tsp = etree.SubElement(tpPr, f"{{{ns_w}}}spacing")
            tsp.set(f"{{{ns_w}}}before", "0")
            tsp.set(f"{{{ns_w}}}after", "0")
            tsp.set(f"{{{ns_w}}}line", "240")
            tsp.set(f"{{{ns_w}}}lineRule", "auto")

            tr = etree.SubElement(tp, f"{{{ns_w}}}r")
            trPr = etree.SubElement(tr, f"{{{ns_w}}}rPr")
            rFonts = etree.SubElement(trPr, f"{{{ns_w}}}rFonts")
            rFonts.set(f"{{{ns_w}}}ascii", "Times New Roman")
            rFonts.set(f"{{{ns_w}}}hAnsi", "Times New Roman")
            rFonts.set(f"{{{ns_w}}}cs", "Times New Roman")
            col = etree.SubElement(trPr, f"{{{ns_w}}}color")
            col.set(f"{{{ns_w}}}val", "000000")
            sz_half = str(int(round(fsize * 2)))
            sz = etree.SubElement(trPr, f"{{{ns_w}}}sz")
            sz.set(f"{{{ns_w}}}val", sz_half)
            szCs = etree.SubElement(trPr, f"{{{ns_w}}}szCs")
            szCs.set(f"{{{ns_w}}}val", sz_half)

            wt = etree.SubElement(tr, f"{{{ns_w}}}t")
            wt.text = line

    # Add editable arrow connectors
    for src_id, dst_id, src_anc, dst_anc in diag["arrows"]:
        sx, sy = resolve_anchor(box_map[src_id], "bottom", src_anc)
        ex, ey = resolve_anchor(box_map[dst_id], "top", dst_anc)

        ln = etree.SubElement(group, f"{{{ns_v}}}line")
        ln.set("id", f"_x0000_s{shape_seq}")
        shape_seq += 1
        ln.set("style", "position:absolute")
        ln.set("from", f"{int(round(sx))},{int(round(sy))}")
        ln.set("to", f"{int(round(ex))},{int(round(ey))}")
        ln.set("strokecolor", "black")
        ln.set("strokeweight", "0.9pt")

        st = etree.SubElement(ln, f"{{{ns_v}}}stroke")
        st.set("endarrow", "classic")
        st.set("endarrowwidth", "medium")
        st.set("endarrowlength", "medium")

    return p


def _add_uml_vml_para(txbx, text, ns_w, align="left", fsize=7.0, bold=False, bottom_border=False):
    tp = etree.SubElement(txbx, f"{{{ns_w}}}p")
    tpPr = etree.SubElement(tp, f"{{{ns_w}}}pPr")
    tjc = etree.SubElement(tpPr, f"{{{ns_w}}}jc")
    tjc.set(f"{{{ns_w}}}val", align)
    tsp = etree.SubElement(tpPr, f"{{{ns_w}}}spacing")
    tsp.set(f"{{{ns_w}}}before", "0")
    tsp.set(f"{{{ns_w}}}after", "20" if bottom_border else "0")
    tsp.set(f"{{{ns_w}}}line", "216")
    tsp.set(f"{{{ns_w}}}lineRule", "auto")

    if bottom_border:
        pbdr = etree.SubElement(tpPr, f"{{{ns_w}}}pBdr")
        bot = etree.SubElement(pbdr, f"{{{ns_w}}}bottom")
        bot.set(f"{{{ns_w}}}val", "single")
        bot.set(f"{{{ns_w}}}sz", "6")
        bot.set(f"{{{ns_w}}}space", "2")
        bot.set(f"{{{ns_w}}}color", "000000")

    tr = etree.SubElement(tp, f"{{{ns_w}}}r")
    trPr = etree.SubElement(tr, f"{{{ns_w}}}rPr")
    rFonts = etree.SubElement(trPr, f"{{{ns_w}}}rFonts")
    rFonts.set(f"{{{ns_w}}}ascii", "Times New Roman")
    rFonts.set(f"{{{ns_w}}}hAnsi", "Times New Roman")
    rFonts.set(f"{{{ns_w}}}cs", "Times New Roman")
    if bold:
        etree.SubElement(trPr, f"{{{ns_w}}}b")
    col = etree.SubElement(trPr, f"{{{ns_w}}}color")
    col.set(f"{{{ns_w}}}val", "000000")
    sz_half = str(int(round(fsize * 2)))
    sz = etree.SubElement(trPr, f"{{{ns_w}}}sz")
    sz.set(f"{{{ns_w}}}val", sz_half)
    szCs = etree.SubElement(trPr, f"{{{ns_w}}}szCs")
    szCs.set(f"{{{ns_w}}}val", sz_half)

    wt = etree.SubElement(tr, f"{{{ns_w}}}t")
    wt.text = text


def _populate_uml_vml_group(group, diag, shape_seq, ns_w, ns_v):
    # 1. Editable UML Class boxes with compartment bottom borders
    for cls in diag["classes"]:
        left = int(round(cls["cx"] - cls["w"] / 2.0))
        top = int(round(cls["y"]))
        bw = int(round(cls["w"]))
        bh = int(round(cls["h"]))

        min_dim = max(1, min(bw, bh))
        arc_val = f"{int(round(min(0.15, 3.5 / min_dim) * 65536))}f"

        rr = etree.SubElement(group, f"{{{ns_v}}}roundrect")
        rr.set("id", f"_x0000_s{shape_seq}")
        shape_seq += 1
        rr.set("style", f"position:absolute;left:{left};top:{top};width:{bw};height:{bh};v-text-anchor:top")
        rr.set("arcsize", arc_val)
        rr.set("fillcolor", "white")
        rr.set("strokecolor", "black")
        rr.set("strokeweight", "0.9pt")

        tb = etree.SubElement(rr, f"{{{ns_v}}}textbox")
        tb.set("inset", "4pt,3pt,4pt,2pt")
        txbx = etree.SubElement(tb, f"{{{ns_w}}}txbxContent")

        if cls["stereotype"]:
            _add_uml_vml_para(txbx, cls["stereotype"], ns_w, align="center", fsize=6.5, bold=False, bottom_border=False)
        _add_uml_vml_para(txbx, cls["name"], ns_w, align="center", fsize=8.2, bold=True, bottom_border=True)

        for idx, attr in enumerate(cls["attrs"]):
            is_last = (idx == len(cls["attrs"]) - 1)
            _add_uml_vml_para(txbx, attr, ns_w, align="left", fsize=7.0, bold=False, bottom_border=is_last)

        for meth in cls["methods"]:
            _add_uml_vml_para(txbx, meth, ns_w, align="left", fsize=7.0, bold=False, bottom_border=False)

    # 2. Editable UML Orthogonal Connectors + Markers + Labels
    for conn in diag["connectors"]:
        pts = conn["pts"]
        # Draw each segment or polyline in VML; <v:polyline> supports dashstyle + endarrow!
        pl = etree.SubElement(group, f"{{{ns_v}}}polyline")
        pl.set("id", f"_x0000_s{shape_seq}")
        shape_seq += 1
        pl.set("style", "position:absolute")
        pl.set("points", " ".join(f"{int(round(x))},{int(round(y))}" for x, y in pts))
        pl.set("filled", "f")
        pl.set("strokecolor", "black")
        pl.set("strokeweight", "0.85pt")

        st = etree.SubElement(pl, f"{{{ns_v}}}stroke")
        if conn["dashed"]:
            st.set("dashstyle", "dash")
        if conn["start"] == "diamond_filled":
            st.set("startarrow", "diamond")
            st.set("startarrowwidth", "medium")
            st.set("startarrowlength", "medium")
        if conn["end"] == "open_v":
            st.set("endarrow", "open")
            st.set("endarrowwidth", "medium")
            st.set("endarrowlength", "medium")

        # Editable transparent borderless text labels for roles/multiplicities
        for lx, ly, txt in conn["labels"]:
            lw = max(24, len(txt) * 5 + 8)
            lh = 12
            lbox = etree.SubElement(group, f"{{{ns_v}}}rect")
            lbox.set("id", f"_x0000_s{shape_seq}")
            shape_seq += 1
            lbox.set("style", f"position:absolute;left:{int(round(lx - lw/2.0))};top:{int(round(ly - lh/2.0))};width:{lw};height:{lh};v-text-anchor:middle")
            lbox.set("filled", "f")
            lbox.set("stroked", "f")

            ltb = etree.SubElement(lbox, f"{{{ns_v}}}textbox")
            ltb.set("inset", "0,0,0,0")
            ltx = etree.SubElement(ltb, f"{{{ns_w}}}txbxContent")
            _add_uml_vml_para(ltx, txt, ns_w, align="center", fsize=6.8, bold=False, bottom_border=False)


def _populate_usecase_vml_group(group, diag, shape_seq, ns_w, ns_v):
    b = diag["boundary"]
    # 1. Editable System Boundary Box
    bound = etree.SubElement(group, f"{{{ns_v}}}roundrect")
    bound.set("id", f"_x0000_s{shape_seq}")
    shape_seq += 1
    bound.set("style", f"position:absolute;left:{b['x']};top:{b['y']};width:{b['w']};height:{b['h']};v-text-anchor:top")
    bound.set("arcsize", "1200f")
    bound.set("fillcolor", "white")
    bound.set("strokecolor", "black")
    bound.set("strokeweight", "0.95pt")

    btb = etree.SubElement(bound, f"{{{ns_v}}}textbox")
    btb.set("inset", "4pt,5pt,4pt,4pt")
    btx = etree.SubElement(btb, f"{{{ns_w}}}txbxContent")
    _add_uml_vml_para(btx, b["title"], ns_w, align="center", fsize=9.5, bold=True, bottom_border=False)

    uc_map = {u["id"]: u for u in diag["use_cases"]}
    actor_map = {a["id"]: a for a in diag["actors"]}

    # 2. Association lines (Actor <-> Use Case)
    for aid, uid in diag["assocs"]:
        a = actor_map[aid]
        u = uc_map[uid]
        is_left = a["cx"] < u["cx"]
        ax = int(round(a["cx"] + (14 if is_left else -14)))
        ay = int(round(a["cy"] - 2))
        ux = int(round(u["cx"] - u["w"] / 2.0 if is_left else u["cx"] + u["w"] / 2.0))
        uy = int(round(u["y"] + u["h"] / 2.0))

        ln = etree.SubElement(group, f"{{{ns_v}}}line")
        ln.set("id", f"_x0000_s{shape_seq}")
        shape_seq += 1
        ln.set("style", "position:absolute")
        ln.set("from", f"{ax},{ay}")
        ln.set("to", f"{ux},{uy}")
        ln.set("strokecolor", "black")
        ln.set("strokeweight", "0.85pt")

    # 3. Editable Use Case Ovals
    fsize = diag["font_size"]
    for u in diag["use_cases"]:
        left = int(round(u["cx"] - u["w"] / 2.0))
        top = int(round(u["y"]))
        ov = etree.SubElement(group, f"{{{ns_v}}}oval")
        ov.set("id", f"_x0000_s{shape_seq}")
        shape_seq += 1
        ov.set("style", f"position:absolute;left:{left};top:{top};width:{u['w']};height:{u['h']};v-text-anchor:middle")
        ov.set("fillcolor", "white")
        ov.set("strokecolor", "black")
        ov.set("strokeweight", "0.9pt")

        tb = etree.SubElement(ov, f"{{{ns_v}}}textbox")
        tb.set("inset", "6pt,3pt,6pt,3pt")
        tx = etree.SubElement(tb, f"{{{ns_w}}}txbxContent")
        _add_uml_vml_para(tx, u["text"], ns_w, align="center", fsize=fsize, bold=False, bottom_border=False)

    # 4. Editable Stick Figures & Labels
    for a in diag["actors"]:
        cx, cy = int(round(a["cx"])), int(round(a["cy"]))
        # Head oval
        hd = etree.SubElement(group, f"{{{ns_v}}}oval")
        hd.set("id", f"_x0000_s{shape_seq}")
        shape_seq += 1
        hd.set("style", f"position:absolute;left:{cx - 7};top:{cy - 23};width:14;height:14")
        hd.set("fillcolor", "white")
        hd.set("strokecolor", "black")
        hd.set("strokeweight", "0.9pt")

        # Limbs: torso, arms, left leg, right leg
        limb_segs = [
            (cx, cy - 9, cx, cy + 8),
            (cx - 10, cy - 2, cx + 10, cy - 2),
            (cx, cy + 8, cx - 8, cy + 21),
            (cx, cy + 8, cx + 8, cy + 21),
        ]
        for x1, y1, x2, y2 in limb_segs:
            ln = etree.SubElement(group, f"{{{ns_v}}}line")
            ln.set("id", f"_x0000_s{shape_seq}")
            shape_seq += 1
            ln.set("style", "position:absolute")
            ln.set("from", f"{x1},{y1}")
            ln.set("to", f"{x2},{y2}")
            ln.set("strokecolor", "black")
            ln.set("strokeweight", "0.9pt")

        # Actor title box
        lbox = etree.SubElement(group, f"{{{ns_v}}}rect")
        lbox.set("id", f"_x0000_s{shape_seq}")
        shape_seq += 1
        lbox.set("style", f"position:absolute;left:{cx - 38};top:{cy + 23};width:76;height:24;v-text-anchor:top")
        lbox.set("filled", "f")
        lbox.set("stroked", "f")
        ltb = etree.SubElement(lbox, f"{{{ns_v}}}textbox")
        ltb.set("inset", "0,0,0,0")
        ltx = etree.SubElement(ltb, f"{{{ns_w}}}txbxContent")
        for line in a["lines"]:
            _add_uml_vml_para(ltx, line, ns_w, align="center", fsize=8.0, bold=True, bottom_border=False)


def _populate_activity_vml_group(group, diag, shape_seq, ns_w, ns_v):
    for n in diag["nodes"]:
        k = n["kind"]
        if k == "start":
            r = n["r"]
            ov = etree.SubElement(group, f"{{{ns_v}}}oval")
            ov.set("id", f"_x0000_s{shape_seq}"); shape_seq += 1
            ov.set("style", f"position:absolute;left:{int(round(n['cx']-r))};top:{int(round(n['cy']-r))};width:{int(round(2*r))};height:{int(round(2*r))}")
            ov.set("fillcolor", "black"); ov.set("strokecolor", "black")
        elif k == "end":
            r = n["r"]
            ov = etree.SubElement(group, f"{{{ns_v}}}oval")
            ov.set("id", f"_x0000_s{shape_seq}"); shape_seq += 1
            ov.set("style", f"position:absolute;left:{int(round(n['cx']-r))};top:{int(round(n['cy']-r))};width:{int(round(2*r))};height:{int(round(2*r))}")
            ov.set("fillcolor", "white"); ov.set("strokecolor", "black"); ov.set("strokeweight", "1pt")
            ir = 4.5
            iov = etree.SubElement(group, f"{{{ns_v}}}oval")
            iov.set("id", f"_x0000_s{shape_seq}"); shape_seq += 1
            iov.set("style", f"position:absolute;left:{int(round(n['cx']-ir))};top:{int(round(n['cy']-ir))};width:{int(round(2*ir))};height:{int(round(2*ir))}")
            iov.set("fillcolor", "black"); iov.set("strokecolor", "black")
        elif k == "bar":
            rc = etree.SubElement(group, f"{{{ns_v}}}rect")
            rc.set("id", f"_x0000_s{shape_seq}"); shape_seq += 1
            rc.set("style", f"position:absolute;left:{int(round(n['cx']-n['w']/2.0))};top:{int(round(n['y']))};width:{int(round(n['w']))};height:{int(round(max(3, n['h'])))}")
            rc.set("fillcolor", "black"); rc.set("strokecolor", "black")
        elif k == "action":
            left = int(round(n["cx"] - n["w"] / 2.0))
            top = int(round(n["y"]))
            bw, bh = int(round(n["w"])), int(round(n["h"]))
            min_dim = max(1, min(bw, bh))
            arc_val = f"{int(round(min(0.25, 6.0 / min_dim) * 65536))}f"

            rr = etree.SubElement(group, f"{{{ns_v}}}roundrect")
            rr.set("id", f"_x0000_s{shape_seq}"); shape_seq += 1
            rr.set("style", f"position:absolute;left:{left};top:{top};width:{bw};height:{bh};v-text-anchor:middle")
            rr.set("arcsize", arc_val); rr.set("fillcolor", "white"); rr.set("strokecolor", "black"); rr.set("strokeweight", "0.9pt")

            fs = 8.0 if len(n["lines"]) > 1 or n["w"] < 150 else diag["font_size"]
            v_pad = max(1, int(round((bh - len(n["lines"]) * fs * 1.2) / 2.0 - 1)))
            tb = etree.SubElement(rr, f"{{{ns_v}}}textbox")
            tb.set("inset", f"3pt,{v_pad}pt,3pt,{v_pad}pt")
            tx = etree.SubElement(tb, f"{{{ns_w}}}txbxContent")
            for line in n["lines"]:
                _add_uml_vml_para(tx, line, ns_w, align="center", fsize=fs, bold=False, bottom_border=False)
        elif k == "decision":
            left = int(round(n["cx"] - n["hw"]))
            top = int(round(n["cy"] - n["hh"]))
            dw, dh = int(round(2 * n["hw"])), int(round(2 * n["hh"]))
            sh = etree.SubElement(group, f"{{{ns_v}}}shape")
            sh.set("id", f"_x0000_s{shape_seq}"); shape_seq += 1
            sh.set("style", f"position:absolute;left:{left};top:{top};width:{dw};height:{dh};v-text-anchor:middle")
            sh.set("coordsize", "1000,1000")
            sh.set("path", "m 500,0 l 1000,500 500,1000 0,500 x e")
            sh.set("fillcolor", "white"); sh.set("strokecolor", "black"); sh.set("strokeweight", "0.9pt")

            tb = etree.SubElement(sh, f"{{{ns_v}}}textbox")
            tb.set("inset", "2pt,2pt,2pt,2pt")
            tx = etree.SubElement(tb, f"{{{ns_w}}}txbxContent")
            _add_uml_vml_para(tx, n["lines"][0], ns_w, align="center", fsize=7.6, bold=False, bottom_border=False)

    for fl in diag["flows"]:
        pts = fl["pts"]
        pl = etree.SubElement(group, f"{{{ns_v}}}polyline")
        pl.set("id", f"_x0000_s{shape_seq}"); shape_seq += 1
        pl.set("style", "position:absolute")
        pl.set("points", " ".join(f"{int(round(x))},{int(round(y))}" for x, y in pts))
        pl.set("filled", "f"); pl.set("strokecolor", "black"); pl.set("strokeweight", "0.85pt")
        if not fl.get("no_arrow"):
            st = etree.SubElement(pl, f"{{{ns_v}}}stroke")
            st.set("endarrow", "classic"); st.set("endarrowwidth", "medium"); st.set("endarrowlength", "medium")

        for lx, ly, txt in fl["labels"]:
            lw, lh = max(24, len(txt) * 5 + 6), 12
            lbox = etree.SubElement(group, f"{{{ns_v}}}rect")
            lbox.set("id", f"_x0000_s{shape_seq}"); shape_seq += 1
            lbox.set("style", f"position:absolute;left:{int(round(lx - lw/2.0))};top:{int(round(ly - lh/2.0))};width:{lw};height:{lh};v-text-anchor:middle")
            lbox.set("filled", "f"); lbox.set("stroked", "f")
            ltb = etree.SubElement(lbox, f"{{{ns_v}}}textbox"); ltb.set("inset", "0,0,0,0")
            ltx = etree.SubElement(ltb, f"{{{ns_w}}}txbxContent")
            _add_uml_vml_para(ltx, txt, ns_w, align="center", fsize=7.5, bold=False, bottom_border=False)


def add_diagram_to_docx(doc, diag, group_id_base=1000):
    # Ensure VML namespaces exist on root document element for full compatibility
    root = doc.element
    for prefix, uri in [("v", "urn:schemas-microsoft-com:vml"), ("o", "urn:schemas-microsoft-com:office:office")]:
        if prefix not in root.nsmap:
            # python-docx document element already accepts VML inside w:pict,
            # and lxml serializes the namespace declarations on <w:p> automatically.
            pass

    diagram_p = build_vml_diagram_element(diag, group_id_base=group_id_base)
    doc._body._body.append(diagram_p)

    # Add centered Times New Roman Figure Caption right below the editable group
    cap_p = doc.add_paragraph()
    cap_p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    cap_p.paragraph_format.space_before = Pt(4)
    cap_p.paragraph_format.space_after = Pt(12)

    r1 = cap_p.add_run(diag["fig_num"] + " ")
    r1.bold = True
    r1.font.name = "Times New Roman"
    r1.font.size = Pt(10)

    r2 = cap_p.add_run(diag["caption"])
    r2.bold = False
    r2.font.name = "Times New Roman"
    r2.font.size = Pt(10)


def configure_doc_page(doc):
    for sec in doc.sections:
        sec.page_width = Inches(8.27)    # A4
        sec.page_height = Inches(11.69)
        sec.left_margin = Inches(0.8)
        sec.right_margin = Inches(0.8)
        sec.top_margin = Inches(0.7)
        sec.bottom_margin = Inches(0.7)


def generate_editable_docx(diag, group_id_base=1000):
    doc = Document()
    configure_doc_page(doc)
    add_diagram_to_docx(doc, diag, group_id_base=group_id_base)
    out_docx = os.path.join(OUT_DIR, f"{diag['key']}.docx")
    doc.save(out_docx)
    return out_docx


def generate_combined_docx(diags):
    doc = Document()
    configure_doc_page(doc)
    for idx, d in enumerate(diags):
        if idx > 0:
            doc.add_page_break()
        add_diagram_to_docx(doc, d, group_id_base=2000 + idx * 100)
    out_docx = os.path.join(OUT_DIR, "UniRetrieve_All_Diagrams_Editable.docx")
    doc.save(out_docx)
    return out_docx


def main():
    diags = [make_fig1(), make_fig2(), make_fig3(), make_fig4(), make_fig5_uml(), make_fig6_usecase(), make_fig7_activity()]
    print(f"Generating diagrams into: {OUT_DIR}")

    for idx, d in enumerate(diags):
        pdf_p, png_p = generate_pdf_and_png(d)
        docx_p = generate_editable_docx(d, group_id_base=1000 + idx * 100)
        print(f"  [OK] {d['key']}")
        print(f"       PNG : {os.path.basename(png_p)}")
        print(f"       PDF : {os.path.basename(pdf_p)}")
        print(f"       DOCX: {os.path.basename(docx_p)} (editable VML shapes)")

    comb_pdf = generate_combined_pdf(diags)
    comb_docx = generate_combined_docx(diags)
    print(f"  [OK] Combined PDF : {os.path.basename(comb_pdf)}")
    print(f"  [OK] Combined DOCX: {os.path.basename(comb_docx)} (editable VML shapes)")


if __name__ == "__main__":
    main()
