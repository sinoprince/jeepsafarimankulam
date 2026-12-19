# WhatsApp via Meta Cloud API (free, on Cloudflare)

This runs on your existing Cloudflare Worker — no server, no card, no QR.
The webhook is already deployed at:

```
https://book.mankulam.online/api/whatsapp/webhook
```

Verify token: `mankulam-whatsapp-verify`

---

## Step 1 — Create a Meta app

1. Go to <https://developers.facebook.com/apps/> and log in with the Facebook
   account that owns/manages your business.
2. Click **Create App**.
3. Choose app type **Business** → **Continue**.
4. Enter an app name, e.g. `Mankulam Bots`, and your contact email.
5. Click **Create App**. If asked to add a product, choose **WhatsApp**.

---

## Step 2 — Open WhatsApp API Setup

1. In the app dashboard, click **WhatsApp → API Setup** in the left sidebar.
2. At the top, select your **Business Manager** and **WhatsApp Business Account**.
   - If none exists: Business Manager → **Business Settings → Business Accounts →
     WhatsApp Accounts → Add**, then create/connect your business number.
   - For a first test you can use the **test number** Meta gives you.
3. You will see three things to copy:
   - **Phone number ID** (under "Phone numbers" — select the number and copy its ID)
   - **Temporary access token** (under "Access tokens" — valid 24 hours, fine for testing)
   - **App Secret** (next step)

---

## Step 3 — Get a permanent token (recommended)

The temporary token expires in 24 hours. For always-on use:

1. Business Manager → **Business Settings → Users → System Users**.
2. Click **Add** → name it `Mankulam Bot` → role **Admin** → **Create**.
3. Select the system user → **Generate New Token**.
4. Choose your app, then enable:
   - `whatsapp_business_messaging`
   - `whatsapp_business_management`
5. Set expiry to **Never** → **Generate Token** → copy it immediately.

Use this token in place of the temporary one.

---

## Step 4 — Get the App Secret

1. In your app dashboard → **App Settings → Basic**.
2. Find **App Secret** and click **Show** (you may need to enter your Facebook
   password again).
3. Copy it. It is used to verify webhook signatures.

---

## Step 5 — Connect the webhook

1. App dashboard → **Webhooks → Configuration** (or **Webhooks → Add URL**).
2. **Callback URL:** `https://book.mankulam.online/api/whatsapp/webhook`
3. **Verify token:** `mankulam-whatsapp-verify`
4. Click **Verify and Save**.
5. After verification, under **Webhook fields**, click **Manage** next to the
   WhatsApp Business Account and subscribe to **`messages`**.
6. Save.

The endpoint is already live and returns the challenge correctly.

---

## Step 6 — Test

For Meta's test number:
- In **API Setup → To**, add your personal WhatsApp number as a verified recipient.
- Send "hi" to the test number from your personal WhatsApp.

For your real business number:
- The number must not be active on the personal WhatsApp app (or migrate it).
- Business verification may be required for higher message limits.

Messages appear in **CRM → Inbox** at
`https://admin.mankulam.online/inbox`, and the bot replies from the Worker.

---

## Step 7 — Send me the three values

- `WHATSAPP_TOKEN` (permanent token from Step 3)
- `WHATSAPP_PHONE_NUMBER_ID` (from Step 2)
- `META_APP_SECRET` (from Step 4)

I will set them as Worker secrets and verify a live reply.

---

## Limits to know

- Meta's Cloud API is free for **service conversations** (customer messages and
  your replies within 24 hours).
- Proactive messages outside that window need approved message templates.
- Do not share your token/App Secret publicly.
