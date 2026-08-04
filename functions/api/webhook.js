const META_ACCESS_TOKEN = 'EAAMfjpyzcNoBSKDXnPc2tZApXyTY6wZCrj4XQBkYhc2aJUI7rDzwNZBBKEvpKXir1fzsYm0gCxFXyVpOQfkRS7kXNKysufGWeIqW66Dv7KZCXCd94BZA1HsbpAg7ZCcciRlEiFsd9VKZBqC0iZCTwARP35E4kxTXSEsgXas7AaOTmMvmunhFBSRqhsYVeEmZCzK9BHU5eqGft7HmZAMd0IfslCtZAXYcHviTDOObfJEk91i0RnA25qQ11Yvv1jVEZCleMAkASZCfY8DPEVQzZCdAGjMy4UhcjL';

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
        const text = (message.text?.body || '').trim();

        if (phoneId && fromPhone) {
          const menuText = `🌿 *WELCOME TO JEEP SAFARI MANKULAM!* 🌿\n\n` +
            `Please select an option by replying with a number (*1 to 6*):\n\n` +
            `1️⃣ *Half Day Off-Road Safari* (₹3,100 / Jeep)\n` +
            `2️⃣ *Full Day Off-Road Expedition* (₹6,000 / Jeep)\n` +
            `3️⃣ *Munnar Sightseeing Tour* (₹6,000 / Jeep)\n` +
            `4️⃣ *1N/2D Jungle Resort Stay & Safari* (₹13,500)\n` +
            `5️⃣ *2N/3D Premium Residency & Dual Safari* (₹30,000)\n` +
            `6️⃣ 👤 *Talk to Human Manager / Custom Enquiry*\n\n` +
            `💬 *Reply 1, 2, 3, 4, 5, or 6 to proceed!*`;

          await fetch(`https://graph.facebook.com/v18.0/${phoneId}/messages`, {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${META_ACCESS_TOKEN}`,
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({
              messaging_product: 'whatsapp',
              to: fromPhone,
              type: 'text',
              text: { body: menuText }
            })
          });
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
