import os
import subprocess
import pymupdf

html_content = r"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>UniRetrieve - Comprehensive Project Documentation</title>
<style>
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap');

  @page {
    size: A4;
    margin: 12mm 13mm 12mm 13mm;
    @bottom-right {
      content: "Page " counter(page);
      font-size: 8pt;
      color: #64748b;
      font-family: 'Inter', sans-serif;
    }
  }

  * {
    box-sizing: border-box;
  }

  body {
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
    color: #1e293b;
    line-height: 1.42;
    font-size: 9pt;
    margin: 0;
    padding: 0;
    background-color: #ffffff;
  }

  /* Header banner */
  .cover-banner {
    border-bottom: 2.5px solid #059669;
    padding-bottom: 8px;
    margin-bottom: 16px;
  }
  .title-tag {
    display: inline-block;
    background-color: #ecfdf5;
    color: #059669;
    font-weight: 700;
    font-size: 7.5pt;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    padding: 2px 7px;
    border-radius: 4px;
    border: 1px solid #a7f3d0;
    margin-bottom: 4px;
  }
  h1.project-title {
    font-size: 20pt;
    font-weight: 800;
    color: #0f172a;
    margin: 0 0 2px 0;
    letter-spacing: -0.02em;
  }
  p.subtitle {
    font-size: 9.5pt;
    color: #475569;
    margin: 0 0 8px 0;
    font-weight: 500;
  }
  .metadata-bar {
    display: flex;
    justify-content: space-between;
    font-size: 8pt;
    color: #64748b;
    border-top: 1px dashed #cbd5e1;
    padding-top: 6px;
  }
  .metadata-bar strong {
    color: #334155;
  }

  /* Section Styling */
  h2.section-heading {
    font-size: 11.5pt;
    font-weight: 700;
    color: #0f172a;
    border-left: 3.5px solid #059669;
    padding-left: 8px;
    margin-top: 14px;
    margin-bottom: 6px;
    text-transform: uppercase;
    letter-spacing: 0.03em;
    break-after: avoid;
  }
  h3.sub-heading {
    font-size: 9.5pt;
    font-weight: 700;
    color: #1e293b;
    margin-top: 10px;
    margin-bottom: 4px;
    break-after: avoid;
  }

  p {
    margin: 0 0 6px 0;
    text-align: justify;
  }

  ul, ol {
    margin: 0 0 8px 0;
    padding-left: 18px;
  }
  li {
    margin-bottom: 3px;
  }

  /* Code & formulas */
  code {
    font-family: 'JetBrains Mono', Consolas, Monaco, monospace;
    font-size: 8pt;
    background-color: #f1f5f9;
    color: #0f766e;
    padding: 1px 4px;
    border-radius: 3px;
    border: 1px solid #e2e8f0;
  }
  pre {
    background-color: #0f172a;
    color: #f8fafc;
    padding: 8px 12px;
    border-radius: 5px;
    font-family: 'JetBrains Mono', Consolas, Monaco, monospace;
    font-size: 7.5pt;
    line-height: 1.4;
    overflow-x: auto;
    margin: 6px 0 8px 0;
    break-inside: avoid;
  }

  .formula-box {
    background-color: #f8fafc;
    border: 1px solid #e2e8f0;
    border-left: 3.5px solid #3b82f6;
    padding: 6px 10px;
    border-radius: 4px;
    margin: 6px 0 8px 0;
    font-family: 'JetBrains Mono', monospace;
    font-size: 8pt;
    color: #1e293b;
    break-inside: avoid;
  }

  /* Tables */
  table {
    width: 100%;
    border-collapse: collapse;
    margin: 8px 0 10px 0;
    font-size: 8pt;
    break-inside: avoid;
  }
  th {
    background-color: #0f172a;
    color: #ffffff;
    font-weight: 600;
    text-align: left;
    padding: 6px 8px;
    border: 1px solid #334155;
  }
  td {
    padding: 5px 8px;
    border: 1px solid #e2e8f0;
    vertical-align: top;
  }
  tr:nth-child(even) td {
    background-color: #f8fafc;
  }

  /* Cards / Callouts */
  .callout-card {
    background-color: #f0fdf4;
    border: 1px solid #bbf7d0;
    border-radius: 5px;
    padding: 8px 12px;
    margin: 8px 0;
    break-inside: avoid;
  }
  .callout-title {
    font-weight: 700;
    color: #166534;
    font-size: 8.5pt;
    margin-bottom: 3px;
  }

  .grid-2 {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 10px;
    margin: 8px 0;
    break-inside: avoid;
  }
  .box-card {
    border: 1px solid #e2e8f0;
    border-radius: 5px;
    padding: 8px 10px;
    background-color: #ffffff;
  }
  .box-card h4 {
    margin: 0 0 5px 0;
    font-size: 9pt;
  }

  .section-break {
    break-before: page;
  }
</style>
</head>
<body>

  <!-- COVER HEADER -->
  <div class="cover-banner">
    <div class="title-tag">System Specification & Final Architecture Report</div>
    <h1 class="project-title">UniRetrieve</h1>
    <p class="subtitle">AI-Powered Geospatial Platform for Secure University Campus Asset Recovery</p>
    <div class="metadata-bar">
      <span><strong>Domain:</strong> Computer Vision, Spatial GIS, Cryptography & Blockchain</span>
      <span><strong>Architecture:</strong> Polyglot 3-Tier Microservices</span>
      <span><strong>Repository:</strong> github.com/Purna010/UniRetrieve</span>
    </div>
  </div>

  <!-- 1. PROJECT INTRO -->
  <h2 class="section-heading">1. Project Intro</h2>
  <p>
    <strong>UniRetrieve</strong> is an enterprise-grade lost-and-found management and campus asset recovery system designed specifically for higher-education university campuses. Modern universities host tens of thousands of students, faculty, and administrative staff across multi-acre facilities consisting of academic blocks, lecture halls, research laboratories, libraries, auditoriums, cafeterias, and residential hostels.
  </p>
  <p>
    Within these dense and dynamic physical environments, hundreds of high-value items—such as student identity cards, laptops, smartphones, lab apparatus, vehicle keys, wallets, and backpacks—are misplaced or lost daily. Traditional campus recovery approaches rely on fragmented WhatsApp or Telegram groups, unstructured social media bulletins, or physical lost-and-found desks. These conventional methods suffer from high latency, lack of central coordination, zero automated matching intelligence, vulnerability to fraudulent claims, and violation of student privacy.
  </p>
  <p>
    UniRetrieve addresses these systemic challenges through an integrated, privacy-first technical platform that unifies:
  </p>
  <ul>
    <li><strong>Edge & Server Computer Vision:</strong> YOLOv5n CNN + OpenCV + Tesseract.js OCR for automated asset classification, dominant color profiling, and alphanumeric text extraction.</li>
    <li><strong>Geospatial Spatial Proximity Matching:</strong> MongoDB <code>2dsphere</code> indexing with spherical Haversine distance decay for pinpoint location correlation.</li>
    <li><strong>Automated PII & Face Redaction:</strong> Client HTML5 Canvas redaction combined with server-side Haar Cascade face blurring to safeguard student identities.</li>
    <li><strong>Cryptographic Ownership Proofs:</strong> Groth16 zk-SNARKs via SnarkJS and Circom circuits to eliminate fraudulent handovers without disclosing sensitive secrets.</li>
    <li><strong>Decentralized Auditability:</strong> Ethereum Sepolia smart contracts creating an immutable, non-repudiable audit ledger of resolved claims.</li>
  </ul>

  <!-- 2. OVERVIEW -->
  <h2 class="section-heading">2. Overview</h2>
  <p>
    UniRetrieve establishes an autonomous, closed-loop asset recovery pipeline connecting finders and owners across university campuses with minimal human friction.
  </p>

  <div class="callout-card">
    <div class="callout-title">Closed-Loop Recovery Architecture Workflow</div>
    <pre>
[ Lost / Found Report Submission ]
              │
              ▼
[ Automated Classification (YOLOv5n) & PII Face Redaction ]
              │
              ▼
[ Multi-Factor Geospatial & Semantic Matching Engine ]
              │
              ▼
[ Instant Notification & In-App Real-Time WebSocket Chat ]
              │
              ▼
[ Two-Phase Verification: Challenge Q&A / zk-SNARK / OCR ID ]
              │
              ▼
[ Finder Handover Approval & Ethereum Sepolia Audit Logging ]</pre>
  </div>

  <p><strong>Core Functional Pillars:</strong></p>
  <ul>
    <li><strong>Zero Manual Metadata Tagging:</strong> When a user uploads a photo of an item, an ONNX-optimized YOLOv5 nano convolutional neural network automatically classifies the object into standard campus taxonomies (e.g., <code>backpack</code>, <code>laptop</code>, <code>phone</code>, <code>book</code>, <code>bottle</code>) and extracts dominant RGB color metrics in under 150 milliseconds.</li>
    <li><strong>Automated Privacy Compliance:</strong> Sensitive attributes (such as student faces on ID cards, contact numbers, and institutional roll numbers) are automatically redacted before publication to protect student confidentiality.</li>
    <li><strong>Weighted Multi-Factor Scoring Engine:</strong> Computes match probabilities across 5 distinct dimensions: category equivalence, lexical semantic similarity, keyword overlap, geographic proximity (500m radius), and OCR serial matching.</li>
    <li><strong>Cryptographic Fraud Prevention:</strong> Replaces casual visual inspection with challenge-response security questions, client-side OCR ID validation, and zero-knowledge proofs.</li>
    <li><strong>Public Ledger Notarization:</strong> Every successful handover is notarized on the Ethereum Sepolia testnet, generating a permanent transaction hash that serves as an institutional certificate of transfer.</li>
  </ul>

  <!-- 3. TECH STACK -->
  <h2 class="section-heading">3. Tech Stack</h2>
  <p>UniRetrieve leverages an enterprise-grade polyglot technology stack spanning web, mobile, microservices, and decentralized networks:</p>

  <table>
    <thead>
      <tr>
        <th style="width: 20%;">Tier / Subsystem</th>
        <th style="width: 32%;">Technologies & Frameworks</th>
        <th style="width: 48%;">Purpose & Key Implementation Details</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>Frontend Web</strong></td>
        <td>React 18, Vite 6, Tailwind CSS 3.4, Lucide React, Framer Motion</td>
        <td>Modern Single-Page Application (SPA) with responsive design, dynamic dashboard, toast notifications, and dark-mode styling.</td>
      </tr>
      <tr>
        <td><strong>Mobile Application</strong></td>
        <td>React Native, Expo SDK 52, React Navigation</td>
        <td>Cross-platform native mobile app for Android/iOS featuring camera capture, geolocation picking, and live item feeds.</td>
      </tr>
      <tr>
        <td><strong>Interactive Mapping</strong></td>
        <td>Leaflet.js, React-Leaflet, OpenStreetMap CartoDB Tiles</td>
        <td>Interactive campus maps, interactive pin placement, and spatial density heatmaps of lost/found hotspots.</td>
      </tr>
      <tr>
        <td><strong>Computer Vision</strong></td>
        <td>Python 3.11, Flask, OpenCV (Headless), NumPy, YOLOv5n ONNX</td>
        <td>Autonomous image classification, dominant color extraction (K-Means), and Haar Cascade face blurring microservice.</td>
      </tr>
      <tr>
        <td><strong>Client-Side Vision</strong></td>
        <td>Tesseract.js v5, HTML5 Canvas API</td>
        <td>In-browser OCR for ID cards and textbooks; client-side interactive PII redaction and blur canvas.</td>
      </tr>
      <tr>
        <td><strong>Backend API Gateway</strong></td>
        <td>Node.js v20+, Express.js 5.x, Multer</td>
        <td>RESTful API routing, JWT authentication, role-based access control, file storage, and matching engine orchestration.</td>
      </tr>
      <tr>
        <td><strong>Real-Time Messaging</strong></td>
        <td>Socket.io v4 (WebSockets)</td>
        <td>Bidirectional event transport for peer-to-peer claimant chat and real-time match notification delivery.</td>
      </tr>
      <tr>
        <td><strong>Database & GIS</strong></td>
        <td>MongoDB Community 7.0/8.x, Mongoose ORM</td>
        <td>Document database utilizing <code>2dsphere</code> spatial indexing for fast geo-radius ($near) queries.</td>
      </tr>
      <tr>
        <td><strong>Zero-Knowledge Cryptography</strong></td>
        <td>Circom 2.1, SnarkJS (Groth16 Protocol)</td>
        <td>Zero-knowledge proofs of ownership; pre-image verification of secrets without revealing plaintext data.</td>
      </tr>
      <tr>
        <td><strong>Blockchain Smart Contracts</strong></td>
        <td>Solidity ^0.8.20, Ethers.js v6, Hardhat, Sepolia Testnet</td>
        <td>Immutable claim notarization contract (<code>ClaimsLedger.sol</code>) deployed at <code>0x99e7624603eE635e8c624663791f21416bA82B3A</code>.</td>
      </tr>
      <tr>
        <td><strong>Institutional Auth</strong></td>
        <td>University ERP SSO Adapter (OAuth 2.0 / SAML simulation)</td>
        <td>Direct student verification against registrar databases with institutional domain validation.</td>
      </tr>
    </tbody>
  </table>

  <!-- 4. COMPLETE DESCRIPTION OF PROJECT -->
  <h2 class="section-heading">4. Complete Description of Project</h2>
  <p>
    UniRetrieve bridges the gap between hardware, cloud software, machine learning, and cryptography to deliver a dependable asset recovery environment.
  </p>

  <h3 class="sub-heading">A. Computer Vision & Automated Classification Pipeline</h3>
  <p>
    Manual categorization in legacy systems causes severe data inconsistencies. UniRetrieve eliminates this problem by feeding uploaded images to a dedicated Python Flask microservice (<code>cv_service/app.py</code>) running on port 5001.
  </p>
  <ul>
    <li><strong>YOLOv5n ONNX Inference:</strong> Uses an ONNX Runtime session to execute a nano-architecture convolutional neural network. The model predicts bounding boxes, confidence scores, and COCO taxonomy classes, automatically mapping detections to campus-relevant categories (<code>Electronics</code>, <code>Bags</code>, <code>Books</code>, <code>Bottles</code>, <code>Keys</code>, etc.).</li>
    <li><strong>Dominant Color Profiling:</strong> Pixels within the detected bounding box are clustered using OpenCV K-Means to identify the primary visual color (e.g., <code>black</code>, <code>blue</code>, <code>silver</code>, <code>red</code>), enriching metadata without user intervention.</li>
    <li><strong>Client-Side OCR Parsing:</strong> If the uploaded object contains text (e.g., university ID cards or marked textbooks), client-side <code>Tesseract.js</code> extracts registration numbers and names directly in the browser, indexing them as searchable tokens.</li>
  </ul>

  <h3 class="sub-heading">B. Privacy-Preserving PII & Face Redaction</h3>
  <p>
    Publishing unredacted photos of lost student ID cards or personal items breaches student privacy. UniRetrieve implements a two-tier redaction protocol:
  </p>
  <ul>
    <li><strong>Client-Side Canvas Redaction:</strong> Users can manually scrub names, phone numbers, or photos with a brush tool before the image is transmitted to the server.</li>
    <li><strong>Server-Side Automated Face Redaction:</strong> The Python CV service executes an automated Haar Cascade classifier (<code>haarcascade_frontalface_default.xml</code>). Detected facial regions are obscured using an aggressive Gaussian blur, ensuring student portraits are never publicly exposed.</li>
  </ul>

  <h3 class="sub-heading">C. Multi-Factor Geospatial & Semantic Matching Algorithm</h3>
  <p>
    Every newly reported item triggers the real-time scoring engine. The overall match probability between a <code>LOST</code> item and a candidate <code>FOUND</code> item is computed using the following mathematical formulation:
  </p>

  <div class="formula-box">
    <strong>Match Score Equation:</strong><br>
    Score = S_base + S_category + S_tags + S_geo + S_ocr<br><br>
    Where:<br>
    • S_base     = 0.40  (Base threshold)<br>
    • S_category = 0.20  (If categories match exactly)<br>
    • S_tags     = 0.30 × (|Tags_lost ∩ Tags_found| / max(1, |Tags_lost|))<br>
    • S_geo      = 0.15 × max(0, 1 - (d_haversine / 500m))<br>
    • S_ocr      = 0.25  (If alphanumeric serial/ID tokens match)
  </div>

  <p>
    If the computed composite score exceeds <strong>0.65 (65%)</strong>, the platform automatically links the two items in MongoDB (<code>models/Match.js</code>) and notifies both users via WebSockets and email.
  </p>

  <h3 class="sub-heading">D. Zero-Knowledge Proof (zk-SNARK) Verification</h3>
  <p>
    For high-value items where owners possess unique credentials (such as serial numbers or cryptographic passphrases), UniRetrieve integrates Circom arithmetic circuits and SnarkJS:
  </p>
  <ul>
    <li>The owner computes a commitment: <code>Commitment = Poseidon(Secret, Salt)</code>.</li>
    <li>When claiming the item, the claimant generates a Groth16 zero-knowledge proof (&pi; = (A, B, C)) on their local device.</li>
    <li>The verifier validates that the claimant knows the pre-image without revealing the secret itself, providing mathematical certainty without exposing private keys.</li>
  </ul>

  <h3 class="sub-heading">E. Ethereum Sepolia Smart Contract Audit Ledger</h3>
  <p>
    Upon successful verification and physical handover approval, the transaction is permanently recorded on the Ethereum Sepolia network via <code>contracts/ClaimsLedger.sol</code>. Each transaction stores the item ID, finder address, claimant hash, and block timestamp, providing an indelible audit trail that eliminates administrative disputes.
  </p>

  <!-- 5. ARCHITECTURE -->
  <h2 class="section-heading">5. Architecture</h2>
  <p>
    UniRetrieve employs a decoupled microservices architecture designed to maintain high responsiveness and system modularity:
  </p>

  <div class="callout-card">
    <div class="callout-title">System Architecture Diagram</div>
    <pre>
┌─────────────────────────────────────────────────────────────────────────────┐
│                              PRESENTATION TIER                              │
│   React 18 SPA (Vite 6, Tailwind CSS)    │   React Native (Expo SDK 52)     │
│   • Leaflet Interactive Campus Maps      │   • Camera & Geolocation APIs    │
│   • Client Tesseract.js OCR Engine       │   • Push Notification Receivers  │
│   • HTML5 Canvas Redaction Module        │   • Real-Time Messaging Client   │
└──────────────────────────────────────┬──────────────────────────────────────┘
                                       │ HTTPS REST & WSS (Socket.io)
┌──────────────────────────────────────▼──────────────────────────────────────┐
│                             API GATEWAY TIER                                │
│                     Node.js v20+ / Express 5 API Gateway                    │
│   • JWT Auth & Institutional ERP SSO      • Item & Claim Lifecycle Services │
│   • Multi-Factor Scoring Engine           • Multer Storage & SHA-256 Hasher │
│   • Bidirectional WebSocket Dispatcher    • Ethers.js Web3 Bridge           │
└──────────┬───────────────────────────┬───────────────────────────┬──────────┘
           │ HTTP (Port 5001)          │ Native Connection         │ JSON-RPC
┌──────────▼──────────┐     ┌──────────▼──────────┐     ┌──────────▼──────────┐
│  AI VISION SERVICE  │     │   DATABASE CLUSTER  │     │  BLOCKCHAIN LAYER   │
│ Python 3.11 / Flask │     │ MongoDB Community   │     │  Ethereum Sepolia   │
│ • YOLOv5n ONNX CNN  │     │ • 2dsphere GeoIndex │     │ • ClaimsLedger.sol  │
│ • K-Means Colors    │     │ • Item / User / Msg │     │ • zk-SNARK Verifier │
│ • Haar Face Blurring│     │ • Match Collections │     │ • Ethers Provider   │
└─────────────────────┘     └─────────────────────┘     └─────────────────────┘</pre>
  </div>

  <p><strong>Microservice Interaction Flow:</strong></p>
  <ol>
    <li><strong>Client to API Gateway:</strong> Clients transmit requests using authenticated JWT headers over HTTPS and establish long-lived WebSocket connections via Socket.io.</li>
    <li><strong>API Gateway to AI Vision Engine:</strong> Image payloads are forwarded over a private local network link (port 5001) to the Python service, keeping heavy neural net memory footprints isolated from the Node event loop.</li>
    <li><strong>Spatial Queries:</strong> The Gateway queries MongoDB using <code>$near</code> geospatial operators against the <code>2dsphere</code> index on <code>location.coordinates</code>, returning candidates within 500 meters in under 5 milliseconds.</li>
    <li><strong>Web3 Settlement:</strong> Upon claim approval, an asynchronous worker signs and broadcasts transactions to the Sepolia testnet via an Alchemy or Infura RPC endpoint.</li>
  </ol>

  <!-- 6. PROJECT WORKING AND FLOW -->
  <h2 class="section-heading">6. Project Working and Flow</h2>
  <p>
    The operational lifecycle of an asset within UniRetrieve follows an 8-stage sequence:
  </p>

  <table>
    <thead>
      <tr>
        <th style="width: 12%;">Stage</th>
        <th style="width: 25%;">Action</th>
        <th style="width: 63%;">Technical Mechanism & System State</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>Stage 1</strong></td>
        <td>Discovery & Reporting</td>
        <td>A student finds an item (e.g., keys near the Library) and clicks "Report Found". They take a photo and select their location on the Leaflet campus map.</td>
      </tr>
      <tr>
        <td><strong>Stage 2</strong></td>
        <td>AI Classification</td>
        <td>The image is processed by YOLOv5n. The system infers category: <code>Keys</code>, dominant color: <code>Silver/Black</code>, and populates recommended search tags.</td>
      </tr>
      <tr>
        <td><strong>Stage 3</strong></td>
        <td>PII & Face Redaction</td>
        <td>If a human face or sensitive ID is detected, Haar Cascade blurring obscures the image. The user reviews and submits the clean record to MongoDB.</td>
      </tr>
      <tr>
        <td><strong>Stage 4</strong></td>
        <td>Automated Matching</td>
        <td>The matching algorithm compares the item against all unresolved <code>LOST</code> items within a 500m radius. A match score of 88% is computed.</td>
      </tr>
      <tr>
        <td><strong>Stage 5</strong></td>
        <td>Live Notifications</td>
        <td>Socket.io emits a <code>match:created</code> event. Both users receive instantaneous push alerts and dashboard match cards.</td>
      </tr>
      <tr>
        <td><strong>Stage 6</strong></td>
        <td>Peer-to-Peer Chat</td>
        <td>The claimant initiates an in-app chat thread to arrange a handover, keeping personal phone numbers and emails private.</td>
      </tr>
      <tr>
        <td><strong>Stage 7</strong></td>
        <td>Verification</td>
        <td>The claimant answers a challenge question (e.g., "What mascot is on the keychain?") or submits an OCR ID / zk-SNARK proof.</td>
      </tr>
      <tr>
        <td><strong>Stage 8</strong></td>
        <td>Handover & Notarization</td>
        <td>The finder approves the handover. The status updates to <code>RESOLVED</code>, and the resolution is recorded to the Ethereum Sepolia contract.</td>
      </tr>
    </tbody>
  </table>

  <!-- 7. ADVANTAGES AND DISADVANTAGES -->
  <h2 class="section-heading">7. Advantages and Disadvantages</h2>

  <div class="grid-2">
    <div class="box-card" style="border-top: 3px solid #10b981;">
      <h4 style="color: #047857;">Advantages</h4>
      <ul>
        <li><strong>Rapid Recovery Velocity:</strong> Automated YOLOv5 classification and spatial matching reduce recovery time from days to minutes.</li>
        <li><strong>Privacy by Design:</strong> Automated face blurring and client Canvas scrubbing prevent student data exposure on public portals.</li>
        <li><strong>Fraud Mitigation:</strong> zk-SNARKs and challenge-response protocols prevent unauthorized individuals from claiming valuable items.</li>
        <li><strong>Tamper-Proof Ledger:</strong> Ethereum Sepolia notarization prevents internal record tampering and dispute repudiation.</li>
        <li><strong>Cross-Platform Accessibility:</strong> Accessible via responsive web SPA (React 18) and native mobile apps (React Native Expo).</li>
        <li><strong>Zero Proprietary Cloud Lock-In:</strong> Fully open-source foundation (MongoDB Community, ONNX Runtime, Leaflet OSM).</li>
      </ul>
    </div>

    <div class="box-card" style="border-top: 3px solid #ef4444;">
      <h4 style="color: #b91c1c;">Disadvantages</h4>
      <ul>
        <li><strong>Blockchain Finality Latency:</strong> Ethereum Sepolia transactions take 12–15 seconds to achieve block confirmation.</li>
        <li><strong>Initial Client Asset Overhead:</strong> Downloading Tesseract.js WASM binaries adds ~2–4 MB during initial offline model load.</li>
        <li><strong>Vision Sensitivity to Lighting:</strong> Severe glare, low lighting, or occluded items can lower YOLOv5 classification confidence.</li>
        <li><strong>Indoor GPS Signal Attenuation:</strong> Concrete multi-story buildings can degrade GPS precision, requiring manual map-pin adjustments.</li>
      </ul>
    </div>
  </div>

  <!-- 8. FUTURE IMPLEMENTATIONS -->
  <h2 class="section-heading">8. Future Implementations</h2>
  <p>
    UniRetrieve is designed with an extensible architecture to support future campus smart infrastructure integrations:
  </p>

  <ol>
    <li>
      <strong>IoT Autonomous Smart Lockers:</strong>
      Deploy physical campus drop-off lockers powered by Raspberry Pi or ESP32 microcontrollers with solenoid locks. Finders can deposit found items into a secure compartment 24/7. Upon claim validation, the legitimate owner receives a dynamic one-time cryptographic QR code or OTP to unlock the compartment without requiring face-to-face meetings.
    </li>
    <li>
      <strong>CCTV Stream Edge Ingestion:</strong>
      Connect authorized university security cameras (RTSP feeds) to edge-based YOLOv8/YOLOv10 inference pipelines. When an item remains stationary on a library desk or cafeteria bench for over 15 minutes without an owner nearby, the system can autonomously register an unclaimed asset event with an accurate timestamp and camera coordinate.
    </li>
    <li>
      <strong>Layer-2 Rollups & ERC-4337 Account Abstraction:</strong>
      Migrate claim notarization from Ethereum L1/Sepolia to Layer-2 rollups (Arbitrum One, Optimism, or Polygon) using ERC-4337 paymasters. This enables zero-gas transactions for students while delivering sub-second transaction finality.
    </li>
    <li>
      <strong>Multi-Modal Vector Embeddings (CLIP / Qdrant):</strong>
      Integrate OpenAI CLIP vision-language models and vector databases (such as Qdrant or Milvus) to support cross-modal natural language search queries (e.g., <em>"matte black stainless steel thermos with university soccer sticker"</em>) matching against image embeddings directly.
    </li>
    <li>
      <strong>Enterprise Institutional SSO (SAML 2.0 / Shibboleth):</strong>
      Upgrade the university ERP adapter into a production SAML 2.0 / Shibboleth identity provider integration, allowing seamless single sign-on across federated national university systems.
    </li>
  </ol>

  <!-- FOOTER -->
  <div style="margin-top: 20px; border-top: 1px solid #e2e8f0; padding-top: 8px; display: flex; justify-content: space-between; font-size: 8pt; color: #94a3b8;">
    <span>UniRetrieve Academic Project Specification</span>
    <span>Generated: 2026</span>
    <span>Confidential & Proprietary</span>
  </div>

</body>
</html>
"""

html_path = r"e:\UniRetrieve\UniRetrieve_Project_Documentation.html"
pdf_path = r"e:\UniRetrieve\UniRetrieve_Project_Documentation.pdf"

# Save HTML
with open(html_path, "w", encoding="utf-8") as f:
    f.write(html_content)
print(f"HTML saved to: {html_path}")

browser_paths = [
    r"C:\Program Files\Google\Chrome\Application\chrome.exe",
    r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
    r"C:\Program Files\Microsoft\Edge\Application\msedge.exe"
]

browser_exe = next((p for p in browser_paths if os.path.exists(p)), None)
if not browser_exe:
    raise RuntimeError("No browser executable found.")

cmd = [
    browser_exe,
    "--headless",
    "--disable-gpu",
    "--no-pdf-header-footer",
    f"--print-to-pdf={pdf_path}",
    html_path
]

res = subprocess.run(cmd, capture_output=True, text=True)
if os.path.exists(pdf_path):
    doc = pymupdf.open(pdf_path)
    print(f"SUCCESS: PDF regenerated at {pdf_path}")
    print(f"Total Pages: {len(doc)}")
    print(f"File Size: {os.path.getsize(pdf_path) / 1024:.2f} KB")
