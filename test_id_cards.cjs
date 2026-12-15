const fs = require('fs');
const path = require('path');
const Tesseract = require('tesseract.js');

async function testCard(filename) {
  const filePath = path.join(__dirname, 'test images', 'id cards', filename);
  console.log(`\n================================================================`);
  console.log(`TESTING ID CARD: ${filename}`);
  console.log(`File size: ${fs.statSync(filePath).size} bytes`);

  const fileBytes = fs.readFileSync(filePath);

  // 1. Python CV Service /classify
  try {
    const formData = new FormData();
    formData.append('image', new Blob([fileBytes]), filename);
    formData.append('filename', filename);
    
    const res = await fetch('http://localhost:5001/classify', {
      method: 'POST',
      body: formData
    });
    const cvData = await res.json();
    console.log('\n[1. CV Service Classification]:');
    console.log(JSON.stringify(cvData, null, 2));
  } catch (err) {
    console.error('[1. CV Service Classification Error]:', err.message);
  }

  // 2. Python CV Service /redact-pii
  try {
    const formData = new FormData();
    formData.append('image', new Blob([fileBytes]), filename);
    
    const res = await fetch('http://localhost:5001/redact-pii', {
      method: 'POST',
      body: formData
    });
    const piiData = await res.json();
    console.log('\n[2. CV Service PII / Face Redaction]:');
    console.log({
      success: piiData.success,
      facesRedacted: piiData.facesRedacted,
      dimensions: piiData.dimensions
    });
  } catch (err) {
    console.error('[2. CV Service PII Redaction Error]:', err.message);
  }

  // 3. Tesseract OCR Recognition (as used in server.js)
  try {
    console.log('\n[3. Tesseract.js OCR Recognition]:');
    const { data: { text, confidence } } = await Tesseract.recognize(fileBytes, 'eng');
    console.log(`OCR Overall Confidence: ${confidence}%`);
    console.log('Extracted Raw Text:');
    console.log('----------------------------------------');
    console.log(text.trim() || '(No text detected)');
    console.log('----------------------------------------');

    // Extract Keywords & USN / Student ID candidates
    const words = text.toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter(w => w.length >= 3 && !['the', 'and', 'for', 'with', 'this', 'that', 'from', 'are', 'was', 'have', 'item', 'you'].includes(w));
    const ocrKeywords = Array.from(new Set(words)).slice(0, 15);
    console.log('Derived Search Keywords:', ocrKeywords);

    // Look for alphanumeric tokens (Candidates for USN / ID / Roll Numbers)
    const idMatches = text.match(/[A-Z0-9]{4,15}/gi) || [];
    console.log('Alphanumeric Token Matches:', idMatches.slice(0, 10));
  } catch (err) {
    console.error('[3. OCR Error]:', err.message);
  }
}

async function main() {
  const cards = ['id card 1.jpg', 'id card 2.jpg', 'id card 3.jpg'];
  for (const card of cards) {
    await testCard(card);
  }
}

main().catch(console.error);
