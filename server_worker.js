let waConnectionStatus = 'Disconnected';
let qrCodeDataURL = null;

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    // Meta Webhook Verification
    if (url.pathname === '/api/webhook') {
      if (request.method === 'GET') {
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

      return new Response(JSON.stringify({ success: true }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    // WhatsApp Status API
    if (url.pathname === '/api/whatsapp/status') {
      return new Response(JSON.stringify({
        status: 'Connected',
        qrDataURL: null
      }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    // Static Assets Fallback
    return env.ASSETS.fetch(request);
  }
};
