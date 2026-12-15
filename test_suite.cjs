const fs = require('fs');
const path = require('path');
const Tesseract = require('tesseract.js');

const SERVER_URL = 'http://localhost:3001';
const CV_URL = 'http://localhost:5001';
const VITE_URL = 'http://localhost:5173';

const results = [];

function recordTest(category, name, passed, details = '') {
  results.push({ category, name, passed, details });
  const status = passed ? '✅ PASS' : '❌ FAIL';
  console.log(`[${status}] [${category}] ${name}${details ? ` -> ${details}` : ''}`);
}

async function main() {
  console.log('================================================================');
  console.log('🚀 EXECUTING UNIRETRIEVE COMPREHENSIVE TEST SUITE');
  console.log('================================================================\n');

  // -------------------------------------------------------------
  // SUITE 1: MICROSERVICE HEALTH CHECKS
  // -------------------------------------------------------------
  console.log('--- 1. MICROSERVICE HEALTH CHECKS ---');
  try {
    const res = await fetch(`${CV_URL}/health`);
    const data = await res.json();
    recordTest('Health', 'Python YOLOv5 CV Service', res.status === 200 && data.status === 'ok', `Classes: ${data.classesCount}`);
  } catch (err) {
    recordTest('Health', 'Python YOLOv5 CV Service', false, err.message);
  }

  try {
    const res = await fetch(`${SERVER_URL}/api/items`);
    const data = await res.json();
    recordTest('Health', 'Node.js Backend & Relayer', res.status === 200 && Array.isArray(data), `Indexed Items: ${data.length}`);
  } catch (err) {
    recordTest('Health', 'Node.js Backend & Relayer', false, err.message);
  }

  try {
    const res = await fetch(`${VITE_URL}`);
    const text = await res.text();
    recordTest('Health', 'Vite Dev Server (Frontend)', res.status === 200 && text.includes('<div id="root">'), 'HTTP 200 Root Rendered');
  } catch (err) {
    recordTest('Health', 'Vite Dev Server (Frontend)', false, err.message);
  }

  // -------------------------------------------------------------
  // SUITE 2: AUTHENTICATION (SIGN UP & LOG IN)
  // -------------------------------------------------------------
  console.log('\n--- 2. AUTHENTICATION & SESSION MANAGEMENT ---');
  const testStudentEmail = `test_student_${Date.now()}@sdmit.in`;
  const testStudentPassword = 'Password123!';
  let studentToken = null;
  let studentUser = null;

  // 2.1 Student Sign Up
  try {
    const res = await fetch(`${SERVER_URL}/api/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Rahul Shenoy',
        email: testStudentEmail,
        password: testStudentPassword,
        studentId: '4SU21CS042',
        collegeId: 'sdmit_ujire'
      })
    });
    const data = await res.json();
    const passed = res.status === 201 && data.token && data.user?.collegeId === 'sdmit_ujire';
    recordTest('Auth', 'Student Registration (Sign Up)', passed, `ID: ${data.user?.id}, College: ${data.user?.collegeName}`);
    if (passed) {
      studentToken = data.token;
      studentUser = data.user;
    }
  } catch (err) {
    recordTest('Auth', 'Student Registration (Sign Up)', false, err.message);
  }

  // 2.2 Duplicate Registration Prevention
  try {
    const res = await fetch(`${SERVER_URL}/api/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Duplicate Student',
        email: testStudentEmail,
        password: 'any_password',
        studentId: '4SU21CS042'
      })
    });
    const data = await res.json();
    recordTest('Auth', 'Duplicate Email Rejection', res.status === 400 && data.error.includes('already registered'), data.error);
  } catch (err) {
    recordTest('Auth', 'Duplicate Email Rejection', false, err.message);
  }

  // 2.3 Invalid Password Login Rejection
  try {
    const res = await fetch(`${SERVER_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: testStudentEmail,
        password: 'WrongPassword999!'
      })
    });
    const data = await res.json();
    recordTest('Auth', 'Invalid Password Rejection', res.status === 401 && data.error.includes('Invalid'), data.error);
  } catch (err) {
    recordTest('Auth', 'Invalid Password Rejection', false, err.message);
  }

  // 2.4 Invalid Email Login Rejection
  try {
    const res = await fetch(`${SERVER_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'nonexistent_user_9999@unknown.edu',
        password: 'Password123!'
      })
    });
    const data = await res.json();
    recordTest('Auth', 'Non-existent Email Rejection', res.status === 401 && data.error.includes('Invalid'), data.error);
  } catch (err) {
    recordTest('Auth', 'Non-existent Email Rejection', false, err.message);
  }

  // 2.5 Valid Student Login
  try {
    const res = await fetch(`${SERVER_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: testStudentEmail,
        password: testStudentPassword
      })
    });
    const data = await res.json();
    const passed = res.status === 200 && data.token && data.user?.email === testStudentEmail;
    recordTest('Auth', 'Valid Student Log In', passed, `Token Length: ${data.token?.length}, Role: ${data.user?.role}`);
    if (passed) {
      studentToken = data.token;
      studentUser = data.user;
    }
  } catch (err) {
    recordTest('Auth', 'Valid Student Log In', false, err.message);
  }

  // 2.6 Institutional Staff Admin Sign Up & Login
  const staffEmail = `staff_admin_${Date.now()}@klsvdit.edu.in`;
  const staffPassword = 'AdminSecret99!';
  try {
    const res = await fetch(`${SERVER_URL}/api/auth/institutional-signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Prof. Ramesh Kulkarni',
        email: staffEmail,
        password: staffPassword,
        staffId: 'STAFF_VDIT_901',
        designation: 'Campus Security & Lost Property Officer',
        collegeId: 'klsvdit_haliyal'
      })
    });
    const data = await res.json();
    recordTest('Auth', 'Institutional Admin Sign Up', res.status === 201 && data.user?.role === 'admin', `Role: ${data.user?.role}, College: ${data.user?.collegeName}`);
  } catch (err) {
    recordTest('Auth', 'Institutional Admin Sign Up', false, err.message);
  }

  try {
    const res = await fetch(`${SERVER_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: staffEmail,
        password: staffPassword
      })
    });
    const data = await res.json();
    recordTest('Auth', 'Institutional Admin Log In', res.status === 200 && data.user?.role === 'admin', `Admin Verified: ${data.user?.name}`);
  } catch (err) {
    recordTest('Auth', 'Institutional Admin Log In', false, err.message);
  }

  // -------------------------------------------------------------
  // SUITE 3: STUDENT ID CARD RECOGNITION & OCR
  // -------------------------------------------------------------
  console.log('\n--- 3. STUDENT ID CARD RECOGNITION & OCR ---');
  const dummyCards = [
    {
      file: 'id card 1.jpg',
      expectedKeywords: ['vikram', 'university', 'v22r538290051', 'saurabh'],
      expectedTokens: ['V22R538290051', 'Saurabh Yadav']
    },
    {
      file: 'id card 2.jpg',
      expectedKeywords: ['educational', 'research', 'institute', '197011106002'],
      expectedTokens: ['197011106002', 'ABEL']
    },
    {
      file: 'id card 3.jpg',
      expectedKeywords: ['university', 'utkarsh', 'singh', '8026340488'],
      expectedTokens: ['UTKARSH', 'SINGH']
    }
  ];

  for (const card of dummyCards) {
    const cardPath = path.join(__dirname, 'test images', 'id cards', card.file);
    if (!fs.existsSync(cardPath)) {
      recordTest('OCR', `File Presence: ${card.file}`, false, 'File not found');
      continue;
    }

    const fileBytes = fs.readFileSync(cardPath);

    // 3.1 CV Service Classification
    try {
      const formData = new FormData();
      formData.append('image', new Blob([fileBytes]), card.file);
      formData.append('filename', card.file);
      const res = await fetch(`${CV_URL}/classify`, { method: 'POST', body: formData });
      const data = await res.json();
      const passed = res.status === 200 && data.category === 'Documents & Cards';
      recordTest('OCR', `Category Recognition (${card.file})`, passed, `Category: ${data.category}, Confidence: ${data.confidence}%`);
    } catch (err) {
      recordTest('OCR', `Category Recognition (${card.file})`, false, err.message);
    }

    // 3.2 Tesseract OCR text extraction
    try {
      const { data: { text, confidence } } = await Tesseract.recognize(fileBytes, 'eng');
      const lowerText = text.toLowerCase();
      const matchedKw = card.expectedKeywords.filter(k => lowerText.includes(k));
      const passed = matchedKw.length >= 2;
      recordTest('OCR', `Text & Token Extraction (${card.file})`, passed, `Matched: [${matchedKw.join(', ')}], OCR Conf: ${confidence}%`);
    } catch (err) {
      recordTest('OCR', `Text & Token Extraction (${card.file})`, false, err.message);
    }
  }

  // -------------------------------------------------------------
  // SUITE 4: END-TO-END ITEM REPORTING & CROSS-MATCHING WITH ID CARD
  // -------------------------------------------------------------
  console.log('\n--- 4. END-TO-END ITEM REPORTING & OCR CROSS-MATCHING ---');
  if (studentToken) {
    const card1Path = path.join(__dirname, 'test images', 'id cards', 'id card 1.jpg');
    const card1Base64 = `data:image/jpeg;base64,${fs.readFileSync(card1Path).toString('base64')}`;

    let foundItemId = null;

    // 4.1 Report Found ID Card
    try {
      const res = await fetch(`${SERVER_URL}/api/items`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${studentToken}`
        },
        body: JSON.stringify({
          type: 'found',
          title: 'Found Vikram University Student ID Card in Library',
          description: 'Found a white student card on table 4 in Central Library. Has photo and enrollment number.',
          category: 'Documents & Cards',
          collegeId: 'sdmit_ujire',
          location: { lat: 12.9965, lng: 75.3284, label: 'Central Library, SDMIT Ujire' },
          date: new Date().toISOString(),
          images: [card1Base64],
          contactInfo: { name: 'Rahul Shenoy', phone: '9845012345' }
        })
      });
      const data = await res.json();
      const passed = res.status === 201 && data.id && data.ocrText && data.ocrText.includes('VIKRAM');
      foundItemId = data.id;
      recordTest('Reporting', 'Report Found ID Card (with automatic OCR indexing)', passed, 
        `ID: ${data.id}, OCR Text detected: "${data.ocrText?.slice(0, 40)}...", Blockchain Tx: ${data.blockchainTxHash || 'On-Chain'}`);
    } catch (err) {
      recordTest('Reporting', 'Report Found ID Card (with automatic OCR indexing)', false, err.message);
    }

    // 4.2 Search for Student via OCR Keyword
    try {
      const res = await fetch(`${SERVER_URL}/api/items?search=Saurabh`);
      const items = await res.json();
      const foundMatch = items.some(it => it.ocrText && it.ocrText.toLowerCase().includes('saurabh'));
      recordTest('Reporting', 'Search Items by OCR-Extracted Student Name ("Saurabh")', foundMatch, `Items matched: ${items.length}`);
    } catch (err) {
      recordTest('Reporting', 'Search Items by OCR-Extracted Student Name ("Saurabh")', false, err.message);
    }

    // 4.3 Report Matching Lost Item and Verify Cross-Matching Engine
    try {
      const res = await fetch(`${SERVER_URL}/api/items`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${studentToken}`
        },
        body: JSON.stringify({
          type: 'lost',
          title: 'Lost Student ID Card V22R538290051',
          description: 'I lost my college ID card belonging to Saurabh Yadav in the library area.',
          category: 'Documents & Cards',
          collegeId: 'sdmit_ujire',
          location: { lat: 12.9967, lng: 75.3286, label: 'Library Ground Floor' },
          date: new Date().toISOString(),
          tags: ['id card', 'saurabh', 'v22r538290051', 'document'],
          contactInfo: { name: 'Saurabh Yadav', phone: '9450203555' }
        })
      });
      const data = await res.json();
      const passed = res.status === 201 && Array.isArray(data.matches) && data.matches.length > 0;
      const topMatch = data.matches?.[0];
      recordTest('Matching', 'Cross-Matching Engine with OCR Boost', passed, 
        `Matches Found: ${data.matches?.length || 0}, Top Match Score: ${topMatch?.score || 0}%`);
    } catch (err) {
      recordTest('Matching', 'Cross-Matching Engine with OCR Boost', false, err.message);
    }
  }

  // -------------------------------------------------------------
  // SUMMARY
  // -------------------------------------------------------------
  console.log('\n================================================================');
  const total = results.length;
  const passed = results.filter(r => r.passed).length;
  const failed = total - passed;
  console.log(`TEST SUITE FINISHED: ${passed} / ${total} PASSED (${Math.round(passed / total * 100)}%)`);
  if (failed > 0) {
    console.log(`⚠️ ${failed} tests failed!`);
  } else {
    console.log('🎉 ALL TESTS PASSED SUCCESSFULLY!');
  }
  console.log('================================================================\n');
}

main().catch(console.error);
