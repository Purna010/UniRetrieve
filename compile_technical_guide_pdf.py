import os
import pymupdf

html_content = r"""
<style>
  body {
    font-family: sans-serif;
    color: #1e293b;
    line-height: 1.42;
    font-size: 8.5pt;
  }

  .cover-banner {
    border-bottom: 2.5px solid #059669;
    padding-bottom: 6px;
    margin-bottom: 12px;
  }
  .title-tag {
    color: #059669;
    font-weight: bold;
    font-size: 7.5pt;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    margin-bottom: 3px;
  }
  h1 {
    font-size: 17pt;
    font-weight: 800;
    color: #0f172a;
    margin: 0 0 3px 0;
  }
  .subtitle {
    font-size: 9pt;
    color: #475569;
    margin: 0 0 6px 0;
  }
  .metadata-bar {
    font-size: 7.5pt;
    color: #64748b;
    border-top: 1px dashed #cbd5e1;
    padding-top: 4px;
    margin-bottom: 10px;
  }

  h2 {
    font-size: 10.5pt;
    font-weight: 700;
    color: #0f172a;
    border-left: 3.5px solid #059669;
    padding-left: 6px;
    margin-top: 12px;
    margin-bottom: 4px;
    text-transform: uppercase;
  }

  h3 {
    font-size: 9pt;
    font-weight: 700;
    color: #0f766e;
    margin-top: 8px;
    margin-bottom: 3px;
  }

  p {
    margin: 0 0 5px 0;
  }

  ul, ol {
    margin: 0 0 6px 0;
    padding-left: 16px;
  }
  li {
    margin-bottom: 2px;
  }

  code {
    font-family: monospace;
    font-size: 7.5pt;
    background-color: #f1f5f9;
    color: #0f766e;
    padding: 1px 3px;
    border-radius: 2px;
  }

  pre {
    background-color: #0f172a;
    color: #f8fafc;
    padding: 6px 9px;
    border-radius: 4px;
    font-family: monospace;
    font-size: 7pt;
    line-height: 1.3;
    margin: 4px 0 6px 0;
  }

  .formula-box {
    background-color: #f8fafc;
    border-left: 3.5px solid #3b82f6;
    border-top: 1px solid #e2e8f0;
    border-right: 1px solid #e2e8f0;
    border-bottom: 1px solid #e2e8f0;
    padding: 5px 8px;
    border-radius: 3px;
    margin: 5px 0 6px 0;
    font-family: monospace;
    font-size: 7.5pt;
    color: #1e293b;
  }

  table {
    width: 100%;
    border-collapse: collapse;
    margin: 6px 0 8px 0;
    font-size: 7.5pt;
  }
  th {
    background-color: #0f172a;
    color: #ffffff;
    font-weight: 600;
    text-align: left;
    padding: 4px 6px;
    border: 1px solid #334155;
  }
  td {
    padding: 4px 6px;
    border: 1px solid #cbd5e1;
    vertical-align: top;
  }

  .callout-card {
    background-color: #f0fdf4;
    border: 1px solid #bbf7d0;
    border-radius: 4px;
    padding: 5px 8px;
    margin: 5px 0;
  }
  .callout-title {
    font-weight: bold;
    color: #166534;
    font-size: 8pt;
    margin-bottom: 2px;
  }
</style>

<div class="cover-banner">
  <div class="title-tag">System Deep-Dive & Engineering Specification</div>
  <h1>UniRetrieve: Technical Architecture & Working Guide</h1>
  <div class="subtitle">Detailed Component Working, Algorithmic Formulations, Input-Output Flows & Subsystem Implementations</div>
  <div class="metadata-bar">
    <strong>Core Engines:</strong> AI Computer Vision, Spatial GIS, zk-SNARKs, Blockchain, WebSockets, Express Gateway | <strong>Repository:</strong> github.com/Purna010/UniRetrieve
  </div>
</div>

<h2>1. AI Computer Vision & Machine Learning Pipeline</h2>
<p>The Computer Vision microservice runs as an autonomous Python 3.11 Flask service (<code>cv_service/app.py</code>) on port 5001. It handles automatic image classification, dominant color extraction, and privacy-preserving face blurring.</p>

<div class="callout-card">
  <div class="callout-title">Computer Vision Ingestion & Inference Architecture</div>
<pre>
[ Raw Image Upload ] --&gt; [ OpenCV Decodes to BGR Tensor ]
                                    |
            +-----------------------+-----------------------+
            |                                               |
[ YOLOv5n ONNX Neural Network ]                 [ K-Means Dominant Color Extractor ]
  - Resize to 640x640                             - Downsample to 10x10 thumbnail
  - Forward pass via OpenCV DNN                   - Average RGB Vector calculation
  - NMS Bounding Box Suppression                  - Euclidean distance to 10 reference centroids
            |                                               |
[ Class: "laptop", Confidence: 0.94 ]           [ Dominant Color: "Silver" ]
            |                                               |
            +-----------------------+-----------------------+
                                    |
       [ Auto-Populated Metadata: "Silver Laptop", Campus Tags: ["electronics", "laptop"] ]
</pre>
</div>

<h3>1.1 Object Classification (YOLOv5n via OpenCV DNN)</h3>
<ul>
  <li><strong>What is used:</strong> An ONNX-exported <strong>YOLOv5 nano (<code>yolov5n.onnx</code>)</strong> deep convolutional neural network executing via the <strong>OpenCV DNN engine</strong> (<code>cv2.dnn.readNetFromONNX</code>).</li>
  <li><strong>Input:</strong> Multipart image file (JPEG, PNG, WebP) posted to <code>POST /classify</code>.</li>
  <li><strong>Step-by-Step Mechanism:</strong>
    <ol>
      <li><strong>Tensor Preprocessing:</strong> The image is converted into an input tensor blob using <code>cv2.dnn.blobFromImage(image, 1/255.0, (640, 640), swapRB=True)</code>. Pixels are normalized to [0, 1], resized to 640x640, and BGR channels are converted to RGB.</li>
      <li><strong>Forward Inference:</strong> The blob passes through the neural network (<code>net.forward()</code>), returning a 3D tensor of prediction vectors. Each row contains 85 values: [x, y, w, h, object_confidence, c1, c2, ... c80] corresponding to COCO dataset classes.</li>
      <li><strong>Candidate Filtering:</strong> Predictions with confidence score &lt; 0.25 are discarded. The final score is score = confidence * c_class.</li>
      <li><strong>Non-Maximum Suppression (NMS):</strong> Redundant overlapping bounding boxes are eliminated using <code>cv2.dnn.NMSBoxes(boxes, confidences, 0.3, 0.45)</code> with an IoU threshold of 0.45.</li>
      <li><strong>Campus Taxonomy Mapping:</strong> Detected COCO labels (e.g., cell phone, laptop, backpack) are mapped to university categories (e.g., Electronics, Bags &amp; Luggage) via <code>COCO_MAP</code>.</li>
    </ol>
  </li>
  <li><strong>Output:</strong> Structured JSON response containing <code>category</code>, <code>title</code>, <code>tags</code>, and floating-point <code>confidence</code>.</li>
</ul>

<h3>1.2 Dominant Color Extraction</h3>
<ul>
  <li><strong>What is used:</strong> Statistical RGB color-space quantization with NumPy and OpenCV.</li>
  <li><strong>Input:</strong> Decoded BGR image matrix.</li>
  <li><strong>Mechanism:</strong> The image is downsampled to a 10x10 thumbnail (100 pixels) to eliminate high-frequency noise. The mean RGB values are computed: R_mean, G_mean, B_mean. The vector is compared against 10 calibrated reference palettes using Euclidean distance:
  <code>d = sqrt((R - R_ref)^2 + (G - G_ref)^2 + (B - B_ref)^2)</code>. The palette with minimal distance is assigned (e.g., "Navy", "Silver", "Black").</li>
  <li><strong>Output:</strong> A color string concatenated into the item title (e.g., "Silver Laptop").</li>
</ul>

<h3>1.3 PII &amp; Face Redaction (Data Privacy Compliance)</h3>
<ul>
  <li><strong>What is used:</strong> OpenCV Haar Cascade Frontal Face Classifier (<code>haarcascade_frontalface_default.xml</code>) and client-side HTML5 Canvas API (<code>src/utils/privacyRedactor.js</code>).</li>
  <li><strong>Input:</strong> Uploaded photo of a lost student ID card, library badge, or wallet.</li>
  <li><strong>Mechanism:</strong> The microservice converts the image to grayscale and applies multi-scale feature detection: <code>face_cascade.detectMultiScale(gray, 1.1, 5, minSize=(30, 30))</code>. For each detected face bounding box (x, y, w, h), the sub-region is extracted and an aggressive Gaussian blur is applied: <code>cv2.GaussianBlur(ROI, (51, 51), 30)</code>. The blurred region is re-composited into the final image, ensuring student portraits are never publicly exposed.</li>
  <li><strong>Output:</strong> Privacy-compliant image with student faces and sensitive personal attributes obscured.</li>
</ul>

<h3>1.4 Client-Side OCR Keyword Extraction (Tesseract.js)</h3>
<ul>
  <li><strong>What is used:</strong> <strong>Tesseract.js v5</strong> WebAssembly (WASM) optical character recognition worker running client-side.</li>
  <li><strong>Input:</strong> Client-selected image containing textual labels, college ID numbers, or textbook titles.</li>
  <li><strong>Mechanism:</strong> The image is loaded into an off-screen HTML5 Canvas. A Tesseract WASM worker processes pixels using LSTM neural networks (<code>eng.traineddata</code>). Regular expressions extract university roll numbers (<code>/STU\d{4,8}/i</code>) and alphanumeric tokens (&gt;= 3 characters), storing them in the <code>ocrKeywords</code> array.</li>
  <li><strong>Output:</strong> Array of alphanumeric search tokens indexed for candidate matching.</li>
</ul>

<h2>2. Multi-Factor Matching Engine</h2>
<p>When an item is registered, the matching engine in <code>server.js</code> queries candidate items of the opposite status within a 500-meter radius and evaluates them across 5 dimensions.</p>

<div class="formula-box">
  <strong>Matching Equation Formulation:</strong><br>
  Score = S_base + S_category + S_title + S_tags + S_geo + S_ocr<br><br>
  - S_base     = 40% (Proximity baseline)<br>
  - S_category = 20% (If Category_new == Category_candidate)<br>
  - S_title    = min(30%, Matches_word * 15%) [Words &gt; 2 chars]<br>
  - S_tags     = min(20%, |Tags_new &amp; Tags_candidate| * 10%)<br>
  - S_geo      = Proximity decay based on spherical Haversine distance:<br>
                 d &lt; 50m: +15%  |  d &lt; 200m: +10%  |  d &lt; 500m: +5%<br>
  - S_ocr      = min(25%, Hits_ocr * 12%)<br>
  - FinalScore = min(99%, Score)  --&gt;  Threshold: Score &gt;= 60% triggers Match Record
</div>

<p><strong>Match Lifecycle:</strong> If FinalScore &gt;= 60%, a <code>Match</code> document is created in MongoDB with <code>status: 'pending_claim'</code>. Socket.io delivers a <code>match:created</code> event to both users, and Brevo SMTP sends an automated email with claim links.</p>

<h2>3. Map &amp; Geospatial Location Pipeline</h2>

<h3>3.1 Interactive Map Pinning &amp; Reverse Geocoding</h3>
<ul>
  <li><strong>What is used:</strong> <strong>Leaflet.js</strong>, <strong>React-Leaflet</strong>, <strong>OpenStreetMap CartoDB Tiles</strong>, and <strong>Nominatim API</strong> (<code>LocationPicker.jsx</code>).</li>
  <li><strong>Input:</strong> User click on the campus map canvas.</li>
  <li><strong>Mechanism:</strong> Leaflet translates canvas pixel (x, y) into WGS84 coordinates (lat, lng). A custom SVG pin with amber drop shadow is placed. An asynchronous call is made to Nominatim: <code>https://nominatim.openstreetmap.org/reverse?format=json&amp;lat={lat}&amp;lon={lng}&amp;zoom=18</code>. The returned address string is parsed into a campus label (e.g., "Main Library, 2nd Floor").</li>
  <li><strong>Output:</strong> <code>{ lat: 28.6139, lng: 77.2090, label: "Main Library, 2nd Floor" }</code>.</li>
</ul>

<h3>3.2 Geospatial Indexing &amp; Haversine Distance in Database</h3>
<ul>
  <li><strong>What is used:</strong> MongoDB <code>2dsphere</code> index on GeoJSON Point geometries (<code>models/Item.js</code>).</li>
  <li><strong>Storage Model:</strong> <code>location: { type: 'Point', coordinates: [lng, lat], label: '...' }</code>.</li>
  <li><strong>Query Filtering:</strong> The engine executes a <code>$near</code> spherical query with a 500-meter cap:
<pre>
const candidates = await Item.find({
  type: oppositeType,
  status: { $ne: 'claimed' },
  location: {
    $near: {
      $geometry: { type: 'Point', coordinates: newItem.location.coordinates },
      $maxDistance: 500
    }
  }
});
</pre>
  </li>
  <li><strong>Haversine Spherical Formulation:</strong> Geodesic distance d is calculated across spherical coordinates:
  <code>a = sin^2(dlat/2) + cos(lat1)*cos(lat2)*sin^2(dlon/2)</code><br>
  <code>c = 2 * atan2(sqrt(a), sqrt(1-a)), d = R * c (where R = 6371 km)</code>
  </li>
</ul>

<h3>3.3 Hotspot Density Heatmap</h3>
<p>Aggregates reports into campus zones (<code>HeatmapWidget.jsx</code>). Renders circle markers with radius proportional to loss density (r = count * 5m) and colors based on severity: <strong>Pink</strong> (count &gt; 30), <strong>Amber</strong> (count &gt; 20), and <strong>Cyan</strong> (count &lt;= 20).</p>

<h2>4. Blockchain &amp; Web3 Cryptographic Security</h2>

<div class="callout-card">
  <div class="callout-title">Two-Layer Cryptographic Trust Architecture</div>
<pre>
+------------------------------------------------------------------------+
|                   LAYER 1: ZERO-KNOWLEDGE PROOF (zk-SNARK)             |
|                                                                        |
|   Owner Secret (S) + Salt (r) --&gt; Poseidon Hash --&gt; Commitment (C)     |
|   Claimant generates Groth16 Proof (pi = [A, B, C]) via SnarkJS        |
|   Verifier validates proof mathematically WITHOUT learning S or r!     |
+-----------------------------------+------------------------------------+
                                    | Proof Validated
                                    v
+------------------------------------------------------------------------+
|               LAYER 2: ON-CHAIN NOTARIZATION (ETHEREUM SEPOLIA)        |
|                                                                        |
|   Node.js Ethers.js Bridge --&gt; ClaimsLedger.sol Smart Contract         |
|   Function: recordClaim(itemId, finderAddr, claimantHash)              |
|   Contract deployed at: 0x99e7624603eE635e8c624663791f21416bA82B3A     |
|   Emits: ClaimLogged Event --&gt; Permanent Tx Hash Logged to Audit Trail |
+------------------------------------------------------------------------+
</pre>
</div>

<h3>4.1 On-Chain Claim Ledger (`ClaimsLedger.sol`)</h3>
<ul>
  <li><strong>What is used:</strong> Solidity <code>^0.8.20</code> smart contract deployed on the <strong>Ethereum Sepolia Testnet</strong> (<code>0x99e7624603eE635e8c624663791f21416bA82B3A</code>) connected via Ethers.js v6.</li>
  <li><strong>Mechanism:</strong> When a handover is approved, the backend signs and broadcasts a transaction invoking <code>recordClaim(itemId, claimant, claimHash)</code>. An immutable <code>ClaimRecord</code> struct is stored on-chain, and event <code>ClaimLogged</code> is emitted with a block timestamp.</li>
  <li><strong>Output:</strong> Permanent Ethereum transaction hash (e.g., <code>0x3f4a...c91b</code>) providing an immutable certificate of transfer.</li>
</ul>

<h3>4.2 Zero-Knowledge Proof Ownership Verification (zk-SNARKs)</h3>
<ul>
  <li><strong>What is used:</strong> <strong>Circom 2.1</strong>, <strong>SnarkJS</strong>, and the <strong>Groth16 Zero-Knowledge Protocol</strong> (<code>circuits/ownership_verifier.circom</code>).</li>
  <li><strong>Mechanism:</strong> The owner creates a public commitment C = Poseidon(secret, salt). When claiming, the claimant runs <code>snarkjs.groth16.fullProve()</code> locally to prove knowledge of the pre-image. The verifier validates the elliptic curve bilinear pairing equation without revealing the underlying secret:
  <code>e(A, B) = e(alpha, beta) * e(x * gamma, delta) * e(C, delta)</code>.</li>
  <li><strong>Output:</strong> Boolean verification result (<code>isValid: true/false</code>) preserving complete confidentiality.</li>
</ul>

<h2>5. Backend Architecture &amp; API Gateway</h2>
<ul>
  <li><strong>Runtime:</strong> <strong>Node.js v20+</strong> with <strong>Express 5.x</strong> on port 3001 (<code>server.js</code>).</li>
  <li><strong>Middleware Security:</strong> Helmet security headers, CORS origin whitelisting, and JWT <code>authGuard</code> middleware checking <code>Authorization: Bearer &lt;token&gt;</code>.</li>
  <li><strong>Institutional ERP SSO Adapter (<code>services/erpService.js</code>):</strong> Validates student credentials against college registrar databases, simulating OAuth 2.0 / SAML identity assertions for <code>@univ.edu</code> domains.</li>
  <li><strong>Multer Storage Pipeline:</strong> Handles multipart file uploads, validates MIME types, limits file size to 4MB, and computes SHA-256 cryptographic hashes to prevent duplicate file uploads.</li>
  <li><strong>Microservice Forwarding:</strong> Acts as an API gateway, proxying image classification calls internally to the Python CV microservice (<code>http://localhost:5001/classify</code>).</li>
</ul>

<h2>6. Frontend Architecture &amp; UI Engine</h2>
<ul>
  <li><strong>Framework:</strong> <strong>React 18.3</strong> with <strong>Vite 6</strong> and Rollup chunk splitting.</li>
  <li><strong>Visual Design &amp; Styling:</strong> <strong>Tailwind CSS 3.4</strong> with an enterprise dark theme:
    <ul>
      <li>Base background: <code>#070b14</code> (deep night slate).</li>
      <li>Cards: <code>rgba(15, 23, 42, 0.92)</code> (Slate-900 / 92% high opacity for maximum contrast and readability).</li>
      <li>Borders: <code>border-slate-700/80</code> with Amber Gold (<code>#f59e0b</code>) and Cyan (<code>#00f0ff</code>) accents.</li>
    </ul>
  </li>
  <li><strong>State Management (<code>AppContext.jsx</code>):</strong> Centralizes user session, item listings, active chat threads, and WebSocket event handlers using React Context and custom hooks (<code>useApp()</code>). Intercepts <code>window.fetch</code> to auto-inject authorization tokens.</li>
  <li><strong>Mobile Client:</strong> Cross-platform mobile app in <code>mobile/</code> built with <strong>React Native</strong> and <strong>Expo SDK 52</strong>, integrating native device cameras, GPS location providers, and push listeners.</li>
</ul>

<h2>7. Database Architecture &amp; Schema Design</h2>
<p><strong>Database:</strong> MongoDB Community 8.x via Mongoose ORM. Core collections include:</p>
<ul>
  <li><strong>`items` (<code>models/Item.js</code>):</strong> Stores lost and found reports with a <code>2dsphere</code> index on <code>location.coordinates</code>, status flags (<code>lost</code>, <code>found</code>, <code>matched</code>, <code>claimed</code>), OCR keywords, and blockchain hashes.</li>
  <li><strong>`matches` (<code>models/Match.js</code>):</strong> Links a <code>lostItemId</code> and <code>foundItemId</code> with <code>similarityScore</code>, <code>locationDistance</code>, and claim verification state.</li>
  <li><strong>`users` (<code>models/User.js</code>):</strong> Stores user profiles, Bcrypt password hashes (10 salt rounds), student IDs, departments, and role-based access control (<code>user</code>, <code>admin</code>).</li>
  <li><strong>`conversations` &amp; `messages`:</strong> Persists chat threads, message contents, sender IDs, and delivery timestamps.</li>
  <li><strong>`notifications` &amp; `subscriptions`:</strong> Manages in-app alerts and browser Web Push VAPID endpoints.</li>
</ul>

<h2>8. Real-Time Communication &amp; Notifications</h2>
<ul>
  <li><strong>Socket.io v4 WebSockets:</strong> Binds to the Express server to provide bi-directional messaging. When a user opens a conversation, the client emits <code>join:conversation</code>, isolating communication into secure virtual rooms. Message payloads are delivered in &lt; 30ms without database polling.</li>
  <li><strong>Web Push Notifications (VAPID):</strong> Generates asymmetric VAPID key pairs via <code>web-push</code>. Service worker (<code>public/sw.js</code>) intercepts push events and renders native desktop and mobile OS notifications even when the browser tab is closed.</li>
  <li><strong>Brevo SMTP Email Relay:</strong> Integrates Nodemailer with Brevo (Sendinblue) on port 587. Automatically drafts and delivers HTML notification emails whenever an AI match &gt;= 60% is detected.</li>
</ul>

<h2>9. Comprehensive System Specification Matrix</h2>
<table>
  <tr>
    <th style="width: 20%;">Subsystem</th>
    <th style="width: 28%;">Technologies Used</th>
    <th style="width: 52%;">Functional Role &amp; Core Mechanism</th>
  </tr>
  <tr>
    <td><strong>Computer Vision</strong></td>
    <td>YOLOv5n ONNX, OpenCV DNN, NumPy</td>
    <td>Autonomous image classification and dominant color extraction in under 150ms.</td>
  </tr>
  <tr>
    <td><strong>Data Privacy</strong></td>
    <td>Haar Cascade, HTML5 Canvas</td>
    <td>Automated Gaussian blurring (sigma=30) of faces on lost student ID cards.</td>
  </tr>
  <tr>
    <td><strong>Optical Recognition</strong></td>
    <td>Tesseract.js v5 (WASM)</td>
    <td>Client-side extraction of student roll numbers, USNs, and serial codes.</td>
  </tr>
  <tr>
    <td><strong>Matching Engine</strong></td>
    <td>5-Factor Weighted Formulation</td>
    <td>Multivariate scoring combining category, title tokens, tags, distance, and OCR.</td>
  </tr>
  <tr>
    <td><strong>Map &amp; GIS</strong></td>
    <td>Leaflet, OpenStreetMap, MongoDB 2dsphere</td>
    <td>Map pin placement, reverse geocoding, 500m proximity queries, and density heatmaps.</td>
  </tr>
  <tr>
    <td><strong>Blockchain</strong></td>
    <td>Solidity, Ethereum Sepolia, Ethers.js</td>
    <td>Permanent on-chain notarization of item handovers and cryptographic certificates.</td>
  </tr>
  <tr>
    <td><strong>Zero-Knowledge</strong></td>
    <td>Circom 2.1, SnarkJS (Groth16)</td>
    <td>Cryptographic proof of item ownership without revealing secret passwords or serials.</td>
  </tr>
  <tr>
    <td><strong>API Gateway</strong></td>
    <td>Node.js 20, Express 5, Multer</td>
    <td>REST API, role-based JWT auth, ERP SSO adapter, and SHA-256 upload pipeline.</td>
  </tr>
  <tr>
    <td><strong>Frontend Web</strong></td>
    <td>React 18, Vite 6, Tailwind CSS</td>
    <td>High-contrast Slate-900 glassmorphic SPA with animations and responsive layout.</td>
  </tr>
  <tr>
    <td><strong>Database</strong></td>
    <td>MongoDB Community 8.x, Mongoose</td>
    <td>Document storage with 2dsphere spatial indexing for items, users, and matches.</td>
  </tr>
  <tr>
    <td><strong>Real-Time Chat</strong></td>
    <td>Socket.io v4 WebSockets</td>
    <td>Instant peer-to-peer messaging between finders and claimants in isolated rooms.</td>
  </tr>
  <tr>
    <td><strong>Notifications</strong></td>
    <td>Web Push (VAPID), Brevo SMTP</td>
    <td>Native OS browser push notifications and automated match notification emails.</td>
  </tr>
</table>
"""

out_pdf = r"e:\UniRetrieve\UniRetrieve_Technical_Architecture_and_Component_Guide.pdf"
temp_pdf = r"e:\UniRetrieve\temp_compiled_guide.pdf"

print("Compiling PDF with PyMuPDF DocumentWriter & Story...")
writer = pymupdf.DocumentWriter(temp_pdf)
mediabox = pymupdf.paper_rect('a4')
margin = 36 # 0.5 inch margins
where = mediabox + (margin, margin, -margin, -margin)
story = pymupdf.Story(html=html_content)

more = 1
while more:
    dev = writer.begin_page(mediabox)
    more, _ = story.place(where)
    story.draw(dev)
    writer.end_page()

writer.close()
del writer

# Open the generated PDF and stamp running header and footer with total page count
doc = pymupdf.open(temp_pdf)
total_pages = len(doc)
print(f"Total pages rendered: {total_pages}")

for i in range(total_pages):
    page = doc[i]
    # Header line
    page.draw_rect(pymupdf.Rect(margin, margin - 14, mediabox.width - margin, margin - 13), color=(0.85, 0.88, 0.92), fill=(0.85, 0.88, 0.92))
    page.insert_text(pymupdf.Point(margin, margin - 18), "UniRetrieve — Technical Architecture & Component Specification", fontsize=7.5, color=(0.4, 0.45, 0.55))
    
    # Footer line & page numbering
    page.draw_rect(pymupdf.Rect(margin, mediabox.height - margin + 10, mediabox.width - margin, mediabox.height - margin + 11), color=(0.85, 0.88, 0.92), fill=(0.85, 0.88, 0.92))
    page.insert_text(pymupdf.Point(margin, mediabox.height - margin + 22), "Confidential & Academic Engineering Specification", fontsize=7.5, color=(0.55, 0.6, 0.7))
    page_str = f"Page {i + 1} of {total_pages}"
    text_len = pymupdf.get_text_length(page_str, fontsize=7.5)
    page.insert_text(pymupdf.Point(mediabox.width - margin - text_len, mediabox.height - margin + 22), page_str, fontsize=7.5, color=(0.3, 0.35, 0.45))

doc.save(out_pdf)
doc.close()
del doc

if os.path.exists(temp_pdf):
    try:
        os.remove(temp_pdf)
    except:
        pass

print(f"SUCCESS: Generated final PDF at: {out_pdf}")
print(f"Total Pages: {total_pages}")
print(f"File Size: {os.path.getsize(out_pdf) / 1024:.2f} KB")
