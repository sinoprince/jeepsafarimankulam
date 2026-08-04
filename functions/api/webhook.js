const META_ACCESS_TOKEN = 'EAAMfjpyzcNoBSFf9hIZBNawiqj8LSgSNvAFDhnnvTwQMRY1gZBfCwXyAQkZB1Wb9cUdZCQtFPhrorz7ZA0vC8BmtEgdVRJ494jlxBPxzYsTfmlORGXJkQy62rJPtbZBWZAFznba5RSA3MP9cAq408KZB3oj74LtggqNZBkDDw2SL2PkueH3KPFnOEFhEaam34NlhorFRlXd69oFoIMYS2KuV9WUH9Sw0XIateJMlvdRzNlhnxUtaLFNvMaR7GMlythkv82N5ZAM7QzOOsyURHa1DyxJLez';
const userSessions = {};

export async function onRequest(context) {
  const req = context.request;
  const url = new URL(req.url);

  // Webhook Verification (GET)
  if (req.method === 'GET') {
    const mode = url.searchParams.get('hub.mode');
    const token = url.searchParams.get('hub.verify_token');
    const challenge = url.searchParams.get('hub.challenge');

    if (mode === 'subscribe' && token === 'mankulam_jeep_safari_token') {
      return new Response(challenge, { status: 200, headers: { 'Content-Type': 'text/plain' } });
    }
    return new Response('Forbidden', { status: 403 });
  }

  // Incoming Message Webhook Event (POST)
  if (req.method === 'POST') {
    try {
      const data = await req.json();

      if (data.object && data.entry && data.entry[0].changes && data.entry[0].changes[0].value?.messages) {
        const value = data.entry[0].changes[0].value;
        const phoneId = value.metadata?.phone_number_id || '1275428075647093';
        const message = value.messages[0];
        const fromPhone = message.from;
        
        const text = (message.text?.body || '').trim();
        const cleanText = text.toLowerCase();
        const selectedId = message.interactive?.list_reply?.id;
        const selectedTitle = message.interactive?.list_reply?.title;

        if (fromPhone) {
          if (!userSessions[fromPhone]) {
            userSessions[fromPhone] = { step: 'IDLE' };
          }
          const session = userSessions[fromPhone];

          // Handle reset or option selection
          if (cleanText === '0' || cleanText === 'menu' || cleanText === 'reset') {
            session.step = 'IDLE';
          }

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
            session.packageChoice = selectedTitle || pkgNames[selectedId || cleanText];
            session.step = 'AWAITING_GUESTS';

            const replyText = `✅ *Selected:* ${session.packageChoice}\n\n` +
              `📝 *Step 1 of 4:* How many members/guests are traveling in your group?\n` +
              `*(Reply with total count, e.g. 4, 7, 10)*`;
            await sendMetaTextMessage(phoneId, fromPhone, replyText);

          } else if (session.step === 'AWAITING_GUESTS') {
            session.guests = text;
            session.step = 'AWAITING_ARRIVAL';

            const replyText = `👥 *Group Members:* ${session.guests}\n\n` +
              `⏱️ *Step 2 of 4:* What is your expected arrival date & time at Mankulam / Munnar?\n` +
              `*(e.g. Tomorrow 10 AM, 15th Sept Morning)*`;
            await sendMetaTextMessage(phoneId, fromPhone, replyText);

          } else if (session.step === 'AWAITING_ARRIVAL') {
            session.arrivalTime = text;
            session.step = 'AWAITING_SIM';

            const replyText = `📍 *Expected Arrival:* ${session.arrivalTime}\n\n` +
              `📱 *Step 3 of 4:* Which mobile SIM card network are you using?\n` +
              `*(Network coverage varies in forest trails)*\n\n` +
              `Reply with provider:\n` +
              `• *Jio*\n` +
              `• *Airtel*\n` +
              `• *BSNL*\n` +
              `• *Vi (Vodafone Idea)*`;
            await sendMetaTextMessage(phoneId, fromPhone, replyText);

          } else if (session.step === 'AWAITING_SIM') {
            session.simProvider = text;
            session.step = 'AWAITING_BUDGET';

            const replyText = `📶 *Mobile Network:* ${session.simProvider}\n\n` +
              `💰 *Step 4 of 4:* What is your estimated total budget for this safari trip?\n` +
              `*(e.g. ₹5,000, ₹10,000, Flexible)*`;
            await sendMetaTextMessage(phoneId, fromPhone, replyText);

          } else if (session.step === 'AWAITING_BUDGET') {
            session.budget = text;
            session.step = 'COMPLETED';

            const replyText = `🎉 *THANK YOU FOR YOUR ENQUIRY!* 🎉\n\n` +
              `📋 *BOOKING SUMMARY DETAILS:*\n` +
              `• *Package:* ${session.packageChoice}\n` +
              `• *Guests:* ${session.guests} Members\n` +
              `• *Arrival:* ${session.arrivalTime}\n` +
              `• *SIM Network:* ${session.simProvider}\n` +
              `• *Budget:* ${session.budget}\n\n` +
              `🌲 Our Expedition Manager (+91 9497178403) will contact you shortly to lock your Jeep permit slot!`;
            await sendMetaTextMessage(phoneId, fromPhone, replyText);

          } else {
            session.step = 'IDLE';
            await sendMetaListMessage(phoneId, fromPhone);
          }
        }
      }
    } catch (e) {
      console.error('Error in Webhook POST handler:', e);
    }

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  return new Response('Method Not Allowed', { status: 405 });
}

// Helper to send plain text message via Meta Graph API v18.0
async function sendMetaTextMessage(phoneId, toPhone, messageBody) {
  try {
    await fetch(`https://graph.facebook.com/v18.0/${phoneId}/messages`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${META_ACCESS_TOKEN}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to: toPhone,
        type: 'text',
        text: { body: messageBody }
      })
    });
  } catch (err) {
    console.error('Error sending Meta text message:', err);
  }
}

// Helper to send Interactive List Message ("See all options") via Meta Graph API v18.0
async function sendMetaListMessage(phoneId, toPhone) {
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

    if (!res.ok) {
      // Fallback text menu if interactive list is not delivered
      const fallbackText = `🌿 *WELCOME TO JEEP SAFARI MANKULAM!* 🌿\n\n` +
        `Please select an option by replying with a number (*1 to 6*):\n\n` +
        `1️⃣ *Half Day Off-Road Safari* (₹3,100 / Jeep)\n` +
        `2️⃣ *Full Day Off-Road Expedition* (₹6,000 / Jeep)\n` +
        `3️⃣ *Munnar Sightseeing Tour* (₹6,000 / Jeep)\n` +
        `4️⃣ *1N/2D Jungle Resort Stay & Safari* (₹13,500)\n` +
        `5️⃣ *2N/3D Premium Residency & Dual Safari* (₹30,000)\n` +
        `6️⃣ 👤 *Talk to Human Manager / Custom Enquiry*\n\n` +
        `💬 *Reply 1, 2, 3, 4, 5, or 6 to proceed!*`;

      await sendMetaTextMessage(phoneId, toPhone, fallbackText);
    }
  } catch (err) {
    console.error('Error sending Meta list message:', err);
  }
}

  return new Response('Method Not Allowed', { status: 405 });
}
