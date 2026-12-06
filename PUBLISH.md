# Publishing @rinwllc/n8n-nodes-rinwllc to NPM

## Pre-Publishing Checklist

✅ All files created with **Rinwllc** branding only
✅ No mentions of "pywa" in any files
✅ RINW Company information included
✅ MIT License applied

## Build and Check

```bash
npm ci --ignore-scripts
npm run lint    # n8n-node lint (n8n's community node rules, strict mode)
npm run build   # n8n-node build: compiles TypeScript and copies icons and codex files to dist/
npx @n8n/scan-community-package ./   # n8n's verification scan (local leg)
```

## Publish

Packages are published only by GitHub Actions with an npm provenance statement, as n8n requires for verified community nodes (https://docs.n8n.io/connect/create-nodes/deploy-your-node/submit-community-nodes).

1. Bump `version` in `package.json` and add the entry to `CHANGELOG.md` in a pull request.
2. After the pull request is merged, push a tag `v<version>` on `main`.
3. `.github/workflows/publish.yml` runs `npm run release`, which lints, builds and publishes with provenance through npm trusted publishing (OIDC).

`npm publish` from a local machine is blocked by `prepublishOnly` (`n8n-node prerelease`).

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
