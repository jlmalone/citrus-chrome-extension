# 🍊 Citrus Chrome Extension

Quick receipt capture from web pages, screenshots, and Amazon orders. Part of the Citrus Enterprise Platform.

## Features

- **Right-click Capture**: Save receipts from any webpage using context menus
- **Screenshot Capture**: Capture visible tab content as receipts
- **Amazon Import**: Automatically detect and import Amazon orders
- **Email Forwarding**: Forward receipt emails to `receipts@citrus.app`
- **Quick Search**: Find receipts instantly by title, merchant, or URL
- **Analytics Dashboard**: View spending trends and receipt statistics
- **Citrus Sync**: Automatic synchronization with Citrus API

## Quick Start

1. Install dependencies: `npm install`
2. Build the extension: `npm run build`
3. Load `dist` folder in Chrome (chrome://extensions/, Developer mode, Load unpacked)
4. Start capturing receipts!

See [INSTALLATION.md](INSTALLATION.md) for detailed setup instructions.

## Tech Stack

- **TypeScript**: Type-safe development
- **Chrome Extension Manifest V3**: Latest extension API
- **Chrome APIs**: Context menus, tabs, storage, notifications

## Project Structure

```
citrus-chrome-extension/
├── src/
│   ├── background/     # Service worker for background tasks
│   ├── content/        # Content scripts for webpage interaction
│   ├── popup/          # Extension popup UI
│   ├── types/          # TypeScript type definitions
│   └── utils/          # Shared utilities (storage, API client)
├── dist/               # Built extension (load this in Chrome)
├── icons/              # Extension icons
└── public/             # Static assets
```

## Development

```bash
# Install dependencies
npm install

# Build once
npm run build

# Watch mode (auto-rebuild)
npm run watch

# Clean build
npm run clean && npm run build

# Generate icons
npm run icons
```

## License

Part of Citrus Enterprise Platform.
