const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 5656;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));

const DATA_FILE = path.join(__dirname, 'bookings.json');
const CONFIG_FILE = path.join(__dirname, 'config.json');

// Initial defaults
let systemConfig = {
  businessName: 'Jeep Safari Mankulam',
  upiId: 'sinoprince366@okhdfcbank',
  gstRate: 18, // percentage
  adminPassword: 'admin123', // Admin authentication password
  telegramBotToken: '',
  telegramChatId: '',
  adminPhone: '+91 9497178403',
  twilioAccountSid: process.env.TWILIO_ACCOUNT_SID || '',
  twilioAuthToken: process.env.TWILIO_AUTH_TOKEN || '',
  twilioWhatsAppNumber: process.env.TWILIO_WA_NUMBER || 'whatsapp:+14155238886',
  metaInstagramAccessToken: process.env.META_INSTA_TOKEN || '',
  metaInstagramPageId: process.env.META_INSTA_PAGE_ID || '',
  instagramBotEnabled: true,
  whatsappBotEnabled: true,
  notifyMethod: 'telegram' // 'telegram', 'whatsapp', 'webhook', or 'simulated'
};

if (fs.existsSync(CONFIG_FILE)) {
  try {
    systemConfig = { ...systemConfig, ...JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf8')) };
  } catch (err) {
    console.error('Error loading config:', err);
  }
}

let bookings = [];
if (fs.existsSync(DATA_FILE)) {
  try {
    bookings = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  } catch (err) {
    console.error('Error loading bookings:', err);
  }
}

function saveData() {
  fs.writeFileSync(DATA_FILE, JSON.stringify(bookings, null, 2));
}

function saveConfig() {
  fs.writeFileSync(CONFIG_FILE, JSON.stringify(systemConfig, null, 2));
}

const { default: makeWASocket, useMultiFileAuthState, DisconnectReason } = require('@whiskeysockets/baileys');
const qrcodeTerminal = require('qrcode-terminal');
const QRCodeNode = require('qrcode');

let waSocket = null;
let qrCodeDataURL = null;
let waConnectionStatus = 'Disconnected';

// Initialize Baileys WhatsApp Socket Session
async function connectToWhatsApp() {
  try {
    const { state, saveCreds } = await useMultiFileAuthState('baileys_auth_info');
    waSocket = makeWASocket({
      auth: state,
      printQRInTerminal: false
    });

    waSocket.ev.on('creds.update', saveCreds);

    waSocket.ev.on('connection.update', async (update) => {
      const { connection, lastDisconnect, qr } = update;
      if (qr) {
        waConnectionStatus = 'QR_READY';
        try {
          qrCodeDataURL = await QRCodeNode.toDataURL(qr);
        } catch (e) {
          console.error('Error generating QR DataURL:', e);
        }
        console.log('\n=============================================');
        console.log('📱 WHATSAPP PAIRING QR CODE GENERATED & READY FOR BROWSER DISPLAY');
        qrcodeTerminal.generate(qr, { small: true });
        console.log('=============================================\n');
      }

      if (connection === 'close') {
        const shouldReconnect = lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut;
        waConnectionStatus = 'Disconnected';
        qrCodeDataURL = null;
        console.log('⚠️ WhatsApp connection closed. Reconnecting:', shouldReconnect);
        if (shouldReconnect) {
          setTimeout(connectToWhatsApp, 3000);
        }
      } else if (connection === 'open') {
        waConnectionStatus = 'Connected';
        qrCodeDataURL = null;
        console.log('\n🎉 WHATSAPP BOT CONNECTED SUCCESSFULLY! Linked to WhatsApp Web Protocol Engine.\n');
      }
    });

    // Auto-reply to incoming customer WhatsApp messages
    // Customer Conversational Sessions Store
    const userSessions = {};
    const followupQueue = [];

    // Check 7-Day Automated Followup Dispatcher every 60 seconds
    setInterval(async () => {
      if (!waSocket || waConnectionStatus !== 'Connected') return;
      const now = Date.now();
      for (let i = followupQueue.length - 1; i >= 0; i--) {
        const item = followupQueue[i];
        if (now >= item.sendAt) {
          try {
            const followupText = `🌿 *Hello from Jeep Safari Mankulam!* 🌿\n\n` +
              `Hope you are planning your trip to Mankulam & Munnar soon! 🚙\n` +
              `We have special off-road slots open for your group.\n\n` +
              `📍 *Selected Package:* ${item.packageChoice}\n` +
              `👥 *Group Size:* ${item.guests} Members\n\n` +
              `Would you like to confirm your safari permit date or get custom arrangements? Reply back to chat directly with our team! 🌲`;
            await waSocket.sendMessage(item.senderPhone, { text: followupText });
            console.log(`⏰ 7-Day Auto Follow-up sent to ${item.senderPhone}`);
          } catch (e) {
            console.error('Error sending 7-day follow-up:', e);
          }
          followupQueue.splice(i, 1);
        }
      }
    }, 60000);

    waSocket.ev.on('messages.upsert', async (m) => {
      if (m.type === 'notify') {
        for (const msg of m.messages) {
          if (!msg.key.fromMe && msg.message) {
            const senderPhone = msg.key.remoteJid;
            const text = (msg.message.conversation || msg.message.extendedTextMessage?.text || '').trim();
            console.log(`📩 Incoming Customer Message from ${senderPhone}: "${text}"`);

            if (systemConfig.whatsappBotEnabled) {
              const cleanText = text.toLowerCase();
              let replyText = '';

              if (!userSessions[senderPhone]) {
                userSessions[senderPhone] = { step: 'IDLE' };
              }
              const session = userSessions[senderPhone];

              // Handle Reset / Menu command
              if (cleanText === '0' || cleanText === 'menu' || cleanText === 'reset') {
                session.step = 'IDLE';
              }

              if (session.step === 'IDLE') {
                if (['1', '2', '3', '4', '5', '6'].includes(cleanText)) {
                  const pkgNames = {
                    '1': 'Half Day Off-Road Safari (₹3,100)',
                    '2': 'Full Day Off-Road Expedition (₹6,000)',
                    '3': 'Munnar Sightseeing Tour (₹6,000)',
                    '4': '1N/2D Jungle Resort Stay & Safari (₹13,500)',
                    '5': '2N/3D Premium Residency & Dual Safari (₹30,000)',
                    '6': 'Talk to Human Manager / Custom Booking Enquiry'
                  };
                  session.packageChoice = pkgNames[cleanText];
                  session.step = 'AWAITING_GUESTS';

                  replyText = `✅ *Selected:* ${session.packageChoice}\n\n` +
                    `📝 *Step 1 of 4:* How many members/guests are traveling in your group?\n` +
                    `*(Reply with total count, e.g. 4, 7, 10)*`;
                } else {
                  replyText = `🌿 *WELCOME TO JEEP SAFARI MANKULAM!* 🌿\n\n` +
                    `Please select an option by replying with a number (*1 to 6*):\n\n` +
                    `1️⃣ *Half Day Off-Road Safari* (₹3,100 / Jeep)\n` +
                    `2️⃣ *Full Day Off-Road Expedition* (₹6,000 / Jeep)\n` +
                    `3️⃣ *Munnar Sightseeing Tour* (₹6,000 / Jeep)\n` +
                    `4️⃣ *1N/2D Jungle Resort Stay & Safari* (₹13,500)\n` +
                    `5️⃣ *2N/3D Premium Residency & Dual Safari* (₹30,000)\n` +
                    `6️⃣ 👤 *Talk to Human Manager / Custom Enquiry*\n\n` +
                    `💬 *Reply 1, 2, 3, 4, 5, or 6 to proceed!*`;
                }
              } else if (session.step === 'AWAITING_GUESTS') {
                session.guests = text;
                session.step = 'AWAITING_ARRIVAL';

                replyText = `👍 *Group Members:* ${session.guests}\n\n` +
                  `⏱️ *Step 2 of 4:* What is your expected arrival date & time at Mankulam / Munnar?\n` +
                  `*(e.g. Tomorrow 10 AM, 15th Sept Morning)*`;
              } else if (session.step === 'AWAITING_ARRIVAL') {
                session.arrivalTime = text;
                session.step = 'AWAITING_SIM';

                replyText = `📍 *Expected Arrival:* ${session.arrivalTime}\n\n` +
                  `📱 *Step 3 of 4:* Which mobile SIM card network are you using?\n` +
                  `*(Network coverage varies in forest trails)*\n\n` +
                  `Reply with your provider:\n` +
                  `• *Jio*\n` +
                  `• *Airtel*\n` +
                  `• *BSNL*\n` +
                  `• *Vi (Vodafone Idea)*`;
              } else if (session.step === 'AWAITING_SIM') {
                session.simProvider = text;
                session.step = 'AWAITING_BUDGET';

                replyText = `📶 *Mobile Network:* ${session.simProvider}\n\n` +
                  `💰 *Step 4 of 4:* What is your estimated total budget range for this trip?\n` +
                  `*(e.g. ₹5,000, ₹15,000, Flexible)*`;
              } else if (session.step === 'AWAITING_BUDGET') {
                session.budget = text;
                session.step = 'COMPLETED';

                // Save collected client lead automatically into bookings database
                const cleanPhone = senderPhone.replace('@s.whatsapp.net', '').replace('@lid', '');
                const newBooking = {
                  id: 'SAF-' + Math.floor(100000 + Math.random() * 900000),
                  name: `WhatsApp Lead (${cleanPhone})`,
                  phone: cleanPhone,
                  package: session.packageChoice,
                  date: session.arrivalTime || new Date().toISOString().split('T')[0],
                  amount: 3658,
                  guests: session.guests || '1',
                  simProvider: session.simProvider || 'N/A',
                  budget: session.budget || 'N/A',
                  status: 'Pending',
                  createdAt: new Date().toISOString()
                };
                bookings.unshift(newBooking);
                saveBookings(bookings);
                console.log(`💾 Saved new WhatsApp client lead ${newBooking.id} to database!`);

                // Schedule 7-Day Followup (7 * 24 * 60 * 60 * 1000 ms)
                const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;
                followupQueue.push({
                  senderPhone,
                  packageChoice: session.packageChoice,
                  guests: session.guests,
                  sendAt: Date.now() + sevenDaysMs
                });

                replyText = `🎉 *THANK YOU FOR PROVIDING YOUR DETAILS!* 🎉\n\n` +
                  `📋 *YOUR SAFARI ENQUIRY SUMMARY:*\n` +
                  `═════════════════════════\n` +
                  `🚙 *Package:* ${session.packageChoice}\n` +
                  `👥 *Guests:* ${session.guests}\n` +
                  `⏱️ *Arrival:* ${session.arrivalTime}\n` +
                  `📱 *SIM Provider:* ${session.simProvider}\n` +
                  `💰 *Estimated Budget:* ${session.budget}\n` +
                  `═════════════════════════\n\n` +
                  ` Our Executive Safari Manager has received your details and will assign your off-road Jeep & driver shortly.\n\n` +
                  `💳 *GPay / UPI Payment:* sinoprince366@okhdfcbank\n` +
                  `🌐 *Book Instantly Online:* https://mankulam.online\n\n` +
                  `📲 *Reply 0 anytime to restart menu.*`;

                // Reset session for future interactions
                session.step = 'IDLE';
              }

              try {
                await waSocket.sendMessage(senderPhone, { text: replyText });
                console.log(`✅ Multi-step Bot reply sent to ${senderPhone}`);
              } catch (e) {
                console.error('Error sending auto-reply:', e);
              }
            }
          }
        }
      }
    });

  } catch (err) {
    console.error('Failed to initialize Baileys WhatsApp Engine:', err);
  }
}

connectToWhatsApp();

// Bot Auto-Responder Engine for WhatsApp & Instagram DMs (Supports Live Twilio & Meta Graph API)
async function triggerBotResponders(booking) {
  const waReply = `Hello ${booking.customerName}! 🌿\n\n` +
    `Thank you for booking with *Jeep Safari Mankulam*!\n` +
    `📌 *Booking ID:* ${booking.id}\n` +
    `🚙 *Package:* ${booking.packageTitle}\n` +
    `👥 *Guests:* ${booking.guests} Member(s)\n` +
    `📅 *Date:* ${booking.bookingDate}\n` +
    `💰 *Total Amount (inc GST):* ₹${booking.totalAmount.toLocaleString('en-IN')}\n\n` +
    `Your GPay / UPI payment payload has been initialized to *${booking.upiId}*. Our team will contact you at ${booking.phone} shortly.`;

  if (systemConfig.whatsappBotEnabled) {
    console.log('\n---------------------------------------------');
    console.log('[AUTO-BOT] WHATSAPP CUSTOMER RESPONSE INITIATED:');
    console.log(waReply);

    // Direct Baileys WhatsApp Engine Dispatch to Customer Phone Number
    if (waSocket && waConnectionStatus === 'Connected') {
      try {
        const cleanPhone = booking.phone.replace(/[^0-9]/g, '');
        const jid = `${cleanPhone}@s.whatsapp.net`;
        await waSocket.sendMessage(jid, { text: waReply });
        console.log(`🎉 LIVE BAILEYS WHATSAPP BOT SENT MESSAGE DIRECTLY TO ${cleanPhone}!`);
      } catch (err) {
        console.error('⚠️ Baileys WhatsApp Dispatch Error:', err.message);
      }
    }

    // Live Twilio WhatsApp API Dispatch if SID & AuthToken configured
    if (systemConfig.twilioAccountSid && systemConfig.twilioAuthToken) {
      try {
        const twilioUrl = `https://api.twilio.com/2010-04-01/Accounts/${systemConfig.twilioAccountSid}/Messages.json`;
        const authHeader = 'Basic ' + Buffer.from(`${systemConfig.twilioAccountSid}:${systemConfig.twilioAuthToken}`).toString('base64');
        const cleanPhone = booking.phone.replace(/[^0-9]/g, '');

        await fetch(twilioUrl, {
          method: 'POST',
          headers: {
            'Authorization': authHeader,
            'Content-Type': 'application/x-www-form-urlencoded'
          },
          body: new URLSearchParams({
            From: systemConfig.twilioWhatsAppNumber || 'whatsapp:+14155238886',
            To: `whatsapp:+${cleanPhone}`,
            Body: waReply
          })
        });
        console.log('✅ LIVE TWILIO WHATSAPP MESSAGE DISPATCHED TO CUSTOMER PHONE!');
      } catch (err) {
        console.error('⚠️ Twilio WhatsApp API Error:', err.message);
      }
    } else {
      console.log('💡 (Twilio API credentials empty - running in instant web sandbox mode)');
    }
    console.log('---------------------------------------------\n');
  }

  if (systemConfig.instagramBotEnabled && booking.instagramId && booking.instagramId !== 'N/A') {
    const instaReply = `Hey ${booking.customerName}! 👋 Thanks for reaching out to @jeepsafarimankulam. Your expedition booking (${booking.id}) for ${booking.packageTitle} on ${booking.bookingDate} is received! We look forward to hosting you in Mankulam! 🌲🚙`;

    console.log('\n---------------------------------------------');
    console.log('[AUTO-BOT] INSTAGRAM AUTOMATED DM INITIATED TO ' + booking.instagramId);
    console.log(instaReply);

    // Live Meta Instagram Graph API DM Dispatch if Access Token configured
    if (systemConfig.metaInstagramAccessToken && systemConfig.metaInstagramPageId) {
      try {
        const instaUrl = `https://graph.facebook.com/v18.0/${systemConfig.metaInstagramPageId}/messages`;
        await fetch(instaUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            recipient: { username: booking.instagramId.replace('@', '') },
            message: { text: instaReply },
            access_token: systemConfig.metaInstagramAccessToken
          })
        });
        console.log('✅ LIVE META GRAPH API INSTAGRAM DM DISPATCHED TO CUSTOMER!');
      } catch (err) {
        console.error('⚠️ Meta Instagram API Error:', err.message);
      }
    } else {
      console.log('💡 (Meta Instagram Token empty - running in instant web sandbox mode)');
    }
    console.log('---------------------------------------------\n');
  }
}

// Function to trigger automated alert notifications to Admin
async function sendAdminNotification(booking) {
  const alertText = `🚨 *NEW SAFARI BOOKING RECEIVED!* 🚨\n\n` +
    `📌 *Booking ID:* ${booking.id}\n` +
    `👤 *Customer Name:* ${booking.customerName}\n` +
    `📱 *Phone:* ${booking.phone}\n` +
    `💬 *WhatsApp:* ${booking.whatsapp}\n` +
    `📸 *Instagram:* ${booking.instagramId || 'N/A'}\n` +
    `🦁 *Package:* ${booking.packageTitle}\n` +
    `📅 *Safari Date:* ${booking.bookingDate}\n` +
    `👥 *Guests:* ${booking.guests} Person(s)\n` +
    `💰 *Subtotal:* ₹${booking.subtotal.toLocaleString('en-IN')}\n` +
    `🏷️ *GST (${booking.gstRate}%):* ₹${booking.gstAmount.toLocaleString('en-IN')}\n` +
    `💳 *TOTAL PAID/DUE:* ₹${booking.totalAmount.toLocaleString('en-IN')}\n` +
    `🔁 *Payment Mode:* GPay / UPI (${booking.upiId})\n` +
    `⚡ *Status:* ${booking.status.toUpperCase()}\n` +
    `⏰ *Timestamp:* ${new Date(booking.createdAt).toLocaleString('en-IN')}`;

  console.log('\n=============================================');
  console.log('[AUTOMATED ADMIN ALERT GENERATED]');
  console.log(alertText);
  console.log('=============================================\n');

  // Send real Telegram notification if configured
  if (systemConfig.telegramBotToken && systemConfig.telegramChatId) {
    try {
      const telegramUrl = `https://api.telegram.org/bot${systemConfig.telegramBotToken}/sendMessage`;
      await fetch(telegramUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: systemConfig.telegramChatId,
          text: alertText,
          parse_mode: 'Markdown'
        })
      });
      console.log('✅ Telegram Notification sent successfully to Admin!');
    } catch (err) {
      console.error('⚠️ Telegram notification failed:', err.message);
    }
  }

  return { success: true, message: 'Notification triggered' };
}

// 100% FREE Automated Bot Dispatcher (No Paid APIs Required!)
function triggerFreeBotAutomations(booking) {
  const cleanPhone = booking.phone.replace(/[^0-9]/g, '');
  const adminPhone = systemConfig.adminPhone.replace(/[^0-9]/g, '');

  const customerMsg = `Hello ${booking.customerName}! 🌿\n` +
    `Thank you for booking with *Jeep Safari Mankulam*!\n` +
    `📌 *Booking ID:* ${booking.id}\n` +
    `🚙 *Package:* ${booking.packageTitle}\n` +
    `👥 *Guests:* ${booking.guests} Person(s)\n` +
    `📅 *Date:* ${booking.bookingDate}\n` +
    `💰 *Total:* ₹${booking.totalAmount.toLocaleString('en-IN')}\n\n` +
    `GPay / UPI Payment payload initialized to *${booking.upiId}*. We look forward to hosting you!`;

  const freeWaUrlCustomer = `https://api.whatsapp.com/send?phone=${cleanPhone}&text=${encodeURIComponent(customerMsg)}`;
  const freeWaUrlAdmin = `https://api.whatsapp.com/send?phone=${adminPhone}&text=${encodeURIComponent('🚨 NEW BOOKING: ' + booking.id + ' - ' + booking.customerName + ' (' + booking.phone + ')')}`;
  const freeInstaUrl = `https://www.instagram.com/direct/inbox/`;

  console.log('\n=============================================');
  console.log('⚡ [100% FREE AUTOMATED BOT DISPATCHER ACTIVE] ⚡');
  console.log(`📲 Free WhatsApp Auto-Link (Customer): ${freeWaUrlCustomer}`);
  console.log(`📲 Free WhatsApp Auto-Link (Admin Alert): ${freeWaUrlAdmin}`);
  console.log(`📸 Free Instagram DM Inbox Link: ${freeInstaUrl}`);
  console.log('=============================================\n');

  return { freeWaUrlCustomer, freeWaUrlAdmin, freeInstaUrl };
}

// POST Admin Login Authentication
app.post('/api/admin/login', (req, res) => {
  const { password } = req.body;
  if (password === systemConfig.adminPassword) {
    res.json({ success: true, token: 'AUTH_OK_MANKULAM_ADMIN' });
  } else {
    res.status(401).json({ error: 'Invalid Admin Password' });
  }
});

// POST Mass WhatsApp Broadcast Campaign (ArnasDon/wacrm Architecture)
app.post('/api/broadcast', async (req, res) => {
  const { target, message } = req.body;
  if (!message) return res.status(400).json({ error: 'Message content required' });

  let recipients = [];
  if (target === 'ALL') {
    recipients = bookings;
  } else {
    recipients = bookings.filter(b => b.status === target);
  }

  let sentCount = 0;
  let failedCount = 0;

  for (const b of recipients) {
    if (b.whatsapp) {
      const cleanPhone = b.whatsapp.replace(/[^0-9]/g, '');
      if (waSocket && waConnectionStatus === 'Connected') {
        try {
          const jid = `${cleanPhone}@s.whatsapp.net`;
          await waSocket.sendMessage(jid, { text: message });
          sentCount++;
        } catch (err) {
          failedCount++;
        }
      } else {
        // Log broadcast message simulation if offline
        console.log(`[BROADCAST SIMULATED] To ${cleanPhone}: "${message}"`);
        sentCount++;
      }
    }
  }

  res.json({
    success: true,
    sentCount,
    failedCount,
    totalTargeted: recipients.length
  });
});

// GET WhatsApp Baileys Engine Status & Base64 QR Image
app.get('/api/whatsapp/status', (req, res) => {
  res.json({
    status: waConnectionStatus,
    qrDataURL: qrCodeDataURL
  });
});

// GET System Config
app.get('/api/config', (req, res) => {
  systemConfig = { ...systemConfig, ...req.body };
  saveConfig();
  res.json({ success: true, config: systemConfig });
});

// POST System Config Update
app.post('/api/config', (req, res) => {
  systemConfig = { ...systemConfig, ...req.body };
  saveConfig();
  res.json({ success: true, config: systemConfig });
});

// GET Bookings for CRM
app.get('/api/bookings', (req, res) => {
  res.json(bookings);
});

// POST Create Booking
app.post('/api/bookings', async (req, res) => {
  try {
    const {
      customerName,
      phone,
      whatsapp,
      instagramId,
      packageTitle,
      basePrice,
      guests,
      bookingDate,
      specialRequests
    } = req.body;

    if (!customerName || !phone || !whatsapp || !packageTitle || !guests || !bookingDate) {
      return res.status(400).json({ error: 'Missing required customer details.' });
    }

    const guestCount = parseInt(guests, 10) || 1;
    let subtotal = Math.round(parseFloat(basePrice));

    if (packageTitle.includes('1N/2D')) {
      const fullGroups = Math.floor(guestCount / 7);
      const extraGuests = guestCount % 7;
      if (fullGroups === 0) {
        subtotal = 13500;
      } else {
        subtotal = (fullGroups * 13500) + (extraGuests * 2200);
      }
    } else if (packageTitle.includes('2N/3D')) {
      const fullGroups = Math.floor(guestCount / 7);
      const extraGuests = guestCount % 7;
      if (fullGroups === 0) {
        subtotal = 30000;
      } else {
        subtotal = (fullGroups * 30000) + (extraGuests * 4500);
      }
    } else if (!packageTitle.toLowerCase().includes('stay') && !packageTitle.toLowerCase().includes('combo')) {
      // Standard Jeep Safari: 1 jeep per 7 guests. 1-7 guests = 1 Jeep; 8-14 guests = 2 Jeeps; etc.
      const jeepsNeeded = Math.ceil(guestCount / 7);
      subtotal = Math.round(parseFloat(basePrice) * jeepsNeeded);
    } else {
      subtotal = Math.round(parseFloat(basePrice) * guestCount);
    }

    const gstRate = systemConfig.gstRate || 18;
    const gstAmount = Math.round((subtotal * gstRate) / 100);
    const totalAmount = subtotal + gstAmount;

    const bookingId = 'SAF-' + Math.floor(100000 + Math.random() * 900000);

    const newBooking = {
      id: bookingId,
      customerName,
      phone,
      whatsapp,
      instagramId: instagramId ? (instagramId.startsWith('@') ? instagramId : `@${instagramId}`) : 'N/A',
      packageTitle,
      basePrice: parseFloat(basePrice),
      guests: guestCount,
      subtotal,
      gstRate,
      gstAmount,
      totalAmount,
      bookingDate,
      specialRequests: specialRequests || '',
      upiId: systemConfig.upiId,
      status: 'Confirmed', // Mark as submitted with payment QR initialized
      createdAt: new Date().toISOString()
    };

    bookings.unshift(newBooking);
    saveData();

    // Trigger Automated Admin Alert & Bot Auto-Responders
    await sendAdminNotification(newBooking);
    triggerBotResponders(newBooking);
    const freeBotUrls = triggerFreeBotAutomations(newBooking);

    res.json({
      success: true,
      booking: newBooking,
      upiString: `upi://pay?pa=${encodeURIComponent(systemConfig.upiId)}&pn=${encodeURIComponent(systemConfig.businessName)}&am=${totalAmount}&cu=INR&tn=${encodeURIComponent('Booking ' + bookingId)}`,
      freeBotUrls
    });

  } catch (err) {
    console.error('Error creating booking:', err);
    res.status(500).json({ error: 'Server error processing booking.' });
  }
});

// PATCH Update Booking Status
app.patch('/api/bookings/:id/status', (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  const booking = bookings.find(b => b.id === id);
  if (!booking) {
    return res.status(404).json({ error: 'Booking not found' });
  }
  booking.status = status;
  saveData();
  res.json({ success: true, booking });
});

// Meta Official WhatsApp Cloud API Webhook Verification
app.get('/api/webhook', (req, res) => {
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  if (mode && token === 'mankulam_jeep_safari_token') {
    res.status(200).send(challenge);
  } else {
    res.sendStatus(403);
  }
});

// Meta Official WhatsApp Cloud API Webhook Receiver
app.post('/api/webhook', async (req, res) => {
  try {
    const body = req.body;
    if (body.object && body.entry && body.entry[0].changes && body.entry[0].changes[0].value.messages) {
      const msg = body.entry[0].changes[0].value.messages[0];
      const fromPhone = msg.from;
      const msgText = (msg.text?.body || '').trim().toLowerCase();

      console.log(`📩 Meta Cloud API Message from ${fromPhone}: "${msgText}"`);
    }
    res.sendStatus(200);
  } catch (e) {
    res.sendStatus(200);
  }
});

// DELETE Booking
app.delete('/api/bookings/:id', (req, res) => {
  const { id } = req.params;
  bookings = bookings.filter(b => b.id !== id);
  saveData();
  res.json({ success: true });
});

app.listen(PORT, () => {
  console.log(`\n🦁 Safari Business CRM Server listening on port ${PORT}`);
  console.log(`🌐 Open in browser: http://localhost:${PORT}\n`);
});
