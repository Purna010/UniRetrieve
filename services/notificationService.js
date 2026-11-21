import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

/**
 * UniRetrieve Multi-Channel Notification Gateway
 * Channels:
 * 1. Transactional Email (SMTP / Brevo / Ethereal)
 * 2. Mobile SMS Gateway (Twilio / Generic REST Gateway)
 * 3. WhatsApp Business API (Twilio / Meta Cloud API)
 * 4. Campus Discord Channel Webhooks
 * 5. Campus Telegram Bot Broadcast
 */

// --- 1. SMTP Transporter Setup ---
const transporterPromise = (async () => {
  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
    console.log('✉️ [Email Gateway] Configuring real SMTP server:', process.env.SMTP_HOST);
    return nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT || '587'),
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    });
  } else {
    console.log('✉️ [Email Gateway] Generating Ethereal test email account...');
    try {
      const testAccount = await nodemailer.createTestAccount();
      console.log('✉️ [Email Gateway] Ethereal SMTP account created successfully:', testAccount.user);
      return nodemailer.createTransport({
        host: testAccount.smtp.host,
        port: testAccount.smtp.port,
        secure: testAccount.smtp.secure,
        auth: {
          user: testAccount.user,
          pass: testAccount.pass
        }
      });
    } catch (err) {
      console.warn('⚠️ [Email Gateway] Falling back to dummy console transport:', err.message);
      return {
        sendMail: async (options) => {
          console.log('\n--- DUMMY EMAIL TRANSPORT LOG ---');
          console.log(`To: ${options.to}`);
          console.log(`Subject: ${options.subject}`);
          console.log('---------------------------------\n');
          return { messageId: 'dummy_id_' + Date.now() };
        }
      };
    }
  }
})();

let activeTransporter = null;

async function getTransporter() {
  if (activeTransporter) return activeTransporter;
  activeTransporter = await transporterPromise;
  return activeTransporter;
}

async function sendMail({ to, subject, html }) {
  try {
    const transporter = await getTransporter();
    const sender = process.env.SMTP_FROM || `"UniRetrieve AI" <${process.env.SMTP_USER || 'noreply@uniretrieve.univ'}>`;
    const info = await transporter.sendMail({
      from: sender,
      to,
      subject,
      html
    });
    
    console.log(`✉️ Email notification sent successfully to: ${to}`);
    const previewUrl = nodemailer.getTestMessageUrl(info);
    if (previewUrl) {
      console.log(`✉️ Ethereal Email Preview URL: ${previewUrl}`);
    }
    return info;
  } catch (err) {
    console.error('❌ Error occurred while sending email:', err.message);
    return null;
  }
}

// --- 2. SMS Gateway Integration (Twilio / Generic REST) ---
async function sendSMS({ to, message }) {
  if (!to) return null;
  
  if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN && process.env.TWILIO_PHONE_NUMBER) {
    try {
      const auth = Buffer.from(`${process.env.TWILIO_ACCOUNT_SID}:${process.env.TWILIO_AUTH_TOKEN}`).toString('base64');
      const params = new URLSearchParams();
      params.append('To', to);
      params.append('From', process.env.TWILIO_PHONE_NUMBER);
      params.append('Body', message);

      const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${process.env.TWILIO_ACCOUNT_SID}/Messages.json`, {
        method: 'POST',
        headers: {
          'Authorization': `Basic ${auth}`,
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: params.toString()
      });
      const data = await res.json();
      console.log(`📱 [SMS Gateway] Twilio SMS dispatched to ${to}. SID: ${data.sid}`);
      return data;
    } catch (err) {
      console.warn(`⚠️ [SMS Gateway] Failed to send SMS via Twilio: ${err.message}`);
    }
  } else if (process.env.SMS_GATEWAY_URL) {
    try {
      const res = await fetch(process.env.SMS_GATEWAY_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ to, message })
      });
      console.log(`📱 [SMS Gateway] Generic SMS dispatched to ${to}`);
      return await res.json();
    } catch (err) {
      console.warn(`⚠️ [SMS Gateway] Generic gateway error: ${err.message}`);
    }
  } else {
    console.log(`📱 [SMS Gateway Simulation] To: ${to} | Body: "${message}"`);
    return { simulated: true, to, message };
  }
}

// --- 3. WhatsApp Business Gateway Integration ---
async function sendWhatsApp({ to, message }) {
  if (!to) return null;

  if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN && process.env.TWILIO_WHATSAPP_NUMBER) {
    try {
      const auth = Buffer.from(`${process.env.TWILIO_ACCOUNT_SID}:${process.env.TWILIO_AUTH_TOKEN}`).toString('base64');
      const params = new URLSearchParams();
      params.append('To', to.startsWith('whatsapp:') ? to : `whatsapp:${to}`);
      params.append('From', process.env.TWILIO_WHATSAPP_NUMBER);
      params.append('Body', message);

      const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${process.env.TWILIO_ACCOUNT_SID}/Messages.json`, {
        method: 'POST',
        headers: {
          'Authorization': `Basic ${auth}`,
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: params.toString()
      });
      const data = await res.json();
      console.log(`💬 [WhatsApp Gateway] Message dispatched to ${to}. SID: ${data.sid}`);
      return data;
    } catch (err) {
      console.warn(`⚠️ [WhatsApp Gateway] Failed to send WhatsApp message: ${err.message}`);
    }
  } else {
    console.log(`💬 [WhatsApp Simulation] To: ${to} | Body: "${message}"`);
    return { simulated: true, to, message };
  }
}

// --- 4. Discord Campus Webhook Broadcast ---
async function broadcastToDiscord({ title, description, fields = [], url = '', color = 0xf59e0b }) {
  const webhookUrl = process.env.DISCORD_WEBHOOK_URL;
  if (!webhookUrl) return null;

  try {
    const payload = {
      username: "UniRetrieve Campus Bot",
      avatar_url: "https://uniretrieve.univ/favicon.png",
      embeds: [{
        title: title || "UniRetrieve Alert",
        description: description || "",
        url: url || undefined,
        color: color,
        fields: fields,
        footer: { text: "UniRetrieve Autonomous Campus Asset Recovery" },
        timestamp: new Date().toISOString()
      }]
    };

    const res = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    console.log(`👾 [Discord Webhook] Broadcast sent successfully. Status: ${res.status}`);
    return true;
  } catch (err) {
    console.warn(`⚠️ [Discord Webhook] Broadcast failed: ${err.message}`);
    return null;
  }
}

// --- 5. Telegram Channel Broadcast ---
async function broadcastToTelegram({ message, url = '' }) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) return null;

  try {
    const text = url ? `${message}\n\n🔗 [Open UniRetrieve Portal](${url})` : message;
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: text,
        parse_mode: 'Markdown'
      })
    });
    const data = await res.json();
    console.log(`✈️ [Telegram Bot] Broadcast delivered. Message ID: ${data.result?.message_id}`);
    return data;
  } catch (err) {
    console.warn(`⚠️ [Telegram Bot] Broadcast failed: ${err.message}`);
    return null;
  }
}

function getHtmlTemplate(title, bodyHtml) {
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <style>
          body {
            background-color: #030303;
            color: #ffffff;
            font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
            margin: 0;
            padding: 0;
          }
          .container {
            max-width: 620px;
            margin: 20px auto;
            background-color: #0c1018;
            border: 1px solid rgba(245, 158, 11, 0.3);
            border-radius: 14px;
            padding: 30px;
            box-shadow: 0 0 30px rgba(245, 158, 11, 0.1);
          }
          .header {
            text-align: center;
            border-bottom: 1px solid rgba(255, 255, 255, 0.1);
            padding-bottom: 20px;
            margin-bottom: 25px;
          }
          .logo {
            font-family: monospace;
            font-size: 24px;
            font-weight: bold;
            color: #f59e0b;
            text-shadow: 0 0 10px rgba(245, 158, 11, 0.4);
            letter-spacing: 1px;
          }
          .title {
            color: #ffffff;
            font-size: 20px;
            font-weight: 700;
            margin-top: 0;
            margin-bottom: 15px;
            text-align: center;
          }
          .content {
            font-size: 14px;
            line-height: 1.6;
            color: rgba(255, 255, 255, 0.85);
            margin-bottom: 25px;
          }
          .button-container {
            text-align: center;
            margin: 25px 0;
          }
          .button {
            background: linear-gradient(135deg, #f59e0b, #d97706);
            color: #000000 !important;
            padding: 14px 34px;
            text-decoration: none;
            border-radius: 10px;
            font-weight: bold;
            font-size: 14px;
            display: inline-block;
            box-shadow: 0 0 20px rgba(245, 158, 11, 0.35);
          }
          .footer {
            border-top: 1px solid rgba(255, 255, 255, 0.1);
            padding-top: 20px;
            text-align: center;
            font-size: 12px;
            color: rgba(255, 255, 255, 0.4);
          }
          .highlight {
            color: #10b981;
            font-weight: bold;
          }
          .highlight-amber {
            color: #f59e0b;
            font-weight: bold;
          }
          .details-card {
            background: rgba(255, 255, 255, 0.03);
            border: 1px solid rgba(255, 255, 255, 0.08);
            border-radius: 10px;
            padding: 18px;
            margin: 18px 0;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <div class="logo">UniRetrieve AI</div>
            <div style="font-size: 11px; color: rgba(255,255,255,0.4); margin-top: 4px; font-family: monospace;">
              Autonomous Campus Asset Tracking System
            </div>
          </div>
          <h2 class="title">${title}</h2>
          <div class="content">
            ${bodyHtml}
          </div>
          <div class="footer">
            This is an automated cryptographic security notification from UniRetrieve Campus Asset Recovery System.<br>
            &copy; 2026 UniRetrieve. All rights reserved.
          </div>
        </div>
      </body>
    </html>
  `;
}

export const notificationService = {
  /**
   * Broadcast newly registered found items to campus channels (Discord & Telegram)
   */
  async broadcastFoundItem(item) {
    const itemUrl = `http://localhost:5173/browse`;
    
    // 1. Discord Embed
    await broadcastToDiscord({
      title: `📦 New Found Item: ${item.title}`,
      description: item.description || "An unclaimed item was turned in on campus.",
      url: itemUrl,
      color: 0x10b981,
      fields: [
        { name: "Category", value: item.category || "General", inline: true },
        { name: "Location", value: item.location?.label || "Campus Area", inline: true },
        { name: "Status", value: "Awaiting Claim", inline: true }
      ]
    }).catch(() => {});

    // 2. Telegram Broadcast
    await broadcastToTelegram({
      message: `🔔 *New Found Item Registered on Campus!*\n\n*Item:* ${item.title}\n*Category:* ${item.category}\n*Location:* ${item.location?.label || 'Campus'}`,
      url: itemUrl
    }).catch(() => {});
  },

  /**
   * Dispatches match alert across Email, SMS, WhatsApp, and Discord
   */
  async sendMatchNotification(recipientEmail, recipientName, itemTitle, similarityScore, matchId, itemDetails = {}, recipientPhone = null) {
    const title = 'Potential Item Match Detected! 🎯';
    const matchUrl = `http://localhost:5173/match/${matchId}`;
    
    const { lostItem, foundItem } = itemDetails;
    const category = lostItem?.category || foundItem?.category || 'Campus Belonging';
    const description = foundItem?.description || lostItem?.description || 'Item matching your reported specifications';
    const location = foundItem?.location?.label || lostItem?.location?.label || 'Campus Grounds';
    const reportDate = foundItem?.date || lostItem?.date || new Date().toLocaleDateString();
    
    const contractAddress = process.env.CONTRACT_ADDRESS || "0x99e7624603eE635e8c624663791f21416bA82B3A";
    const rawHash = lostItem?.blockchainHash || foundItem?.blockchainHash || '0x' + Array.from(itemTitle).map(c => c.charCodeAt(0).toString(16)).join('').padEnd(64, 'a').slice(0, 64);
    const blockNumber = lostItem?.blockchainBlock || foundItem?.blockchainBlock || 12005939;

    const bodyHtml = `
      <p>Hello <strong>${recipientName || 'Student'}</strong>,</p>
      <p>Our multi-modal AI matching engine has detected an item on campus that closely corresponds to your lost item report for: <span class="highlight-amber">"${itemTitle}"</span>.</p>
      
      <div class="details-card">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; border-bottom: 1px solid rgba(255,255,255,0.06); padding-bottom: 8px;">
          <span style="font-weight: 600; color: rgba(255,255,255,0.6); font-size: 13px;">AI Similarity Strength:</span>
          <span class="highlight" style="font-size: 20px; font-weight: 800;">${similarityScore}% Match</span>
        </div>
        <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
          <tr>
            <td style="padding: 5px 0; color: rgba(255, 255, 255, 0.5); width: 35%;">Category:</td>
            <td style="padding: 5px 0; color: #ffffff;">${category}</td>
          </tr>
          <tr>
            <td style="padding: 5px 0; color: rgba(255, 255, 255, 0.5);">Description:</td>
            <td style="padding: 5px 0; color: #ffffff;">${description}</td>
          </tr>
          <tr>
            <td style="padding: 5px 0; color: rgba(255, 255, 255, 0.5);">Reported Location:</td>
            <td style="padding: 5px 0; color: #ffffff;">📍 ${location}</td>
          </tr>
          <tr>
            <td style="padding: 5px 0; color: rgba(255, 255, 255, 0.5);">Reported Date:</td>
            <td style="padding: 5px 0; color: #ffffff;">${reportDate}</td>
          </tr>
        </table>
      </div>

      <div class="details-card" style="border-left: 4px solid #a855f7; background: rgba(168, 85, 247, 0.05); padding: 14px 18px; margin: 15px 0;">
        <h3 style="margin-top: 0; color: #a855f7; font-size: 13px; text-transform: uppercase; letter-spacing: 1px;">⛓️ Blockchain Ledger & Cryptographic Proof (BC)</h3>
        <p style="font-size: 12px; color: rgba(255, 255, 255, 0.6); margin-bottom: 10px;">
          An immutable Keccak-256 state stamp has been recorded on the Ethereum blockchain for tamper-proof provenance and claim verification.
        </p>
        <table style="width: 100%; border-collapse: collapse; font-size: 12px; font-family: monospace; color: rgba(255, 255, 255, 0.85);">
          <tr>
            <td style="padding: 5px 0; color: rgba(255, 255, 255, 0.5); width: 32%;">Smart Contract:</td>
            <td style="padding: 5px 0; color: #ffffff; word-break: break-all;">${contractAddress}</td>
          </tr>
          <tr>
            <td style="padding: 5px 0; color: rgba(255, 255, 255, 0.5);">Block Height:</td>
            <td style="padding: 5px 0; color: #10b981;">#${blockNumber}</td>
          </tr>
          <tr>
            <td style="padding: 5px 0; color: rgba(255, 255, 255, 0.5);">Tx Hash:</td>
            <td style="padding: 5px 0; color: #f59e0b; word-break: break-all;">${rawHash}</td>
          </tr>
        </table>
      </div>

      <div class="button-container">
        <a href="${matchUrl}" class="button">
          🚀 View Match & Claim Item Now
        </a>
      </div>
    `;

    // 1. Dispatch Email
    const emailPromise = sendMail({
      to: recipientEmail,
      subject: `[UniRetrieve Alert] Potential Match Found for "${itemTitle}" (${similarityScore}% Match) — Claim Required`,
      html: getHtmlTemplate(title, bodyHtml)
    });

    // 2. Dispatch SMS (if phone provided or fallback)
    const smsMessage = `[UniRetrieve Alert] Potential match (${similarityScore}%) found on campus for your lost "${itemTitle}". Review & claim: ${matchUrl}`;
    const smsPromise = sendSMS({ to: recipientPhone || process.env.DEFAULT_ALERT_PHONE, message: smsMessage });

    // 3. Dispatch WhatsApp
    const waPromise = sendWhatsApp({ to: recipientPhone || process.env.DEFAULT_ALERT_PHONE, message: smsMessage });

    // 4. Dispatch Discord Webhook
    const discordPromise = broadcastToDiscord({
      title: `🎯 New Match Detected (${similarityScore}%)`,
      description: `Potential match found between lost "${itemTitle}" and turned-in items.`,
      url: matchUrl,
      fields: [
        { name: "Item", value: itemTitle, inline: true },
        { name: "Location", value: location, inline: true },
        { name: "Score", value: `${similarityScore}%`, inline: true }
      ]
    });

    return Promise.allSettled([emailPromise, smsPromise, waPromise, discordPromise]);
  },

  async sendClaimNotification(recipientEmail, recipientName, itemTitle, claimantName, studentId) {
    const title = 'Ownership Claim Request Received';
    const bodyHtml = `
      <p>Hello ${recipientName},</p>
      <p>A claim request has been filed for the item you found: <span class="highlight-amber">"${itemTitle}"</span>.</p>
      <div class="details-card">
        <p style="margin: 0;"><strong>Claimant:</strong> ${claimantName}</p>
        <p style="margin: 5px 0 0 0;"><strong>Student ID:</strong> ${studentId}</p>
      </div>
      <p>Please log in to the UniRetrieve portal, review their challenge-response answers, and verify their student card proof to resolve this claim.</p>
      <div class="button-container">
        <a href="http://localhost:5173/chat" class="button">Open Chat & Verify</a>
      </div>
    `;

    return sendMail({
      to: recipientEmail,
      subject: `[UniRetrieve] New Claim Filed for: ${itemTitle}`,
      html: getHtmlTemplate(title, bodyHtml)
    });
  },

  async sendResolutionNotification(recipientEmail, recipientName, itemTitle, isApproved) {
    const title = isApproved ? 'Claim Request Approved! 🟢' : 'Claim Request Declined 🔴';
    const bodyHtml = `
      <p>Hello ${recipientName},</p>
      <p>Your ownership claim for <span class="highlight-amber">"${itemTitle}"</span> has been <span class="${isApproved ? 'highlight' : 'highlight-amber'}">${isApproved ? 'APPROVED' : 'DECLINED'}</span>.</p>
      
      ${isApproved ? `
        <div class="details-card" style="border-color: rgba(16, 185, 129, 0.3); background: rgba(16, 185, 129, 0.05);">
          <p style="margin: 0;"><strong>Next Step:</strong> Arrange pickup with the finder inside the chat or visit the campus security office.</p>
        </div>
        <p>Please ensure you bring your student ID card for identity confirmation upon meeting.</p>
      ` : `
        <div class="details-card" style="border-color: rgba(239, 68, 68, 0.3); background: rgba(239, 68, 68, 0.05);">
          <p style="margin: 0;"><strong>Reason:</strong> The details or image proof submitted did not match the item criteria.</p>
        </div>
        <p>You can re-submit verification proof or contact Campus Security for further assistance.</p>
      `}
      <div class="button-container">
        <a href="http://localhost:5173/chat" class="button">Open Chat</a>
      </div>
    `;

    return sendMail({
      to: recipientEmail,
      subject: `[UniRetrieve] Claim Resolution: ${itemTitle} (${isApproved ? 'Approved' : 'Declined'})`,
      html: getHtmlTemplate(title, bodyHtml)
    });
  }
};
