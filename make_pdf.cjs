const puppeteer = require('puppeteer-core');
const path = require('path');
const fs = require('fs');

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

async function generatePdf() {
  console.log('🚀 Starting PDF generation via Chrome...');
  
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-web-security']
  });

  const page = await browser.newPage();
  const htmlPath = path.resolve(__dirname, 'UniRetrieve_Technical_Architecture_and_Component_Guide.html');
  const fileUrl = 'file:///' + htmlPath.replace(/\\/g, '/');
  
  console.log('Loading HTML:', fileUrl);
  await page.goto(fileUrl, { waitUntil: 'networkidle0' });

  const pdfPath = path.resolve(__dirname, 'UniRetrieve_Technical_Architecture_and_Component_Guide.pdf');
  
  await page.pdf({
    path: pdfPath,
    format: 'A4',
    printBackground: true,
    margin: {
      top: '10mm',
      bottom: '10mm',
      left: '10mm',
      right: '10mm'
    }
  });

  await browser.close();
  console.log('✨ SUCCESS: PDF generated at: ' + pdfPath);
  console.log('📊 File size:', fs.statSync(pdfPath).size, 'bytes');
}

generatePdf().catch(err => {
  console.error('❌ PDF generation failed:', err);
  process.exit(1);
});
