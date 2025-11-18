# Citrus Chrome Extension - Installation Guide

## Features

- **Right-click capture**: Save receipts from any webpage using the context menu
- **Screenshot capture**: Capture visible tab as a receipt
- **Amazon order import**: Automatically detect and import Amazon orders
- **Email forwarding**: Forward receipt emails to `receipts@citrus.app`
- **Quick search**: Search through all your captured receipts
- **Mini analytics**: View receipt statistics and trends
- **Sync to Citrus**: Automatically sync receipts to Citrus API

## Installation

### Load the Extension in Chrome

1. Open Chrome and navigate to `chrome://extensions/`
2. Enable **Developer mode** (toggle in the top right)
3. Click **Load unpacked**
4. Select the `dist` folder from this project
5. The Citrus extension should now appear in your extensions list

### Configure API Settings

1. Click the Citrus extension icon in your toolbar
2. Go to the **Settings** tab
3. Enter your Citrus API key (optional - extension works without it)
4. Click **Save Settings**
5. Click **Test Connection** to verify your API key works

## Usage

### Capture Receipts

**From Context Menu (Right-click)**:
- Right-click anywhere on a webpage → "🍊 Capture receipt from this page"
- Select text and right-click → "🍊 Capture selected text as receipt"
- Right-click on a link → "🍊 Capture link as receipt"
- Right-click anywhere → "🍊 Capture screenshot as receipt"

**From Popup**:
- Click the extension icon
- Click "📄 Capture Page" or "📸 Screenshot"

### Import Amazon Orders

1. Navigate to your Amazon order history page
2. A floating "🍊 Import Orders to Citrus" button will appear
3. Click the button to automatically import all visible orders

### Search Receipts

1. Click the extension icon
2. Use the search bar at the top to find receipts by title, merchant, or URL

### View Analytics

1. Click the extension icon
2. Go to the **Analytics** tab
3. View total receipts, amount spent, and breakdown by source

### Email Forwarding

Forward receipt emails to: **receipts@citrus.app**

1. Click the extension icon
2. Go to **Settings** tab
3. Click "📋 Copy Email" to copy the forwarding address
4. Set up email forwarding in your email client

## Syncing

- Receipts automatically sync to the Citrus API if you've configured an API key
- Manual sync: Settings → "🔄 Sync Now"
- Auto-sync runs every 5 minutes for pending receipts

## Development

### Build the Extension

```bash
npm install
npm run build
```

### Watch Mode

```bash
npm run watch
```

### Clean Build

```bash
npm run clean
npm run build
```

## Troubleshooting

**Extension doesn't load**: Make sure you're loading the `dist` folder, not the root project folder

**Sync not working**: Verify your API key in Settings and click "Test Connection"

**Amazon import not working**: Make sure you're on an Amazon order history page

**Screenshots not capturing**: Grant the extension permission to capture the active tab

## Support

For issues or questions, please refer to the main Citrus documentation.
