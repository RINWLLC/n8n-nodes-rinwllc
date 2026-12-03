# @rinwllc/n8n-nodes-rinwllc

![RINW Company](https://r2.rinw.sa/images/rinw_face_black_on_white.svg)

**RINW Company** nodes for [n8n](https://n8n.partnerlinks.io/rinwllc):

- **RINW KPI**, **RINW Trigger** and **RINW KPI Trigger**: connect n8n to the [KPI platform](https://m.rinw.sa) by RINW Company. Read your WhatsApp forms and their responses, start a workflow the moment an event happens, and review applications.
- **RINW** (WhatsApp Cloud API): send messages, media and templates, and manage your business account from your workflows.

## Installation

### Community Nodes (Recommended)

Don't have n8n yet? [Get n8n](https://n8n.partnerlinks.io/rinwllc) (RINW Company's n8n partner link).

1. Open n8n
2. Go to **Settings** > **Community Nodes**
3. Click **Install** and search for `@rinwllc/n8n-nodes-rinwllc`
4. Click **Install**

### Manual Installation

```bash
npm install @rinwllc/n8n-nodes-rinwllc
```

## RINW KPI

### Credentials

1. Sign in to the KPI platform at https://m.rinw.sa.
2. Open **My forms → API keys**, name a key and create it. Copy it: it is shown once.
3. In n8n, create **RINW KPI API** credentials and paste the key. Keep the API address `https://api.rinw.sa/v1`.

### Nodes

| Node | What it does |
|---|---|
| **RINW Trigger** | Starts the workflow the moment RINW sends an event you choose (webhooks, no polling). See [RINW Trigger](#rinw-trigger). |
| **RINW KPI Trigger** | Starts the workflow for each new response to the form you choose (checked on n8n's polling schedule). |
| **RINW KPI → Form** | Get one form, or all your forms (status, number of responses, WhatsApp share link). **Create Draft** builds a draft form from a description; nothing is published or sent until you publish it in the platform. |
| **RINW KPI → Response** | Get one response, or a form's responses (optionally only those received after a given time). |
| **RINW KPI → Review Application** | Set an application's status (new, under review, shortlisted, accepted, rejected) and note, and optionally tell the applicant on WhatsApp. |

Phone numbers in responses are masked (last four digits), as in the platform.

### API

The nodes use the RINW KPI API. Authenticate with `Authorization: Bearer <key>`.

| Method and path | Returns |
|---|---|
| `GET /v1/me` | Checks the key |
| `GET /v1/forms` | Your forms |
| `POST /v1/forms` | Creates a draft form from `{title, lang, screens}` |
| `GET /v1/forms/{id}` | One form |
| `GET /v1/forms/{id}/stats` | The form's statistics |
| `GET /v1/forms/{id}/responses?after=<response id>&since=<ms>&limit=<1-100>` | Responses oldest first: after a response (`after`), or received after a time (`since`) |
| `GET /v1/responses/{id}` | One response |
| `POST /v1/responses/{id}/review` | Body `{"status": "...", "note": "...", "notify": true}` |
| `GET /v1/webhooks` | Your webhooks |
| `POST /v1/webhooks` | Creates a webhook from `{url, events, description?}`; the answer carries the signing secret, once |
| `DELETE /v1/webhooks/{id}` (or `POST /v1/webhooks/{id}/delete`) | Deletes a webhook |
| `POST /v1/webhooks/{id}/test` | Sends a `webhook.test` event |

### RINW Trigger

Choose the events. When you activate the workflow, the node registers the workflow's webhook address with RINW, and it deletes the webhook when you deactivate the workflow. You can see the webhook in the KPI platform under **My forms → API keys → Webhooks**, and send a test from there.

| Event | When |
|---|---|
| `response.created` | A form received a response |
| `response.reviewed` | An application's status changed (in the platform or through the API) |
| `message.status` | A WhatsApp message your account sent was sent, delivered, read or failed |
| `campaign.completed` | A campaign finished (announced; sent once campaigns are available) |
| `reminder.confirmed` | A person confirmed a reminder (announced; sent once reminders are available) |

Each item is the event RINW sent: `{id, event, createdAt, data, deliveryId}`. `id` stays the same when RINW retries a delivery, so you can use it to drop duplicates. Phone numbers are masked (last four digits).

- Every request is checked against `X-RINW-Signature: sha256=<HMAC-SHA256 of the body>` with the secret RINW returned when the webhook was created. A request that fails the check gets 401 and does not start the workflow.
- RINW retries any answer other than 2xx after 1 minute, 5 minutes, 30 minutes, 2 hours and 12 hours. After 20 failed attempts in a row it turns the webhook off; deactivate and activate the workflow to register it again.
- n8n must be reachable at a public **https** address (set `WEBHOOK_URL`). RINW does not send to private or local addresses.
- The credential needs a **full access** key: agent keys cannot manage webhooks.

## RINW (WhatsApp Cloud API)

### Credentials Setup

1. Get your API credentials from Meta for Developers
2. In n8n, create new **RINW Cloud API** credentials
3. Enter the following:
   - **Access Token**: Your access token
   - **Phone Number ID**: Your phone number ID
   - **Business Account ID**: (Optional) Your business account ID
   - **API Version**: v27.0 (the default)

## Features

### Message Operations
- **Send Text**: Send text messages with URL preview support
- **Send Interactive**: Send interactive messages with buttons
- **Send Location**: Share location coordinates
- **Send Contact**: Send contact information
- **React to Message**: React to messages with emojis

### Media Operations
- **Send Image**: Send images with optional captions
- **Send Video**: Send videos with optional captions
- **Send Audio**: Send audio files
- **Send Document**: Send documents with custom filenames
- **Send Sticker**: Send stickers

### Template Operations
- **Send Template**: Send pre-approved template messages

## Usage Examples

### Send Text Message

```json
{
  "resource": "message",
  "operation": "sendText",
  "to": "9665XXXXXXXX",
  "message": "Hello from RINW Company!",
  "previewUrl": true
}
```

### Send Interactive Message with Buttons

```json
{
  "resource": "message",
  "operation": "sendInteractive",
  "to": "9665XXXXXXXX",
  "bodyText": "Choose an option:",
  "buttons": [
    {"type": "reply", "reply": {"id": "opt1", "title": "Option 1"}},
    {"type": "reply", "reply": {"id": "opt2", "title": "Option 2"}}
  ]
}
```

### Send Image

```json
{
  "resource": "media",
  "operation": "sendImage",
  "to": "9665XXXXXXXX",
  "mediaUrl": "https://example.com/image.jpg",
  "caption": "Check this out!"
}
```

### Send Template

```json
{
  "resource": "template",
  "operation": "sendTemplate",
  "to": "9665XXXXXXXX",
  "templateName": "hello_world",
  "languageCode": "en",
  "components": []
}
```

## About RINW Company

**RINW Company**

- **Website**: https://rinw.sa
- **Email**: sales@rinw.sa
- **Phone**: +966579315733
- **Headquarters**: Makkah, Saudi Arabia
- **Unified National Number**: 7055415660

## Support

For issues and questions:
- **Email**: sales@rinw.sa
- **GitHub**: https://github.com/RINWLLC/n8n-nodes-rinwllc/issues
- **Documentation**: https://github.com/RINWLLC/n8n-nodes-rinwllc#readme

## License

MIT License - Copyright (c) 2026 RINW Company


---

**Built with ❤️ by RINW Company ®**
