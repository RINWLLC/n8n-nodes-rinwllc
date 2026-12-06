# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [3.2.1] - 2026-12-06

### Fixed
- n8n verification scan: the RINW Trigger codex file used the category "Marketing" (now "Marketing & Content") and a codex node name without the package scope (now `@rinwllc/n8n-nodes-rinwllc.rinwTrigger`).
- `n8n-node lint` passes in strict mode: explicit types replace `any`, one unused variable removed. No behaviour changed.

### Changed
- The package is built and linted with n8n's `@n8n/node-cli` (`n8n-node build`, `n8n-node lint`), as n8n recommends for verified nodes.
- Publishing runs `npm run release` in GitHub Actions (lint, build, publish with provenance); actions are pinned to commit SHAs; a CI workflow lints and builds every pull request. `package-lock.json` is committed so CI installs exactly the tested dependencies.

## [3.2.0] - 2026-12-02

### Added
- **RINW Trigger**: a webhook trigger that starts a workflow the moment RINW sends an event: **Response Created**, **Response Reviewed**, **Message Status** (WhatsApp delivery status of messages your account sent), **Campaign Completed** and **Reminder Confirmed**. When the workflow is activated it registers its address with the RINW API (`POST /v1/webhooks`, with the RINW KPI API credential) and keeps the signing secret. When the workflow is deactivated it deletes the webhook. Each request is checked against the `X-RINW-Signature` HMAC before the workflow runs, and a request with a wrong signature gets 401. It needs an n8n instance reachable at a public https address.

## [3.1.9] - 2026-12-02

### Added
- **RINW KPI → Form → Get Statistics**: how many people a form was sent to, how many completed it, the completion rate and the median time to complete.

### Removed
- **RINW → Flow → Get Flow Metrics**: Meta removed the Flows Metrics API (deprecated 30 April 2026). A live request on 2 December 2026 answered "(#100) Tried accessing nonexisting field (metric)".

## [3.1.8] - 2026-12-02

### Fixed
- **Enable Welcome Message** is back on both conversational automation operations. Meta's Conversational Automation API reference documents `enable_welcome_message`; its removal in 3.1.6 was a mistake.
- **Clear Commands** removes all commands (sends an empty list). Leaving Commands empty keeps them unchanged.
- The WhatsApp webhook trigger rejects a wrong-length signature instead of raising an error.

## [3.1.7] - 2026-12-02

### Added
- **RINW KPI → Form → Create Draft**: build a draft WhatsApp form from a description (title, language, screens and questions). Usable by an AI agent as a tool. Nothing is published or sent: the owner reviews and publishes the draft in the KPI platform.

## [3.1.6] - 2026-12-02

Every request the RINW (WhatsApp) node sends was compared with Meta's current documentation.

### Fixed
- **Flows endpoint encryption**: requests are decrypted and answered with the AES key size Meta sends (128-bit). The earlier fixed 256-bit cipher could not decrypt Meta's requests. A wrong-length webhook signature is now rejected instead of raising an error.
- **Phone number webhook override**: set and delete use `POST /{phone-number-id}` with `webhook_configuration`.
- **Business account webhook override**: delete uses `POST /{waba-id}/subscribed_apps` without an override. The earlier `DELETE` unsubscribed the app from the account.
- **Call permissions**: `GET /{phone-number-id}/call_permissions?user_wa_id=…`, with the new User Phone Number field.
- **Flow metrics**: Meta's metric names (endpoint request count, error, error rate, latency, availability), granularities (day, hour, lifetime) and request format. Meta announced the deprecation of the Metrics API for 30 April 2026.

### Changed
- Flow template generation writes `data_api_version` **4.0**, the version Meta recommends (adds the optional flow token signature).
- Conversational automation **Commands** is a typed list (name, description). A saved text value is sent as written.

### Removed
- "Enable Welcome Message" (restored in 3.1.8).
- Flow "Exchange Data": `data_exchange` is an action Meta sends to your endpoint, not a Graph API request. Use the RINW Flow Trigger to answer it.

## [3.1.5] - 2026-12-02

### Fixed
- Conversational automation: ice breaker prompts can be removed again. **Clear Prompts** sends an empty list, and a saved JSON value of `[]` is sent as written. Leaving Prompts empty keeps them unchanged.

## [3.1.4] - 2026-12-02

### Fixed
- Six operations could not run because the node read fields it never defined. The fields now exist: **Update Display Name** (New Display Name), **Update Phone Settings** (Settings), **Set Business Public Key** (Public Key), **Update Commerce Settings** (Cart Enabled, Catalog Visible), business profile **Update Conversational Automation** (Enable Welcome Message, Prompts), **Upsert Message Templates** (Templates). **Get Business Account** gains its Fields option.
- Requests corrected to Meta's documented API: display name is sent as `new_display_name`; phone settings use `/{phone-number-id}/settings` (read and write); the business public key is set on `/{phone-number-id}/whatsapp_business_encryption` as `business_public_key`; business profile conversational automation uses `/{phone-number-id}/conversational_automation`.

### Changed
- Flow template generation writes Flow JSON **7.3** (was 5.0), the version the KPI platform uses.
- Typed fields replace optional JSON fields: **Prompts** is a list of texts; the call **SDP** fields are a session with SDP and SDP Type. Workflows that saved the earlier JSON text keep working.
- Template JSON, Request Body and Template Configuration are marked required (the node always parsed them).

### Removed
- "Automation JSON", "Commerce Settings JSON" and "Template Category": the node never read them.

## [3.1.3] - 2026-12-02

### Fixed
- RINW KPI and RINW KPI Trigger continue after the last response id (`after`), so responses that share a timestamp are never skipped.

## [3.1.2] - 2026-12-02

### Changed
- README: links to n8n use RINW Company's n8n partner link.
- Operation names no longer repeat the resource (for example Template → "Create", not "Create Template"). Operation values are unchanged, so existing workflows keep working.
- Icons have light and dark variants (the official RINW logo files, unchanged).

### Fixed
- The package passes n8n's community-package scan (`@n8n/scan-community-package`): item indexes on errors, paired items, `NodeApiError`, `usableAsTool`, password fields, sorted option lists.
- Conversational automation: the prompts placeholder follows Meta's format (an array of strings).

## [3.1.1] - 2026-12-02

### Changed
- Meta Graph API version: the **RINW Cloud API** credential and the **RINW** node now default to **v27.0** (was v24.0), the version RINW's Meta app uses. Credentials that already store another version keep it; set it to `v27.0` to update them.

## [3.1.0] - 2026-12-02

### Added
- **RINW KPI** node and **RINW KPI Trigger**, with **RINW KPI API** credentials: connect n8n to the KPI platform by RINW Company (api.rinw.sa). Read forms and responses, start a workflow on every new response, review applications.

### Fixed
- Icons are now the official RINW logo file, copied unchanged.
- Company details and copyright year in the README, licence and publishing notes now follow RINW Company's official records; example phone numbers are placeholders.

## [3.0.0] - 2026-12-02

### Changed (breaking)
- Package renamed from `n8n-nodes-bcdrllc` to `@rinwllc/n8n-nodes-rinwllc` and moved to RINW Company (RINWLLC).
- Node types renamed: `Bcdrllc` → `Rinwllc`, `BcdrllcTrigger` → `RinwllcTrigger`, `BcdrllcFlowTrigger` → `RinwllcFlowTrigger`; credential `bcdrllcApi` → `rinwllcApi`.
- Existing workflows must replace the old nodes with the new ones and re-select the credential.
- Icons, links and contact details updated to RINW (rinw.sa).

## [2.0.0] - 2024-12-24

### 🚀 Major Release - Complete WhatsApp Cloud API Coverage

This release represents a complete rewrite and expansion of the package, achieving 100% feature parity with the WhatsApp Cloud API.

### Added

#### Message Operations
- **Send Text Messages** with preview URL control
- **Send Media Messages**: images, videos, audio, voice notes, documents, stickers
- **Interactive Messages**:
  - Interactive Buttons (up to 3 quick reply buttons)
  - Interactive Lists (organized sections with multiple options)
  - WhatsApp Flows (NFM - New Forms Message)
- **Location Sharing** with name and address
- **Contact Sharing** with multiple contact cards
- **Product Messages**:
  - Send single product from catalog
  - Send multiple products (up to 30)
  - Send full catalog view
- **Reactions** to messages
- **Reply** to specific messages
- **Marketing Messages** with template support
- **Send Raw API Request** for custom endpoints

#### Flow Management (NEW)
- Create flows with name and categories
- Get single flow details
- List all flows for business account
- Update flow metadata (name)
- Update Flow JSON templates (multipart/form-data upload)
- Get flow assets with download URLs
- Publish flows to production
- Deprecate flows
- Delete flows
- Get flow performance metrics
- Migrate flows between business accounts
- **Generate Flow JSON Template** - Helper tool to create structured Flow templates with data-exchange actions

#### Template Management
- Create message templates
- Get template details
- List all templates with filtering
- Update templates
- Delete templates
- Compare templates across accounts
- Migrate templates between WABAs
- Unpause rejected templates
- **Upsert Message Templates** - Bulk create/update authentication templates

#### Business Profile
- Get business profile information
- Update business profile (description, address, email, websites, etc.)
- Get commerce settings
- Update commerce settings
- **Get Business Public Key** - Retrieve encryption public key for Flows

#### Phone Number Management
- Register phone numbers
- Deregister phone numbers
- Get phone number details
- List all phone numbers
- Get phone number settings
- Update phone number settings
- Update conversational automation
- Update display name

#### Call Operations
- Get call permissions for user
- Initiate voice/video calls
- Pre-accept call (early media)
- Accept call with SDP
- Reject call
- Terminate active call

#### QR Code Management
- Create QR codes with prefilled messages
- Get QR code details and analytics
- List all QR codes
- Update QR code message
- Delete QR codes

#### User Management
- Block users
- Unblock users
- Get list of blocked users

#### Media Operations
- Upload media files (< 100MB)
- Get media URL from media ID
- Download media files
- Delete uploaded media
- Create upload session for large files (> 25MB)
- Upload file chunks to session
- Get upload session status

#### Webhook & System
- Set app-level callback URL
- Set WABA alternate callback URL
- Delete WABA callback URL
- Set phone-level callback URL  
- Delete phone callback URL
- Get app access token
- Get WABA subscribed apps

#### Message Actions
- Mark messages as read
- Set typing indicators

#### Webhooks (Trigger Nodes)
- **RinwllcTrigger** - Receive message webhooks (text, media, interactive responses, etc.)
- **RinwllcFlowTrigger** - Handle Flow Data Exchange requests with encryption support

### Changed

- **BREAKING**: Upgraded to n8n API version 1
- **BREAKING**: Restructured operation organization by resource type
- Improved error handling with detailed error messages
- Enhanced parameter validation
- Better TypeScript type definitions
- Optimized request handling

### Fixed

- Flow JSON upload now uses proper multipart/form-data format
- Flow assets endpoint includes required fields parameter
- Media upload handles binary data correctly
- Webhook signature verification for Flow data exchange

### Technical Improvements

- Type-safe TypeScript implementation
- Comprehensive JSDoc comments
- Modular code organization
- Support for large file uploads (chunked upload sessions)
- Proper encryption/decryption for Flow webhooks
- JWT signature verification for webhook security

### Coverage

- ✅ **100% M GraphApiService parity** (67/67 methods)
- ✅ **100% PyWa API parity** (12/12 methods)
- ✅ **147+ operations** (up from ~50 in v1.0.0)

### Migration Guide from v1.0.0

#### Breaking Changes
1. **Operation Names**: Some operations have been renamed for clarity
   - `sendMessage` → `sendText`
   - `sendInteractive` → `sendInteractiveButtons` or `sendInteractiveList`
   
2. **Resource Organization**: Operations are now organized by resource type:
   - Message operations under "Message" resource
   - Template operations under "Template" resource
   - Flow operations under "Flow" resource
   - etc.

3. **Parameter Changes**: Some parameters have been restructured for better usability

#### Recommended Migration Steps
1. Review your existing workflows
2. Update operation selections to new names
3. Test thoroughly in development environment
4. Deploy to production

## [1.0.0] - 2024-12-XX

### Initial Release

- Basic WhatsApp Cloud API integration
- Send text messages
- Send media
- Template messages
- Basic webhook support

---

For more information, visit:
- **NPM Package**: https://www.npmjs.com/package/@rinwllc/n8n-nodes-rinwllc
- **GitHub Repository**: https://github.com/RINWLLC/n8n-nodes-rinwllc
- **Documentation**: https://rinw.sa

[3.1.9]: https://github.com/RINWLLC/n8n-nodes-rinwllc/compare/v3.1.8...v3.1.9
[3.1.8]: https://github.com/RINWLLC/n8n-nodes-rinwllc/compare/v3.1.7...v3.1.8
[3.1.7]: https://github.com/RINWLLC/n8n-nodes-rinwllc/compare/v3.1.6...v3.1.7
[3.1.6]: https://github.com/RINWLLC/n8n-nodes-rinwllc/compare/v3.1.5...v3.1.6
[3.1.5]: https://github.com/RINWLLC/n8n-nodes-rinwllc/compare/v3.1.4...v3.1.5
[3.1.4]: https://github.com/RINWLLC/n8n-nodes-rinwllc/compare/v3.1.3...v3.1.4
[3.1.3]: https://github.com/RINWLLC/n8n-nodes-rinwllc/compare/v3.1.2...v3.1.3
[3.1.2]: https://github.com/RINWLLC/n8n-nodes-rinwllc/compare/v3.1.1...v3.1.2
[3.1.1]: https://github.com/RINWLLC/n8n-nodes-rinwllc/compare/v3.1.0...v3.1.1
[3.1.0]: https://github.com/RINWLLC/n8n-nodes-rinwllc/compare/v3.0.0...v3.1.0
[3.0.0]: https://github.com/RINWLLC/n8n-nodes-rinwllc/compare/v2.0.4...v3.0.0
[2.0.0]: https://github.com/RINWLLC/n8n-nodes-rinwllc/compare/v1.0.0...v2.0.0
[1.0.0]: https://github.com/RINWLLC/n8n-nodes-rinwllc/releases/tag/v1.0.0
