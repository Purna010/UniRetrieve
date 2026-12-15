/**
 * UniRetrieve — Full End-to-End Test Suite
 * Tests: Health, Auth (signup/login), CV/AI (all test images),
 *        OCR (all 3 ID cards), Item CRUD, Matching, Notifications, Blockchain
 * Run: node run_full_test.cjs
 */
const fs   = require('fs');
const path = require('path');
const http = require('http');

// ── Config ──────────────────────────────────────────────────────────────────
const BASE    = 'http://localhost:3001';
const CV_BASE = 'http://localhost:5001';
const TEST_EMAIL = `testuser_${Date.now()}@sdmit.in`;
const TEST_PASS  = 'Test@1234';

// ── Helpers ─────────────────────────────────────────────────────────────────
let pass = 0, fail = 0, warn = 0;
const results = [];

function log(status, label, detail = '') {
  const sym = status === 'PASS' ? '✅' : status === 'FAIL' ? '❌' : '⚠️ ';
  const line = `${sym} [${status}] ${label}${detail ? ' — ' + detail : ''}`;
  console.log(line);
  results.push({ status, label, detail });
  if (status === 'PASS') pass++;
  else if (status === 'FAIL') fail++;
  else warn++;
}

function section(title) {
  console.log(`\n${'═'.repeat(60)}`);
  console.log(`  ${title}`);
  console.log('═'.repeat(60));
}

async function req(method, url, body, token, isMultipart) {
  return new Promise((resolve, reject) => {
    const u = new URL(url);
    const opts = {
      hostname: u.hostname, port: u.port || 80,
      path: u.pathname + u.search,
      method,
      headers: {}
    };

    let postData;
    if (isMultipart) {
      // body is already a Buffer with boundary
      opts.headers['Content-Type'] = isMultipart;
      opts.headers['Content-Length'] = body.length;
      postData = body;
    } else if (body) {
      postData = JSON.stringify(body);
      opts.headers['Content-Type'] = 'application/json';
      opts.headers['Content-Length'] = Buffer.byteLength(postData);
    }
    if (token) opts.headers['Authorization'] = `Bearer ${token}`;

    const rq = http.request(opts, (rs) => {
      let data = '';
      rs.on('data', d => data += d);
      rs.on('end', () => {
        try { resolve({ status: rs.statusCode, body: JSON.parse(data) }); }
        catch { resolve({ status: rs.statusCode, body: data }); }
      });
    });
    rq.on('error', reject);
    if (postData) rq.write(postData);
    rq.end();
  });
}

function buildMultipart(imagePath) {
  const boundary = `----TestBoundary${Date.now()}`;
  const filename  = path.basename(imagePath);
  const imgData   = fs.readFileSync(imagePath);
  const ext       = path.extname(filename).toLowerCase();
  const mime      = ext === '.png' ? 'image/png' : ext === '.jpeg' || ext === '.jpg' ? 'image/jpeg' : 'image/jpeg';

  const pre  = Buffer.from(`--${boundary}\r\nContent-Disposition: form-data; name="image"; filename="${filename}"\r\nContent-Type: ${mime}\r\n\r\n`);
  const post = Buffer.from(`\r\n--${boundary}--\r\n`);
  const body = Buffer.concat([pre, imgData, post]);
  return { body, contentType: `multipart/form-data; boundary=${boundary}` };
}

// ── Main test runner ─────────────────────────────────────────────────────────
async function run() {
  let token = '';
  let itemId = '';

  // ══════════════════════════════════════════════
  section('1 · SERVICE HEALTH CHECKS');
  // ══════════════════════════════════════════════
  try {
    const r = await req('GET', `${BASE}/api/health`);
    if (r.status === 200) log('PASS', 'Node.js backend /api/health', `HTTP ${r.status}`);
    else log('FAIL', 'Node.js backend health', `HTTP ${r.status}`);
  } catch(e) { log('FAIL', 'Node.js backend unreachable', e.message); }

  try {
    const r = await req('GET', `${CV_BASE}/health`);
    if (r.status === 200) {
      const model = r.body.model || 'unknown';
      log('PASS', 'Python CV service /health', `model=${model}, HTTP ${r.status}`);
    } else log('FAIL', 'Python CV service health', `HTTP ${r.status}`);
  } catch(e) { log('FAIL', 'Python CV service unreachable', e.message); }

  try {
    const r = await req('GET', `${BASE}/api/health/db`);
    if (r.status === 200) log('PASS', 'MongoDB connection (via backend)', JSON.stringify(r.body).slice(0,60));
    else log('WARN', 'MongoDB health endpoint', `HTTP ${r.status} — may not exist`);
  } catch(e) { log('WARN', 'MongoDB health endpoint missing', e.message); }

  // ══════════════════════════════════════════════
  section('2 · AUTHENTICATION — Signup & Login');
  // ══════════════════════════════════════════════
  try {
    const r = await req('POST', `${BASE}/api/auth/register`, {
      name: 'Test User QA',
      email: TEST_EMAIL,
      password: TEST_PASS,
      college: 'SDMIT Ujire',
      role: 'student'
    });
    if (r.status === 201 || r.status === 200) {
      log('PASS', 'User Registration (Signup)', `email=${TEST_EMAIL}`);
    } else {
      log('FAIL', 'User Registration', `HTTP ${r.status} — ${JSON.stringify(r.body).slice(0,80)}`);
    }
  } catch(e) { log('FAIL', 'Signup API error', e.message); }

  try {
    const r = await req('POST', `${BASE}/api/auth/login`, {
      email: TEST_EMAIL,
      password: TEST_PASS
    });
    if ((r.status === 200 || r.status === 201) && (r.body.token || r.body.accessToken)) {
      token = r.body.token || r.body.accessToken;
      log('PASS', 'User Login — JWT token obtained', `token length=${token.length}`);
    } else {
      log('FAIL', 'User Login', `HTTP ${r.status} — ${JSON.stringify(r.body).slice(0,80)}`);
    }
  } catch(e) { log('FAIL', 'Login API error', e.message); }

  try {
    const r = await req('GET', `${BASE}/api/auth/me`, null, token);
    if (r.status === 200 && r.body.email) {
      log('PASS', 'Auth /me — Profile fetch', `email=${r.body.email}, role=${r.body.role}`);
    } else {
      log('FAIL', 'Auth /me endpoint', `HTTP ${r.status}`);
    }
  } catch(e) { log('FAIL', '/me API error', e.message); }

  // ══════════════════════════════════════════════
  section('3 · AI / COMPUTER VISION — YOLOv5 Item Scanning');
  // ══════════════════════════════════════════════
  const itemImages = [
    'E:\\UniRetrieve\\test images\\WhatsApp Image 2026-08-10 at 07.00.03.jpeg',
    'E:\\UniRetrieve\\test images\\WhatsApp Image 2026-08-10 at 07.00.04 (1).jpeg',
    'E:\\UniRetrieve\\test images\\WhatsApp Image 2026-08-10 at 07.00.04 (2).jpeg',
    'E:\\UniRetrieve\\test images\\WhatsApp Image 2026-08-10 at 07.00.04.jpeg',
  ];

  for (const imgPath of itemImages) {
    const label = path.basename(imgPath).slice(0, 40);
    if (!fs.existsSync(imgPath)) { log('WARN', `Image not found: ${label}`); continue; }
    try {
      const { body, contentType } = buildMultipart(imgPath);
      const r = await req('POST', `${CV_BASE}/analyze`, body, null, contentType);
      if (r.status === 200 && r.body) {
        const { detected_class, confidence, campus_category, dominant_colour } = r.body;
        log('PASS', `YOLOv5 Scan: ${label}`,
          `class=${detected_class}, conf=${typeof confidence==='number'?confidence.toFixed(2):confidence}, cat=${campus_category}, colour=${dominant_colour}`);
      } else {
        log('FAIL', `YOLOv5 Scan: ${label}`, `HTTP ${r.status} — ${JSON.stringify(r.body).slice(0,80)}`);
      }
    } catch(e) { log('FAIL', `YOLOv5 Scan error: ${label}`, e.message); }
  }

  // ══════════════════════════════════════════════
  section('4 · OCR — Student ID Card Recognition');
  // ══════════════════════════════════════════════
  const idCards = [
    'E:\\UniRetrieve\\test images\\id cards\\id card 1.jpg',
    'E:\\UniRetrieve\\test images\\id cards\\id card 2.jpg',
    'E:\\UniRetrieve\\test images\\id cards\\id card 3.jpg',
  ];

  for (const cardPath of idCards) {
    const label = path.basename(cardPath);
    if (!fs.existsSync(cardPath)) { log('WARN', `ID card not found: ${label}`); continue; }
    try {
      const { body, contentType } = buildMultipart(cardPath);
      // Try CV service OCR endpoint
      const r = await req('POST', `${CV_BASE}/ocr`, body, null, contentType);
      if (r.status === 200 && r.body) {
        const text = r.body.text || r.body.extracted_text || JSON.stringify(r.body).slice(0,100);
        const usn  = r.body.usn || r.body.roll_number || '(no USN extracted)';
        log('PASS', `OCR ID Card: ${label}`, `USN=${usn}, text_len=${typeof text==='string'?text.length:0}`);
      } else if (r.status === 404) {
        // Try backend OCR endpoint
        const r2 = await req('POST', `${BASE}/api/ocr/extract`, body, token, contentType);
        if (r2.status === 200 && r2.body) {
          const usn = r2.body.usn || r2.body.text?.slice(0,60) || '(no USN)';
          log('PASS', `OCR ID Card (backend): ${label}`, `USN/text=${usn}`);
        } else {
          log('WARN', `OCR ID Card: ${label}`, `CV /ocr 404, backend HTTP ${r2.status}`);
        }
      } else {
        log('FAIL', `OCR ID Card: ${label}`, `HTTP ${r.status} — ${JSON.stringify(r.body).slice(0,80)}`);
      }
    } catch(e) { log('FAIL', `OCR error: ${label}`, e.message); }
  }

  // Also test item upload with AI analysis via backend
  section('5 · ITEM UPLOAD — Full Pipeline (AI + OCR + DB Store)');
  for (const imgPath of itemImages.slice(0, 2)) {
    const label = path.basename(imgPath).slice(0, 35);
    if (!fs.existsSync(imgPath)) continue;
    try {
      const { body, contentType } = buildMultipart(imgPath);
      // POST to backend analyze (triggers CV service internally)
      const r = await req('POST', `${BASE}/api/cv/analyze`, body, token, contentType);
      if (r.status === 200 && r.body) {
        log('PASS', `Backend CV pipeline: ${label}`,
          `class=${r.body.detected_class||r.body.category}, conf=${r.body.confidence}`);
      } else {
        log('WARN', `Backend CV pipeline: ${label}`, `HTTP ${r.status} — ${JSON.stringify(r.body).slice(0,80)}`);
      }
    } catch(e) { log('WARN', `Backend CV pipeline error`, e.message); }
  }

  // ══════════════════════════════════════════════
  section('6 · ITEM CRUD — Create, Read, List');
  // ══════════════════════════════════════════════
  try {
    const r = await req('POST', `${BASE}/api/items`, {
      title: 'QA Test Water Bottle',
      description: 'Blue Tupperware water bottle, 1L, lost near library',
      category: 'Water Bottle',
      type: 'lost',
      location: { lat: 12.9965, lng: 75.3284, label: 'SDMIT Library' },
      tags: ['blue', 'plastic', 'tupperware'],
      dominantColor: 'blue',
      college: 'SDMIT Ujire',
    }, token);
    if ((r.status === 201 || r.status === 200) && (r.body._id || r.body.item?._id)) {
      itemId = r.body._id || r.body.item?._id;
      log('PASS', 'Create Lost Item', `id=${itemId}, title=QA Test Water Bottle`);
    } else {
      log('FAIL', 'Create Lost Item', `HTTP ${r.status} — ${JSON.stringify(r.body).slice(0,80)}`);
    }
  } catch(e) { log('FAIL', 'Item create error', e.message); }

  try {
    const r = await req('GET', `${BASE}/api/items`, null, token);
    if (r.status === 200 && Array.isArray(r.body)) {
      log('PASS', 'List All Items', `count=${r.body.length} items in DB`);
    } else if (r.status === 200 && r.body.items) {
      log('PASS', 'List All Items', `count=${r.body.items.length} items`);
    } else {
      log('FAIL', 'List Items', `HTTP ${r.status}`);
    }
  } catch(e) { log('FAIL', 'List items error', e.message); }

  if (itemId) {
    try {
      const r = await req('GET', `${BASE}/api/items/${itemId}`, null, token);
      if (r.status === 200 && r.body._id) {
        log('PASS', 'Get Single Item by ID', `title=${r.body.title}`);
      } else {
        log('FAIL', 'Get Item by ID', `HTTP ${r.status}`);
      }
    } catch(e) { log('FAIL', 'Get item error', e.message); }
  }

  // ══════════════════════════════════════════════
  section('7 · MATCHING ENGINE');
  // ══════════════════════════════════════════════
  // Create a "found" item that should match the lost one
  let foundItemId = '';
  try {
    const r = await req('POST', `${BASE}/api/items`, {
      title: 'Water Bottle Found',
      description: 'Blue plastic bottle found near library entrance',
      category: 'Water Bottle',
      type: 'found',
      location: { lat: 12.9966, lng: 75.3285, label: 'SDMIT Library Entrance' },
      tags: ['blue', 'plastic', 'bottle'],
      dominantColor: 'blue',
      college: 'SDMIT Ujire',
    }, token);
    if ((r.status === 201 || r.status === 200) && (r.body._id || r.body.item?._id)) {
      foundItemId = r.body._id || r.body.item?._id;
      log('PASS', 'Create Found Item (for match test)', `id=${foundItemId}`);
    } else {
      log('WARN', 'Create Found Item', `HTTP ${r.status}`);
    }
  } catch(e) { log('WARN', 'Found item create error', e.message); }

  if (itemId) {
    try {
      const r = await req('GET', `${BASE}/api/items/${itemId}/matches`, null, token);
      if (r.status === 200) {
        const matches = Array.isArray(r.body) ? r.body : (r.body.matches || []);
        log('PASS', 'Matching Engine — Get Matches', `${matches.length} match(es) found`);
        if (matches.length > 0) {
          const top = matches[0];
          log('PASS', 'Top Match Score', `score=${top.score || top.similarity || 'N/A'}, item=${top.title || top._id}`);
        }
      } else {
        log('FAIL', 'Matching Engine', `HTTP ${r.status} — ${JSON.stringify(r.body).slice(0,80)}`);
      }
    } catch(e) { log('FAIL', 'Match API error', e.message); }
  }

  // ══════════════════════════════════════════════
  section('8 · CHAT / CONVERSATIONS');
  // ══════════════════════════════════════════════
  try {
    const r = await req('GET', `${BASE}/api/conversations`, null, token);
    if (r.status === 200) {
      const convs = Array.isArray(r.body) ? r.body : (r.body.conversations || []);
      log('PASS', 'Conversations List', `${convs.length} conversation(s)`);
    } else {
      log('WARN', 'Conversations endpoint', `HTTP ${r.status}`);
    }
  } catch(e) { log('WARN', 'Conversations error', e.message); }

  // ══════════════════════════════════════════════
  section('9 · BLOCKCHAIN — Sepolia Status');
  // ══════════════════════════════════════════════
  try {
    const r = await req('GET', `${BASE}/api/blockchain/status`, null, token);
    if (r.status === 200) {
      log('PASS', 'Blockchain status endpoint', JSON.stringify(r.body).slice(0,80));
    } else {
      log('WARN', 'Blockchain status', `HTTP ${r.status} — ${JSON.stringify(r.body).slice(0,60)}`);
    }
  } catch(e) { log('WARN', 'Blockchain status error', e.message); }

  // ══════════════════════════════════════════════
  section('10 · ADMIN ENDPOINTS');
  // ══════════════════════════════════════════════
  try {
    const r = await req('GET', `${BASE}/api/admin/stats`, null, token);
    if (r.status === 200) {
      log('PASS', 'Admin stats endpoint', JSON.stringify(r.body).slice(0,80));
    } else if (r.status === 403) {
      log('WARN', 'Admin stats (403 — test user is student role, expected)', 'Role restriction working correctly');
    } else {
      log('WARN', 'Admin stats', `HTTP ${r.status}`);
    }
  } catch(e) { log('WARN', 'Admin stats error', e.message); }

  try {
    const r = await req('GET', `${BASE}/api/admin/heatmap`, null, token);
    if (r.status === 200 || r.status === 403) {
      log(r.status === 200 ? 'PASS' : 'WARN', 'Admin heatmap endpoint',
        r.status === 403 ? 'Role restriction OK (student cannot access)' : JSON.stringify(r.body).slice(0,60));
    } else {
      log('WARN', 'Admin heatmap', `HTTP ${r.status}`);
    }
  } catch(e) { log('WARN', 'Admin heatmap error', e.message); }

  // ══════════════════════════════════════════════
  section('11 · NOTIFICATIONS');
  // ══════════════════════════════════════════════
  try {
    const r = await req('GET', `${BASE}/api/notifications`, null, token);
    if (r.status === 200) {
      const notifs = Array.isArray(r.body) ? r.body : (r.body.notifications || []);
      log('PASS', 'Notifications list', `${notifs.length} notification(s)`);
    } else {
      log('WARN', 'Notifications endpoint', `HTTP ${r.status}`);
    }
  } catch(e) { log('WARN', 'Notifications error', e.message); }

  // ══════════════════════════════════════════════
  section('12 · FRONTEND REACHABILITY');
  // ══════════════════════════════════════════════
  try {
    const r = await req('GET', 'http://localhost:5173');
    if (r.status === 200) {
      log('PASS', 'Vite frontend (port 5173)', 'HTML returned — React app serving');
    } else {
      log('FAIL', 'Vite frontend', `HTTP ${r.status}`);
    }
  } catch(e) { log('FAIL', 'Vite frontend unreachable', e.message); }

  // ══════════════════════════════════════════════
  section('FINAL RESULTS SUMMARY');
  // ══════════════════════════════════════════════
  const total = pass + fail + warn;
  console.log(`\n${'─'.repeat(60)}`);
  console.log(`  Total Tests : ${total}`);
  console.log(`  ✅ PASS     : ${pass}`);
  console.log(`  ❌ FAIL     : ${fail}`);
  console.log(`  ⚠️  WARN     : ${warn}`);
  console.log(`  Score       : ${Math.round((pass/total)*100)}% (${pass}/${total})`);
  console.log('─'.repeat(60));

  // Write JSON report
  const report = {
    timestamp: new Date().toISOString(),
    summary: { total, pass, fail, warn, score: `${Math.round((pass/total)*100)}%` },
    results
  };
  fs.writeFileSync('E:\\UniRetrieve\\test_report.json', JSON.stringify(report, null, 2));
  console.log('\n📄 Full report saved → E:\\UniRetrieve\\test_report.json');
}

run().catch(console.error);
