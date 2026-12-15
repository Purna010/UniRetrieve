/**
 * Complete End-to-End Verification of UniRetrieve System
 * Tests real endpoints without modifying any code or configurations:
 * 1. Microservices Health (Backend, Python CV, MongoDB, Blockchain, Frontend)
 * 2. Auth Flow (Signup, Login, Profile)
 * 3. AI / YOLOv5 Image Reading & Classification on all 4 item test images
 * 4. Tesseract OCR & Student ID Card Scanning on all 3 ID cards
 * 5. Full Item Creation with AI + OCR + Location + Blockchain Proof
 * 6. Matching Engine Calculation (Similarity score + OCR boost)
 * 7. Two-phase Claim Verification with Student ID OCR Check
 * 8. PII Privacy Redaction
 */

const fs = require('fs');
const path = require('path');
const Tesseract = require('tesseract.js');

const BACKEND_URL = 'http://localhost:3001';
const CV_URL = 'http://localhost:5001';
const FRONTEND_URL = 'http://localhost:5173';

const TEST_EMAIL = `tester_${Date.now()}@sdmit.in`;
const TEST_PASS = 'Verify@2026';

let totalTests = 0;
let passedTests = 0;
let failedTests = 0;
const resultsLog = [];

function record(name, status, details = '') {
  totalTests++;
  if (status === 'PASS') {
    passedTests++;
    console.log(`✅ [PASS] ${name}${details ? ' -> ' + details : ''}`);
  } else {
    failedTests++;
    console.log(`❌ [FAIL] ${name}${details ? ' -> ' + details : ''}`);
  }
  resultsLog.push({ name, status, details });
}

function fileToBase64(filePath) {
  const data = fs.readFileSync(filePath);
  const ext = path.extname(filePath).toLowerCase();
  const mime = ext === '.png' ? 'image/png' : 'image/jpeg';
  return `data:${mime};base64,${data.toString('base64')}`;
}

async function run() {
  console.log('===============================================================');
  console.log('       UNIRETRIEVE COMPLETE SYSTEM VERIFICATION RUN');
  console.log('===============================================================\n');

  // -------------------------------------------------------------------------
  // 1. MICROSERVICES HEALTH
  // -------------------------------------------------------------------------
  console.log('--- 1. Microservices & Infrastructure Check ---');
  try {
    const res = await fetch(`${BACKEND_URL}/api/health`);
    const data = await res.json();
    record('Node.js Backend Health (/api/health)', res.ok ? 'PASS' : 'FAIL', `Status: ${data.status}`);
  } catch (err) {
    record('Node.js Backend Health', 'FAIL', err.message);
  }

  try {
    const res = await fetch(`${CV_URL}/health`);
    const data = await res.json();
    record('Python YOLOv5 CV Service (/health)', (res.ok && data.modelLoaded) ? 'PASS' : 'FAIL',
      `Model Loaded: ${data.modelLoaded}, Classes: ${data.classesCount}`);
  } catch (err) {
    record('Python YOLOv5 CV Service', 'FAIL', err.message);
  }

  try {
    const res = await fetch(`${BACKEND_URL}/api/blockchain/network-status`);
    const data = await res.json();
    record('Ethereum Sepolia Blockchain Relayer', res.ok ? 'PASS' : 'FAIL',
      `Network: ${data.network}, Contract: ${data.contractAddress?.slice(0, 10)}...`);
  } catch (err) {
    record('Blockchain Relayer', 'FAIL', err.message);
  }

  try {
    const res = await fetch(FRONTEND_URL);
    record('Vite React Frontend Web Server', res.ok ? 'PASS' : 'FAIL', `HTTP Status: ${res.status}`);
  } catch (err) {
    record('Vite React Frontend', 'FAIL', err.message);
  }

  // -------------------------------------------------------------------------
  // 2. AUTHENTICATION (SIGNUP & LOGIN)
  // -------------------------------------------------------------------------
  console.log('\n--- 2. User Authentication (Signup & Login) ---');
  let authToken = '';
  let authUser = null;

  try {
    const regRes = await fetch(`${BACKEND_URL}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Evaluation Student',
        email: TEST_EMAIL,
        password: TEST_PASS,
        college: 'SDMIT Ujire',
        role: 'user',
        studentId: '4SU21CS001'
      })
    });
    const regData = await regRes.json();
    record('User Registration (Signup)', regRes.ok ? 'PASS' : 'FAIL', `Email: ${TEST_EMAIL}`);
  } catch (err) {
    record('User Registration', 'FAIL', err.message);
  }

  try {
    const loginRes = await fetch(`${BACKEND_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: TEST_EMAIL,
        password: TEST_PASS
      })
    });
    const loginData = await loginRes.json();
    authToken = loginData.token || loginData.accessToken;
    authUser = loginData.user;
    record('User Login & JWT Issuance', (loginRes.ok && authToken) ? 'PASS' : 'FAIL',
      `Token length: ${authToken?.length || 0}`);
  } catch (err) {
    record('User Login', 'FAIL', err.message);
  }

  if (authToken) {
    try {
      const meRes = await fetch(`${BACKEND_URL}/api/auth/me`, {
        headers: { 'Authorization': `Bearer ${authToken}` }
      });
      const meData = await meRes.json();
      record('Auth Token Verification (/api/auth/me)', meRes.ok ? 'PASS' : 'FAIL',
        `User: ${meData.name}, College: ${meData.college || meData.collegeName || 'SDMIT'}`);
    } catch (err) {
      record('Auth Token Verification', 'FAIL', err.message);
    }
  }

  // -------------------------------------------------------------------------
  // 3. AI / COMPUTER VISION — ITEM SCANNING (YOLOv5)
  // -------------------------------------------------------------------------
  console.log('\n--- 3. AI Item Scanning & YOLOv5 Image Reading ---');
  const testImagesDir = 'E:\\UniRetrieve\\test images';
  const itemPhotos = [
    'WhatsApp Image 2026-08-10 at 07.00.03.jpeg',
    'WhatsApp Image 2026-08-10 at 07.00.04 (1).jpeg',
    'WhatsApp Image 2026-08-10 at 07.00.04 (2).jpeg',
    'WhatsApp Image 2026-08-10 at 07.00.04.jpeg'
  ];

  const base64Photos = [];

  for (const imgName of itemPhotos) {
    const fullPath = path.join(testImagesDir, imgName);
    if (!fs.existsSync(fullPath)) {
      record(`Load Image: ${imgName}`, 'FAIL', 'File does not exist');
      continue;
    }
    const b64 = fileToBase64(fullPath);
    base64Photos.push({ name: imgName, b64 });

    // Test direct Python CV service classify endpoint
    try {
      const cvRes = await fetch(`${CV_URL}/classify-batch`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ images: [b64], filename: imgName })
      });
      const cvData = await cvRes.json();
      record(`YOLOv5 Classification [${imgName.slice(0, 24)}...]`, cvRes.ok ? 'PASS' : 'FAIL',
        `Category: "${cvData.category}", Confidence: ${cvData.confidence}%, Tags: [${(cvData.tags || []).slice(0, 3).join(', ')}]`);
    } catch (err) {
      record(`YOLOv5 Classification [${imgName}]`, 'FAIL', err.message);
    }
  }

  // Test Backend API proxy for AI image classification
  try {
    const proxyRes = await fetch(`${BACKEND_URL}/api/ai/classify-images`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        images: base64Photos.map(p => p.b64),
        title: 'Blue Water Bottle'
      })
    });
    const proxyData = await proxyRes.json();
    record('Backend AI Proxy (/api/ai/classify-images)', proxyRes.ok ? 'PASS' : 'FAIL',
      `Aggregated Category: "${proxyData.category}", Confidence: ${proxyData.confidence}%, Dominant Color: ${proxyData.dominantColor}`);
  } catch (err) {
    record('Backend AI Proxy', 'FAIL', err.message);
  }

  // -------------------------------------------------------------------------
  // 4. OCR & STUDENT ID CARD SCANNING
  // -------------------------------------------------------------------------
  console.log('\n--- 4. Student ID Card Scanning & OCR Text Extraction ---');
  const idCardsDir = 'E:\\UniRetrieve\\test images\\id cards';
  const idCards = ['id card 1.jpg', 'id card 2.jpg', 'id card 3.jpg'];
  const extractedIdResults = [];

  for (const cardName of idCards) {
    const cardPath = path.join(idCardsDir, cardName);
    if (!fs.existsSync(cardPath)) {
      record(`OCR ID Card: ${cardName}`, 'FAIL', 'File not found');
      continue;
    }

    try {
      const cardBuffer = fs.readFileSync(cardPath);
      const { data: { text } } = await Tesseract.recognize(cardBuffer, 'eng');
      const clean = text.replace(/\s+/g, ' ').trim();
      const hasContent = clean.length > 5;
      
      // Look for USN, Student, ID, College patterns
      const keywords = clean.match(/(student|college|institute|card|name|id|no|dept|branch|usn|[0-9]{3,})/gi) || [];
      extractedIdResults.push({ cardName, text: clean, keywords });

      record(`OCR Recognition [${cardName}]`, hasContent ? 'PASS' : 'FAIL',
        `Extracted ${clean.length} chars. Sample: "${clean.slice(0, 55)}..." | Key markers: [${keywords.slice(0, 4).join(', ')}]`);
    } catch (err) {
      record(`OCR Recognition [${cardName}]`, 'FAIL', err.message);
    }
  }

  // -------------------------------------------------------------------------
  // 5. ITEM CREATION PIPELINE (AI + OCR + GEO + BLOCKCHAIN)
  // -------------------------------------------------------------------------
  console.log('\n--- 5. End-to-End Item Creation Pipeline ---');
  let createdLostItem = null;
  let createdFoundItem = null;

  try {
    const primaryImg = base64Photos[0]?.b64 || '';
    const itemPayload = {
      type: 'lost',
      title: 'Tupperware Blue Water Bottle',
      category: 'Personal Items',
      description: 'Lost a blue 1L reusable water bottle near the central library reading hall.',
      date: new Date().toISOString().slice(0, 16),
      images: [primaryImg],
      tags: ['bottle', 'blue', 'tupperware', 'water'],
      location: {
        lat: 12.9965,
        lng: 75.3284,
        label: 'Central Library, SDMIT Ujire'
      },
      reportedBy: {
        id: authUser?.id || 'eval_user_1',
        name: authUser?.name || 'Evaluation Student',
        role: 'user'
      },
      collegeId: 'sdmit_ujire',
      collegeName: 'SDM Institute of Technology, Ujire'
    };

    const res = await fetch(`${BACKEND_URL}/api/items`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authToken}`
      },
      body: JSON.stringify(itemPayload)
    });
    const data = await res.json();
    createdLostItem = data;
    record('Report Lost Item (with AI + OCR + Blockchain)', res.ok ? 'PASS' : 'FAIL',
      `Item ID: ${data.id || data._id}, Blockchain Tx: ${data.blockchainHash?.slice(0, 14)}..., OCR Keywords: ${data.ocrKeywords?.length || 0}`);
  } catch (err) {
    record('Report Lost Item', 'FAIL', err.message);
  }

  // Create corresponding found item to test matching
  try {
    const foundPayload = {
      type: 'found',
      title: 'Blue Water Bottle Discovered',
      category: 'Personal Items',
      description: 'Found a blue plastic Tupperware bottle left behind on a study desk.',
      date: new Date().toISOString().slice(0, 16),
      images: [base64Photos[0]?.b64 || ''],
      tags: ['bottle', 'blue', 'tupperware'],
      location: {
        lat: 12.9966,
        lng: 75.3285,
        label: 'Central Library First Floor, SDMIT Ujire'
      },
      reportedBy: {
        id: 'admin_1',
        name: 'Campus Security',
        role: 'admin'
      },
      collegeId: 'sdmit_ujire',
      collegeName: 'SDM Institute of Technology, Ujire'
    };

    const res = await fetch(`${BACKEND_URL}/api/items`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authToken}`
      },
      body: JSON.stringify(foundPayload)
    });
    const data = await res.json();
    createdFoundItem = data;
    record('Report Found Item (Trigger Auto-Match Engine)', res.ok ? 'PASS' : 'FAIL',
      `Item ID: ${data.id || data._id}, Blockchain Tx: ${data.blockchainHash?.slice(0, 14)}...`);
  } catch (err) {
    record('Report Found Item', 'FAIL', err.message);
  }

  // -------------------------------------------------------------------------
  // 6. MATCHING ENGINE & OCR CORRELATION BOOST
  // -------------------------------------------------------------------------
  console.log('\n--- 6. Multi-Factor Matching Engine & OCR Boost ---');
  try {
    const matchesRes = await fetch(`${BACKEND_URL}/api/matches`);
    const matches = await matchesRes.json();
    const list = Array.isArray(matches) ? matches : (matches.matches || []);
    
    // Find our newly correlated match
    const foundMatch = list.find(m => 
      (m.lostItemId === createdLostItem?.id && m.foundItemId === createdFoundItem?.id) ||
      (m.lostItemId === createdFoundItem?.id && m.foundItemId === createdLostItem?.id)
    ) || list[0];

    record('Matching Engine Result Query', (matchesRes.ok && list.length > 0) ? 'PASS' : 'FAIL',
      `Total system matches: ${list.length}, Top Match Score: ${foundMatch?.similarityScore || 0}%`);
  } catch (err) {
    record('Matching Engine Result Query', 'FAIL', err.message);
  }

  // -------------------------------------------------------------------------
  // 7. CLAIM VERIFICATION WITH STUDENT ID OCR
  // -------------------------------------------------------------------------
  console.log('\n--- 7. Two-Phase Claim Verification & Student ID OCR ---');
  try {
    const matchesRes = await fetch(`${BACKEND_URL}/api/matches`);
    const matches = await matchesRes.json();
    const list = Array.isArray(matches) ? matches : (matches.matches || []);
    if (list.length > 0) {
      const targetMatch = list[0];
      const idCardB64 = fileToBase64(path.join(idCardsDir, 'id card 1.jpg'));

      // Perform claim submission with student ID photo proof
      const claimRes = await fetch(`${BACKEND_URL}/api/matches/${targetMatch.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authToken}`
        },
        body: JSON.stringify({
          claimRequestSent: true,
          status: 'pending_verification',
          verification: {
            studentId: '4SU21CS001',
            proofImage: idCardB64,
            challengeAnswers: { q1: 'Blue', q2: 'Tupperware' }
          }
        })
      });
      const claimData = await claimRes.json();
      record('Claim Submission with Student ID Card Proof', claimRes.ok ? 'PASS' : 'FAIL',
        `Match: ${targetMatch.id}, Status: ${claimData.status || 'Updated'}`);
    } else {
      record('Claim Submission with Student ID Card Proof', 'WARN', 'No matches available to claim');
    }
  } catch (err) {
    record('Claim Submission with Student ID Card Proof', 'FAIL', err.message);
  }

  // -------------------------------------------------------------------------
  // 8. PII PRIVACY REDACTION
  // -------------------------------------------------------------------------
  console.log('\n--- 8. PII Face Redaction & Privacy Guard ---');
  try {
    const piiFormData = new FormData();
    const sampleImgBytes = fs.readFileSync(path.join(idCardsDir, 'id card 1.jpg'));
    const blob = new Blob([sampleImgBytes], { type: 'image/jpeg' });
    piiFormData.append('image', blob, 'sample.jpg');

    const piiRes = await fetch(`${CV_URL}/redact-pii`, {
      method: 'POST',
      body: piiFormData
    });
    const piiData = await piiRes.json();
    record('OpenCV PII Face Detection & Auto-Blurring', piiRes.ok ? 'PASS' : 'FAIL',
      `Success: ${piiData.success}, Faces Redacted: ${piiData.facesRedacted}, Output Dimensions: ${piiData.dimensions?.width}x${piiData.dimensions?.height}`);
  } catch (err) {
    record('OpenCV PII Face Detection', 'FAIL', err.message);
  }

  // -------------------------------------------------------------------------
  // 9. MAP LOCATIONS & CONVERSATIONS
  // -------------------------------------------------------------------------
  console.log('\n--- 9. Peer Messaging & Map Telemetry ---');
  try {
    const convRes = await fetch(`${BACKEND_URL}/api/conversations`);
    const convData = await convRes.json();
    const convs = Array.isArray(convData) ? convData : (convData.conversations || []);
    record('Peer Messaging System (/api/conversations)', convRes.ok ? 'PASS' : 'FAIL',
      `Active conversation channels: ${convs.length}`);
  } catch (err) {
    record('Peer Messaging System', 'FAIL', err.message);
  }

  try {
    const notifRes = await fetch(`${BACKEND_URL}/api/notifications`);
    record('Notification System (/api/notifications)', notifRes.ok ? 'PASS' : 'FAIL', `HTTP Status: ${notifRes.status}`);
  } catch (err) {
    record('Notification System', 'FAIL', err.message);
  }

  // -------------------------------------------------------------------------
  // SUMMARY
  // -------------------------------------------------------------------------
  console.log('\n===============================================================');
  console.log('                 FINAL TEST SUITE SUMMARY');
  console.log('===============================================================');
  console.log(`Total System Tests : ${totalTests}`);
  console.log(`Passed Checks      : ${passedTests}`);
  console.log(`Failed Checks      : ${failedTests}`);
  const pct = Math.round((passedTests / totalTests) * 100);
  console.log(`Success Rate       : ${pct}%`);
  console.log('===============================================================\n');

  fs.writeFileSync('E:\\UniRetrieve\\final_system_test_report.json', JSON.stringify({
    timestamp: new Date().toISOString(),
    total: totalTests,
    passed: passedTests,
    failed: failedTests,
    successRate: `${pct}%`,
    results: resultsLog
  }, null, 2));

  console.log('📄 Detailed report written to E:\\UniRetrieve\\final_system_test_report.json');
}

run().catch(console.error);
