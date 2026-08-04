const META_ACCESS_TOKEN = 'EAAMfjpyzcNoBSKDXnPc2tZApXyTY6wZCrj4XQBkYhc2aJUI7rDzwNZBBKEvpKXir1fzsYm0gCxFXyVpOQfkRS7kXNKysufGWeIqW66Dv7KZCXCd94BZA1HsbpAg7ZCcciRlEiFsd9VKZBqC0iZCTwARP35E4kxTXSEsgXas7AaOTmMvmunhFBSRqhsYVeEmZCzK9BHU5eqGft7HmZAMd0IfslCtZAXYcHviTDOObfJEk91i0RnA25qQ11Yvv1jVEZCleMAkASZCfY8DPEVQzZCdAGjMy4UhcjL';
const userStateMap = {};

export async function onRequest(context) {
  const req = context.request;
  const url = new URL(req.url);

  if (req.method === 'GET') {
    const mode = url.searchParams.get('hub.mode');
    const token = url.searchParams.get('hub.verify_token');
    const challenge = url.searchParams.get('hub.challenge');

    if (mode === 'subscribe' && token === 'mankulam_jeep_safari_token') {
      return new Response(challenge, {
        status: 200,
        headers: { 'Content-Type': 'text/plain' }
      });
    }
    return new Response('Forbidden', { status: 403 });
  }

  if (req.method === 'POST') {
    try {
      const data = await req.json();

      if (data.object && data.entry && data.entry[0].changes && data.entry[0].changes[0].value.messages) {
        const value = data.entry[0].changes[0].value;
        const phoneId = value.metadata?.phone_number_id;
        const message = value.messages[0];
        const fromPhone = message.from;
        
        let selectedId = message.interactive?.list_reply?.id;
        let selectedTitle = message.interactive?.list_reply?.title;
        let text = (message.text?.body || '').trim();

        if (phoneId && fromPhone) {
          if (!userStateMap[fromPhone]) {
            userStateMap[fromPhone] = { step: 'IDLE' };
          }
          const session = userStateMap[fromPhone];

          let replyText = '';
          let sendInteractiveList = false;

          if (selectedId || ['1','2','3','4','5','6'].includes(text)) {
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

            session.packageChoice = selectedTitle || pkgNames[selectedId || text];
            session.step = 'AWAITING_GUESTS';
            replyText = `✅ *Selected Package:* ${session.packageChoice}\n\n` +
              `📝 *Step 1 of 4:* How many members/guests are traveling in your group?\n` +
              `*(Reply with total count, e.g. 4, 7, 10)*`;
          } else if (session.step === 'AWAITING_GUESTS' && text) {
            session.guests = text;
            session.step = 'AWAITING_ARRIVAL';
            replyText = `👥 *Group Members:* ${session.guests}\n\n` +
              `⏱️ *Step 2 of 4:* What is your expected arrival date & time at Mankulam / Munnar?\n` +
              `*(e.g. Tomorrow 10 AM, 15th Sept Morning)*`;
          } else if (session.step === 'AWAITING_ARRIVAL' && text) {
            session.arrivalTime = text;
            session.step = 'AWAITING_SIM';
            replyText = `📍 *Expected Arrival:* ${session.arrivalTime}\n\n` +
              `📱 *Step 3 of 4:* Which mobile SIM card network are you using?\n` +
              `*(Coverage varies in forest trails: Jio / Airtel / BSNL / Vi)*`;
          } else if (session.step === 'AWAITING_SIM' && text) {
            session.simProvider = text;
            session.step = 'AWAITING_BUDGET';
            replyText = `📶 *Mobile Network:* ${session.simProvider}\n\n` +
              `💰 *Step 4 of 4:* What is your estimated total budget for this safari trip?\n` +
              `*(e.g. ₹5,000, ₹10,000, Flexible)*`;
          } else if (session.step === 'AWAITING_BUDGET' && text) {
            session.budget = text;
            session.step = 'COMPLETED';

            replyText = `🎉 *THANK YOU FOR YOUR ENQUIRY!* 🎉\n\n` +
              `📋 *BOOKING SUMMARY DETAILS:*\n` +
              `• *Package:* ${session.packageChoice}\n` +
              `• *Guests:* ${session.guests} Members\n` +
              `• *Arrival:* ${session.arrivalTime}\n` +
              `• *SIM Network:* ${session.simProvider}\n` +
              `• *Budget:* ${session.budget}\n\n` +
              `🌲 Our Expedition Manager will contact you shortly to lock your Jeep permit slot!`;
          } else {
            session.step = 'IDLE';
            sendInteractiveList = true;
          }

          if (sendInteractiveList) {
            const interactiveListPayload = {
              messaging_product: 'whatsapp',
              recipient_type: 'individual',
              to: fromPhone,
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
                        { id: 'opt_1', title: 'Half Day Off-Road Safari', description: '₹3,100 / Jeep - 4 Hours Forest Trail' },
                        { id: 'opt_2', title: 'Full Day Expedition', description: '₹6,000 / Jeep - Full Day Waterfalls' },
                        { id: 'opt_3', title: 'Munnar Sightseeing Tour', description: '₹6,000 / Jeep - Tea Gardens & Lakes' }
                      ]
                    },
                    {
                      title: 'Stays & Custom Enquiries',
                      rows: [
                        { id: 'opt_4', title: '1N/2D Jungle Resort Stay', description: '₹13,500 - Stay & Safari Included' },
                        { id: 'opt_5', title: '2N/3D Premium Residency', description: '₹30,000 - Luxury Stay & Dual Safari' },
                        { id: 'opt_6', title: '👤 Talk to Human Manager', description: 'Direct Custom Enquiry' }
                      ]
                    }
                  ]
                }
              }
            };

            const metaRes = await fetch(`https://graph.facebook.com/v25.0/${phoneId}/messages`, {
              method: 'POST',
              headers: {
                'Authorization': `Bearer ${META_ACCESS_TOKEN}`,
                'Content-Type': 'application/json'
              },
              body: JSON.stringify(interactiveListPayload)
            });

            if (!metaRes.ok) {
              const menuTextFallback = `🌿 *WELCOME TO JEEP SAFARI MANKULAM!* 🌿\n\n` +
                `Please select an option by replying with a number (*1 to 6*):\n\n` +
                `1️⃣ *Half Day Off-Road Safari* (₹3,100 / Jeep)\n` +
                `2️⃣ *Full Day Off-Road Expedition* (₹6,000 / Jeep)\n` +
                `3️⃣ *Munnar Sightseeing Tour* (₹6,000 / Jeep)\n` +
                `4️⃣ *1N/2D Jungle Resort Stay & Safari* (₹13,500)\n` +
                `5️⃣ *2N/3D Premium Residency & Dual Safari* (₹30,000)\n` +
                `6️⃣ 👤 *Talk to Human Manager / Custom Enquiry*\n\n` +
                `💬 *Reply 1, 2, 3, 4, 5, or 6 to proceed!*`;

              await fetch(`https://graph.facebook.com/v25.0/${phoneId}/messages`, {
                method: 'POST',
                headers: {
                  'Authorization': `Bearer ${META_ACCESS_TOKEN}`,
                  'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                  messaging_product: 'whatsapp',
                  to: fromPhone,
                  type: 'text',
                  text: { body: menuTextFallback }
                })
              });
            }
          } else {
            await fetch(`https://graph.facebook.com/v25.0/${phoneId}/messages`, {
              method: 'POST',
              headers: {
                'Authorization': `Bearer ${META_ACCESS_TOKEN}`,
                'Content-Type': 'application/json'
              },
              body: JSON.stringify({
                messaging_product: 'whatsapp',
                to: fromPhone,
                type: 'text',
                text: { body: replyText }
              })
            });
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
