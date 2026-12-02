# @rinwllc/n8n-nodes-rinwllc

![RINW Company](https://rinw.sa/logo-mark.svg)

**RINW Company** - Cloud API integration for n8n

Send messages, media, templates, and manage business communications directly from your n8n workflows.

## Installation

### Community Nodes (Recommended)

1. Open n8n
2. Go to **Settings** > **Community Nodes**
3. Click **Install** and search for `@rinwllc/n8n-nodes-rinwllc`
4. Click **Install**

### Manual Installation

```bash
npm install @rinwllc/n8n-nodes-rinwllc
```

## Configuration

### Credentials Setup

1. Get your API credentials from Meta for Developers
2. In n8n, create new **RINW API** credentials
3. Enter the following:
   - **Access Token**: Your access token
   - **Phone Number ID**: Your phone number ID  
   - **Business Account ID**: (Optional) Your business account ID
   - **API Version**: v21.0 (or your preferred version)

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
  "to": "966565430200",
  "message": "Hello from RINW Company!",
  "previewUrl": true
}
```

### Send Interactive Message with Buttons

```json
{
  "resource": "message",
  "operation": "sendInteractive",
  "to": "966565430200",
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
  "to": "966565430200",
  "mediaUrl": "https://example.com/image.jpg",
  "caption": "Check this out!"
}
```

### Send Template

```json
{
  "resource": "template",
  "operation": "sendTemplate",
  "to": "966565430200",
  "templateName": "hello_world",
  "languageCode": "en",
  "components": []
}
```

## About RINW Company

**RINW Company** (شركة بي سي دي آر)

- **Website**: https://rinw.sa
- **Email**: sales@rinw.sa
- **Phone**: +966565430200
- **Location**: Jeddah, Saudi Arabia
- **CR Number**: 4030587068
- **VAT Number**: 311728280700003

## Support

For issues and questions:
- **Email**: sales@rinw.sa
- **GitHub**: https://github.com/RINWLLC/n8n-nodes-rinwllc/issues
- **Documentation**: https://github.com/RINWLLC/n8n-nodes-rinwllc#readme

## License

MIT License - Copyright (c) 2025 RINW Company

## Version

1.0.0 - Initial release

---

**Built with ❤️ by RINW Company ®**
