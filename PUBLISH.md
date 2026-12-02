# Publishing @rinwllc/n8n-nodes-rinwllc to NPM

## Pre-Publishing Checklist

✅ All files created with **Rinwllc** branding only
✅ No mentions of "pywa" in any files
✅ RINW Company information included
✅ MIT License applied

## Project Structure

```
@rinwllc/n8n-nodes-rinwllc/
├── credentials/
│   └── RinwllcApi.credentials.ts    # API credentials configuration
├── nodes/
│   └── Rinwllc/
│       ├── Rinwllc.node.ts          # Main node implementation
│       └── rinwllc.svg              # Node icon
├── package.json                      # NPM package configuration
├── tsconfig.json                     # TypeScript configuration
├── README.md                         # Documentation
├── LICENSE                          # MIT License
└── .gitignore                       # Git ignore rules
```

## Build and Publish Steps

### 1. Install Dependencies

```bash
cd n8n-nodes-rinwllc
npm install
```

### 2. Build the Project

```bash
npm run build
```

This will compile TypeScript files to JavaScript in the `dist/` directory.

### 3. Test Locally (Optional)

Link the package locally to test in your n8n instance:

```bash
npm link
cd ~/.n8n/custom
npm link @rinwllc/n8n-nodes-rinwllc
```

### 4. Login to NPM

```bash
npm login
```

### 5. Publish to NPM

```bash
npm publish
```

The package will be available at: **https://www.npmjs.com/package/@rinwllc/n8n-nodes-rinwllc**

## Post-Publishing

After successful publication:

1. ✅ Package available at: https://www.npmjs.com/package/@rinwllc/n8n-nodes-rinwllc
2. ✅ Users can install via n8n Community Nodes
3. ✅ Users can install via `npm install @rinwllc/n8n-nodes-rinwllc`

## Features Included

### Resources
- **Message**: Text, Interactive, Location, Contact, Reaction
- **Media**: Image, Video, Audio, Document, Sticker
- **Template**: Send pre-approved templates

### Operations
- Send Text Message (with URL preview)
- Send Interactive Message (with buttons)
- Send Location
- Send Contact
- React to Message
- Send Image/Video/Audio/Document/Sticker
- Send Template Message

## API Integration

This node integrates with **WhatsApp Cloud API** via:
- Base URL: `https://graph.facebook.com/v27.0` (the credential default)
- Authentication: Bearer token
- Messaging endpoint: `/messages`

## Support

- **Email**: sales@rinw.sa
- **Phone**: +966579315733
- **Website**: https://rinw.sa
- **GitHub**: https://github.com/RINWLLC/n8n-nodes-rinwllc

---

**RINW Company ® - Built with ❤️ in Saudi Arabia**
