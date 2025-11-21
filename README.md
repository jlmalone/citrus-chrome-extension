# 🍊 Citrus Chrome Extension

Quick receipt capture from web pages, screenshots, Amazon orders, and email forwarding.

## Overview

The Citrus Chrome Extension makes it easy to capture and organize receipts from anywhere on the web. Save purchase confirmations, order details, and receipts with just a right-click, and sync everything to your Citrus account.

## Features

- **Right-Click Capture**: Save any webpage as a receipt with context menu
- **Screenshot Capture**: Capture visual receipts with one click
- **Amazon Import**: Automatic order extraction from Amazon order pages
- **Email Receipts**: Parse and import emailed receipts
- **Quick Search**: Fast search through all your saved receipts
- **Mini Analytics**: Track your receipt collection with built-in analytics
- **Auto-Sync**: Automatically sync to Citrus cloud platform

## Quick Start

1. **Build the extension**:
   ```bash
   npm install
   npm run build
   ```

2. **Generate icons**: Open `icons/generate-pngs.html` in browser and download the PNG files

3. **Load in Chrome**:
   - Open `chrome://extensions/`
   - Enable "Developer mode"
   - Click "Load unpacked"
   - Select this directory

4. **Configure**: Click the extension icon, go to Settings, and enter your Citrus API credentials

See [BUILD.md](BUILD.md) for detailed instructions.

## Usage

### Capture Receipts
- Right-click on any page and select "Save Receipt to Citrus"
- Right-click and select "Capture Screenshot to Citrus" for visual receipts
- Select text and right-click to save just the selection

### Amazon Orders
- Visit any Amazon order details page
- Click the "🍊 Save to Citrus" button that appears
- Order details are automatically extracted

### Search & Manage
- Click the extension icon to open the popup
- Use the search box to find receipts
- View analytics and sync status
- Configure settings and API connection

## Architecture

- **TypeScript**: Type-safe development
- **Manifest V3**: Modern Chrome extension architecture
- **Modular Design**: Clean separation of concerns
- **Offline-First**: Local storage with cloud sync

## Development

```bash
# Install dependencies
npm install

# Build once
npm run build

# Watch mode for development
npm run watch

# Clean build
npm run clean
```

## Project Structure

```
├── manifest.json          # Extension configuration
├── popup.html            # Popup interface
├── src/
│   ├── background.ts     # Service worker
│   ├── popup.ts          # Popup logic
│   ├── content-amazon.ts # Amazon integration
│   └── utils/            # Shared utilities
├── icons/                # Extension icons
└── dist/                 # Compiled output
```

## API Integration

The extension syncs with the Citrus API:
- POST `/receipts` - Create new receipt
- GET `/health` - Check API status

Configure your API endpoint and key in the extension settings.

## License

Part of Citrus Enterprise Platform.

## Support

For issues and questions, please refer to the BUILD.md documentation.
