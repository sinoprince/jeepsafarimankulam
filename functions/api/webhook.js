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

          const interactiveListPayload = {
            messaging_product: 'whatsapp',
            recipient_type: 'individual',
            to: fromPhone,
            type: 'interactive',
            interactive: {
              type: 'list',
              header: {
                type: 'text',
                text: '🌿 JEEP SAFARI MANKULAM 🌿'
              },
              body: {
                text: 'Welcome! Tap "See all options" below to choose your safari package or talk to our manager.'
              },
              footer: {
                text: 'Select an option to proceed'
              },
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

          await fetch(`https://graph.facebook.com/v18.0/${phoneId}/messages`, {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${META_ACCESS_TOKEN}`,
              'Content-Type': 'application/json'
            },
            body: JSON.stringify(interactiveListPayload)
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
