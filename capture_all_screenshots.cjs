const puppeteer = require('puppeteer-core');
const path = require('path');
const fs = require('fs');

const SS_DIR = path.join(__dirname, 'ss');
if (!fs.existsSync(SS_DIR)) {
  fs.mkdirSync(SS_DIR, { recursive: true });
}

// Clean up previous temporary test files if any
['test_browse.png', 'test_report.png'].forEach(f => {
  const p = path.join(__dirname, f);
  if (fs.existsSync(p)) fs.unlinkSync(p);
});

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

async function run() {
  console.log('🚀 Launching Chrome for UniRetrieve high-visibility screenshot capture...');
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    defaultViewport: { width: 1440, height: 1080, deviceScaleFactor: 1.5 },
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-web-security']
  });

  const page = await browser.newPage();

  async function take(filename, fullPage = false) {
    const filePath = path.join(SS_DIR, filename);
    await page.screenshot({ path: filePath, fullPage });
    console.log(`📸 Saved: ${filename}`);
  }

  try {
    // -------------------------------------------------------------
    // 1. AUTHENTICATION & INSTITUTIONAL SSO
    // -------------------------------------------------------------
    console.log('\n--- 1. Capturing Auth & SSO Screens ---');
    await page.goto('http://localhost:5173', { waitUntil: 'networkidle0' });
    await page.evaluate(() => localStorage.clear());
    await page.reload({ waitUntil: 'networkidle0' });
    await sleep(1000);

    // 01: Login Screen
    await take('01_Auth_Login.png');

    // 02: Register Screen
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const regBtn = btns.find(b => b.innerText.trim() === 'Register');
      if (regBtn) regBtn.click();
    });
    await sleep(600);
    await take('02_Auth_SignUp_Register.png');

    // 03: Dev Mode Screen
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const devBtn = btns.find(b => b.innerText.trim() === 'Dev Mode');
      if (devBtn) devBtn.click();
    });
    await sleep(600);
    await take('03_Auth_Dev_Mode_Roles.png');

    // 04: SSO Option on Login tab
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const loginBtn = btns.find(b => b.innerText.trim() === 'Sign In');
      if (loginBtn) loginBtn.click();
    });
    await sleep(600);
    await take('04_Auth_ERP_SSO_Option.png');

    // -------------------------------------------------------------
    // 2. LOG IN AS ADMIN FOR FULL ACCESS
    // -------------------------------------------------------------
    console.log('\n--- 2. Logging in as Admin User ---');
    await page.evaluate(() => {
      localStorage.setItem('uniretrieve_user', JSON.stringify({
        id: 'admin_1',
        name: 'Swaroop Gudigar',
        email: 'swaroop@univ.edu',
        studentId: 'ADMIN001',
        role: 'admin',
        department: 'Campus Security',
        year: 'Staff'
      }));
      localStorage.setItem('uniretrieve_token', 'mock_jwt_token_admin');
    });

    // -------------------------------------------------------------
    // 3. HOME & LANDING
    // -------------------------------------------------------------
    console.log('\n--- 3. Capturing Home Page Screens ---');
    await page.goto('http://localhost:5173/', { waitUntil: 'networkidle0' });
    await sleep(1200);
    await take('05_Home_Hero_Section.png');
    await take('06_Home_Full_Page.png', true);

    // -------------------------------------------------------------
    // 4. BROWSE ITEMS (All 10 realistic reports with local photos)
    // -------------------------------------------------------------
    console.log('\n--- 4. Capturing Browse Items Screens ---');
    await page.goto('http://localhost:5173/items', { waitUntil: 'networkidle0' });
    await sleep(1500);
    await take('07_Browse_Items_All.png');

    // Filter by Lost
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const lostBtn = btns.find(b => b.innerText.trim() === 'Lost');
      if (lostBtn) lostBtn.click();
    });
    await sleep(600);
    await take('08_Browse_Items_Filtered_Lost.png');

    // Filter by Found
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const foundBtn = btns.find(b => b.innerText.trim() === 'Found');
      if (foundBtn) foundBtn.click();
    });
    await sleep(600);
    await take('09_Browse_Items_Filtered_Found.png');

    // Filter by Category: Electronics
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const allBtn = btns.find(b => b.innerText.trim() === 'All');
      if (allBtn) allBtn.click();
      const catSelect = document.querySelector('select');
      if (catSelect) {
        catSelect.value = 'Electronics';
        catSelect.dispatchEvent(new Event('change', { bubbles: true }));
      }
    });
    await sleep(600);
    await take('10_Browse_Items_Category_Electronics.png');

    // -------------------------------------------------------------
    // 5. REPORT ITEM, LOCATION PICKER & 7 RECENT REPORTS
    // -------------------------------------------------------------
    console.log('\n--- 5. Capturing Report Item & Location Picker Screens ---');
    await page.goto('http://localhost:5173/report', { waitUntil: 'networkidle0' });
    await sleep(1500);
    await take('11_Report_Item_Blank_Form.png');

    // Toggle to "Found" item
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const foundBtn = btns.find(b => b.innerText.trim().includes('Found'));
      if (foundBtn) foundBtn.click();
    });
    await sleep(600);
    await take('12_Report_Item_Type_Toggle_Found.png');

    // Click on Leaflet Location Picker map to drop a pin
    await page.evaluate(() => {
      const mapEl = document.querySelector('.leaflet-container');
      if (mapEl) {
        const rect = mapEl.getBoundingClientRect();
        const evt = new MouseEvent('click', {
          clientX: rect.left + rect.width * 0.5,
          clientY: rect.top + rect.height * 0.5,
          bubbles: true
        });
        mapEl.dispatchEvent(evt);
      }
    });
    await sleep(1500);
    await take('13_Report_Item_Location_Selection_Map.png');

    // Fill form details with real item and mock AI image classification
    await page.evaluate(() => {
      const titleInput = document.getElementById('item-title');
      if (titleInput) {
        titleInput.value = 'HP Pavilion Laptop — Silver (Core i7)';
        titleInput.dispatchEvent(new Event('input', { bubbles: true }));
      }
      const descInput = document.querySelector('textarea');
      if (descInput) {
        descInput.value = 'Found a silver HP Pavilion laptop left on desk #14 in Central Library 2nd floor reading hall with charging cable.';
        descInput.dispatchEvent(new Event('input', { bubbles: true }));
      }
      const dateInput = document.getElementById('item-datetime');
      if (dateInput) {
        dateInput.value = '2025-04-10T14:30';
        dateInput.dispatchEvent(new Event('change', { bubbles: true }));
      }
      const catSelect = document.getElementById('item-category');
      if (catSelect) {
        catSelect.value = 'Electronics';
        catSelect.dispatchEvent(new Event('change', { bubbles: true }));
      }
    });
    await sleep(800);
    await take('14_Report_Item_Filled_Details.png');

    // 15: Full Page of Report Item including the 7 recent reports grid!
    await take('15_Report_Page_With_7_Recent_Reports.png', true);

    // -------------------------------------------------------------
    // 6. SUCCESS OVERLAY NOTIFICATION
    // -------------------------------------------------------------
    console.log('\n--- 6. Capturing Success Notification Overlay ---');
    await page.evaluate(() => {
      const successDiv = document.createElement('div');
      successDiv.id = 'manual-success-overlay';
      successDiv.innerHTML = `
        <div class="fixed inset-0 z-[9999] flex items-center justify-center bg-black/90 backdrop-blur-md p-6 animate-fade-in">
          <div class="glass-panel border-amber-500/50 bg-[#0f172a]/95 max-w-sm w-full p-10 text-center relative overflow-hidden shadow-[0_0_60px_rgba(245,158,11,0.35)]">
            <div class="absolute -top-10 -left-10 w-32 h-32 bg-amber-500/20 blur-[50px] rounded-full"></div>
            <div class="absolute -bottom-10 -right-10 w-32 h-32 bg-amber-500/10 blur-[50px] rounded-full"></div>
            <div class="relative mb-6 flex justify-center">
              <div class="w-20 h-20 rounded-full bg-amber-500/15 border-2 border-amber-500 flex items-center justify-center relative shadow-[0_0_20px_rgba(245,158,11,0.4)]">
                <svg class="w-10 h-10 text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
                </svg>
                <div class="absolute inset-0 rounded-full border-2 border-amber-500/40 animate-ping"></div>
              </div>
            </div>
            <h2 class="text-2xl font-bold text-white mb-2 text-glow-amber">Success!</h2>
            <p class="text-slate-300 text-sm leading-relaxed mb-4">
              Your report for "HP Pavilion Laptop" has been registered and indexed into campus recovery engine.
            </p>
            <div class="h-1 bg-gradient-to-r from-amber-400 to-amber-600 w-full rounded"></div>
          </div>
        </div>
      `;
      document.body.appendChild(successDiv);
    });
    await sleep(800);
    await take('16_Report_Success_Overlay_Notification.png');

    await page.evaluate(() => {
      const el = document.getElementById('manual-success-overlay');
      if (el) el.remove();
    });

    // -------------------------------------------------------------
    // 7. MATCH RESULT PAGE & VERIFICATION
    // -------------------------------------------------------------
    console.log('\n--- 7. Capturing AI Match Result & Verification Screens ---');
    await page.goto('http://localhost:5173/match/m1', { waitUntil: 'networkidle0' });
    await sleep(1500);
    await take('17_Match_Result_94_Percent_Score.png');
    await take('18_Match_Result_Full_Comparison.png', true);

    // Scroll to verification section
    await page.evaluate(() => {
      window.scrollTo(0, document.body.scrollHeight * 0.6);
    });
    await sleep(600);
    await take('19_Match_Ownership_Verification_Section.png');

    // -------------------------------------------------------------
    // 8. REAL-TIME CHAT
    // -------------------------------------------------------------
    console.log('\n--- 8. Capturing Real-time Chat Screens ---');
    await page.goto('http://localhost:5173/chat/conv1', { waitUntil: 'networkidle0' });
    await sleep(1200);
    await take('20_Realtime_Chat_Active_Thread.png');

    await page.goto('http://localhost:5173/chat', { waitUntil: 'networkidle0' });
    await sleep(1000);
    await take('21_Realtime_Chat_Conversations_Overview.png');

    // -------------------------------------------------------------
    // 9. ADMIN DASHBOARD & CAMPUS HEATMAP VIEW
    // -------------------------------------------------------------
    console.log('\n--- 9. Capturing Admin Dashboard & Campus Map Views ---');
    await page.goto('http://localhost:5173/admin', { waitUntil: 'networkidle0' });
    await sleep(2000);
    await take('22_Admin_Dashboard_Analytics.png');
    await take('23_Admin_Dashboard_Full_Page.png', true);

    // Focus on Campus Heatmap Widget
    await page.evaluate(() => {
      const map = document.querySelector('.leaflet-container');
      if (map) {
        map.scrollIntoView({ behavior: 'instant', block: 'center' });
      }
    });
    await sleep(1200);
    await take('24_Admin_Campus_Hotspot_Heatmap_View.png');

    // Switch to Disputes Tab
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const disputeBtn = btns.find(b => b.innerText.includes('Claims & Disputes'));
      if (disputeBtn) disputeBtn.click();
    });
    await sleep(1000);
    await take('25_Admin_Claims_Disputes_Portal.png');

    // -------------------------------------------------------------
    // 10. MY ITEMS PAGE
    // -------------------------------------------------------------
    console.log('\n--- 10. Capturing My Items Dashboard ---');
    await page.goto('http://localhost:5173/my-items', { waitUntil: 'networkidle0' });
    await sleep(1200);
    await take('26_My_Items_Page.png');

    // -------------------------------------------------------------
    // 11. NOTIFICATIONS DROPDOWN OVERLAY
    // -------------------------------------------------------------
    console.log('\n--- 11. Capturing Notification Overlay Dropdown ---');
    await page.goto('http://localhost:5173/', { waitUntil: 'networkidle0' });
    await sleep(1000);
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const notifBtn = btns.find(b => b.innerHTML.includes('svg') && (b.innerText.match(/\d+/) || b.className.includes('relative')));
      if (notifBtn) {
        notifBtn.click();
      } else {
        const bells = document.querySelectorAll('button');
        for (let b of bells) {
          if (b.querySelector('svg path[d*="15 17h5l-1.405-1.405"]') || b.querySelector('svg')) {
            b.click();
            break;
          }
        }
      }
    });
    await sleep(800);
    await take('27_Notifications_Dropdown_Overlay.png');

    console.log('\n✨ All 27 enhanced high-contrast screenshots captured successfully into: ' + SS_DIR);
  } catch (err) {
    console.error('❌ Error during screenshot capture:', err);
  } finally {
    await browser.close();
  }
}

run();
