const META_ACCESS_TOKEN = 'EAAMfjpyzcNoBSFf9hIZBNawiqj8LSgSNvAFDhnnvTwQMRY1gZBfCwXyAQkZB1Wb9cUdZCQtFPhrorz7ZA0vC8BmtEgdVRJ494jlxBPxzYsTfmlORGXJkQy62rJPtbZBWZAFznba5RSA3MP9cAq408KZB3oj74LtggqNZBkDDw2SL2PkueH3KPFnOEFhEaam34NlhorFRlXd69oFoIMYS2KuV9WUH9Sw0XIateJMlvdRzNlhnxUtaLFNvMaR7GMlythkv82N5ZAM7QzOOsyURHa1DyxJLez';

// In-memory conversation state map
const userState = {};

export async function onRequest(context) {
  const req = context.request;
  const url = new URL(req.url);

  // 1. Webhook Verification GET Request
  if (req.method === 'GET') {
    const mode = url.searchParams.get('hub.mode');
    const token = url.searchParams.get('hub.verify_token');
    const challenge = url.searchParams.get('hub.challenge');

    if (mode === 'subscribe' && token === 'mankulam_jeep_safari_token') {
      return new Response(challenge, { status: 200, headers: { 'Content-Type': 'text/plain' } });
    }
    return new Response('Forbidden', { status: 403 });
  }

  // 2. Incoming WhatsApp Message POST Event
  if (req.method === 'POST') {
    try {
      const data = await req.json();

      if (data.object && data.entry && data.entry[0].changes && data.entry[0].changes[0].value?.messages) {
        const value = data.entry[0].changes[0].value;
        const phoneId = value.metadata?.phone_number_id || '1275428075647093';
        const msg = value.messages[0];
        const fromPhone = msg.from;

        const incomingText = (msg.text?.body || '').trim();
        const cleanText = incomingText.toLowerCase();
        const selectedId = msg.interactive?.list_reply?.id;
        const selectedTitle = msg.interactive?.list_reply?.title;

        if (fromPhone) {
          if (!userState[fromPhone]) {
            userState[fromPhone] = { step: 'IDLE' };
          }
          const session = userState[fromPhone];

          // Reset command
          if (['0', 'hi', 'hello', 'start', 'menu', 'reset'].includes(cleanText)) {
            session.step = 'IDLE';
          }

          // Step 1: Package Selection (Button click or Number 1-6)
          if (selectedId || ['1','2','3','4','5','6'].includes(cleanText)) {
            const pkgNames = {
              'opt_1': 'Half Day Off-Road Safari (₹3,100)',
              'opt_2': 'Full Day Expedition (₹6,000)',
              'opt_3': 'Munnar Sightseeing Tour (₹6,000)',
              'opt_4': '1N/2D Jungle Resort Stay (₹13,500)',
              'opt_5': '2N/3D Premium Residency (₹30,000)',
              'opt_6': 'Talk to Human Manager / Custom Enquiry',
              '1': 'Half Day Off-Road Safari (₹3,100)',
              '2': 'Full Day Expedition (₹6,000)',
              '3': 'Munnar Sightseeing Tour (₹6,000)',
              '4': '1N/2D Jungle Resort Stay (₹13,500)',
              '5': '2N/3D Premium Residency (₹30,000)',
              '6': 'Talk to Human Manager / Custom Enquiry'
            };

            session.package = selectedTitle || pkgNames[selectedId || cleanText];
            session.step = 'AWAITING_GUESTS';

            const reply = `✅ *Selected Package:* ${session.package}\n\n` +
              `📝 *Step 1 of 4:* How many guests are in your group?\n` +
              `*(Reply with total number, e.g. 4, 6, 10)*`;
            await sendMetaText(phoneId, fromPhone, reply);

          } else if (session.step === 'AWAITING_GUESTS' && incomingText) {
            session.guests = incomingText;
            session.step = 'AWAITING_DATE';

            const reply = `👥 *Group Members:* ${session.guests}\n\n` +
              `⏱️ *Step 2 of 4:* What is your expected arrival date & time?\n` +
              `*(e.g. Tomorrow 10 AM, 15th Sept Morning)*`;
            await sendMetaText(phoneId, fromPhone, reply);

          } else if (session.step === 'AWAITING_DATE' && incomingText) {
            session.arrival = incomingText;
            session.step = 'AWAITING_NETWORK';

            const reply = `📍 *Expected Arrival:* ${session.arrival}\n\n` +
              `📱 *Step 3 of 4:* Which mobile network SIM card are you using?\n` +
              `*(Jio / Airtel / BSNL / Vi)*`;
            await sendMetaText(phoneId, fromPhone, reply);

          } else if (session.step === 'AWAITING_NETWORK' && incomingText) {
            session.network = incomingText;
            session.step = 'AWAITING_BUDGET';

            const reply = `📶 *Mobile Network:* ${session.network}\n\n` +
              `💰 *Step 4 of 4:* What is your estimated total budget?\n` +
              `*(e.g. ₹5,000, ₹10,000, Flexible)*`;
            await sendMetaText(phoneId, fromPhone, reply);

          } else if (session.step === 'AWAITING_BUDGET' && incomingText) {
            session.budget = incomingText;
            session.step = 'COMPLETED';

            const summary = `🎉 *ENQUIRY RECEIVED!* 🎉\n\n` +
              `📋 *BOOKING DETAILS:*\n` +
              `• *Package:* ${session.package}\n` +
              `• *Guests:* ${session.guests} Members\n` +
              `• *Arrival:* ${session.arrival}\n` +
              `• *SIM Network:* ${session.network}\n` +
              `• *Budget:* ${session.budget}\n\n` +
              `🌲 Our Manager (+91 9497178403) will call you shortly to confirm your Jeep slot!`;
            await sendMetaText(phoneId, fromPhone, summary);

          } else {
            // Default Welcome: Send Meta Interactive List Button ("See all options")
            session.step = 'IDLE';
            const sentList = await sendMetaList(phoneId, fromPhone);
            if (!sentList) {
              const fallback = `🌿 *WELCOME TO JEEP SAFARI MANKULAM!* 🌿\n\n` +
                `Please select an option by replying with a number (*1 to 6*):\n\n` +
                `1️⃣ *Half Day Off-Road Safari* (₹3,100 / Jeep)\n` +
                `2️⃣ *Full Day Off-Road Expedition* (₹6,000 / Jeep)\n` +
                `3️⃣ *Munnar Sightseeing Tour* (₹6,000 / Jeep)\n` +
                `4️⃣ *1N/2D Jungle Resort Stay* (₹13,500)\n` +
                `5️⃣ *2N/3D Premium Residency* (₹30,000)\n` +
                `6️⃣ 👤 *Talk to Human Manager*\n\n` +
                `💬 *Reply 1, 2, 3, 4, 5, or 6 to proceed!*`;
              await sendMetaText(phoneId, fromPhone, fallback);
            }
          }
        }
      }
    } catch (e) {
      console.error('Error handling Meta Webhook POST:', e);
    }

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  return new Response('Method Not Allowed', { status: 405 });
}

// Meta Graph API Helper: Send Plain Text Message
async function sendMetaText(phoneId, toPhone, messageText) {
  try {
    const res = await fetch(`https://graph.facebook.com/v18.0/${phoneId}/messages`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${META_ACCESS_TOKEN}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to: toPhone,
        type: 'text',
        text: { body: messageText }
      })
    });
    return res.ok;
  } catch (err) {
    console.error('Error in sendMetaText:', err);
    return false;
  }
}

// Meta Graph API Helper: Send Interactive List Button ("See all options")
async function sendMetaList(phoneId, toPhone) {
  const payload = {
    messaging_product: 'whatsapp',
    recipient_type: 'individual',
    to: toPhone,
    type: 'interactive',
    interactive: {
      type: 'list',
      header: { type: 'text', text: '🌿 JEEP SAFARI MANKULAM 🌿' },
      body: { text: 'Welcome! Tap "See all options" below to choose your safari package or talk to our manager.' },
      footer: { text: 'Select an option to proceed' },
      action: {
        button: 'See all options',
        sections: [
          {
            title: 'Off-Road Safaris',
            rows: [
              { id: 'opt_1', title: 'Half Day Safari', description: '₹3,100 / Jeep - 4 Hours Forest Trail' },
              { id: 'opt_2', title: 'Full Day Expedition', description: '₹6,000 / Jeep - Full Day Waterfalls' },
              { id: 'opt_3', title: 'Munnar Tour', description: '₹6,000 / Jeep - Tea Gardens & Lakes' }
            ]
          },
          {
            title: 'Stays & Custom',
            rows: [
              { id: 'opt_4', title: '1N/2D Resort Stay', description: '₹13,500 - Stay & Safari Included' },
              { id: 'opt_5', title: '2N/3D Premium Stay', description: '₹30,000 - Luxury Stay & Dual Safari' },
              { id: 'opt_6', title: 'Talk to Manager', description: 'Direct Custom Enquiry' }
            ]
          }
        ]
      }
    }
  };

  try {
    const res = await fetch(`https://graph.facebook.com/v18.0/${phoneId}/messages`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${META_ACCESS_TOKEN}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });
    return res.ok;
  } catch (err) {
    console.error('Error in sendMetaList:', err);
    return false;
  }
}
