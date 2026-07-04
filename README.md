# WA Bridge

Extract WhatsApp Web credentials from browser and use them with [Baileys](https://github.com/WhiskeySockets/Baileys) to run a bot — without linking a new device.

## How it works

WhatsApp's new device-linking restrictions (passkey) make it hard to connect via QR alone. WA Bridge solves this by:

1. Opening WhatsApp Web in Puppeteer-controlled Chrome
2. Extracting IndexedDB + localStorage auth data directly from the browser session
3. Converting the raw browser credentials into Baileys' multi-file auth format using [`@whiskeysockets/baileys`](https://github.com/gobeyondpty/Baileys/tree/codex/browser-auth-bridge) (browser-auth-bridge fork)
4. Running a bot with those credentials — no QR scanning needed

## Prerequisites

- [Node.js](https://nodejs.org/) >= 18
- [npm](https://www.npmjs.com/)
- Chrome installed (Puppeteer will use your installed Chrome)

## Installation

```bash
npm install
npm install @whiskeysockets/baileys@gobeyondpty/Baileys#codex/browser-auth-bridge
```

## Usage

### 1. Extract credentials from WhatsApp Web

```bash
node extract.mjs
```

This opens a Chrome window. Scan the QR code with WhatsApp on your phone and wait — the script will detect the login, extract all keys, and save them to `./baileys_auth/`.

### 2. Run the bot

Close the Chrome window, then:

```bash
node bot.mjs
```

The bot connects using the extracted credentials. It will automatically reconnect on disconnect (with delays for conflict errors).

## Project structure

```
wa-bridge/
├── extract.mjs         # Puppeteer script to extract browser auth
├── bot.mjs             # Baileys bot entrypoint
├── baileys_auth/       # Extracted credentials (generated)
├── package.json
└── README.md
```

## Troubleshooting

| Issue | Fix |
|---|---|
| `protocolTimeout` error | Make sure Chrome stays open until you scan the QR |
| Status `440` (conflict) | Close the Chrome window before running `bot.mjs` |
| Puppeteer fails to launch | Set `CHROME_PATH` env var to your Chrome executable |
| npm install hangs | Use `--timeout=180000` flag |

## License

ISC
