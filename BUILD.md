# Build Instructions

## Prerequisites
- Node.js (v16 or later)
- npm or yarn

## Installation

1. Install dependencies:
```bash
npm install
```

2. Generate icon PNG files:
   - Open `icons/generate-pngs.html` in your browser
   - Click each button to download icon16.png, icon48.png, and icon128.png
   - Save them in the `icons/` directory

## Building

Build the TypeScript files:
```bash
npm run build
```

This will compile all TypeScript files to JavaScript in the `dist/` directory.

## Loading in Chrome

1. Open Chrome and navigate to `chrome://extensions/`
2. Enable "Developer mode" (toggle in top right)
3. Click "Load unpacked"
4. Select the `citrus-chrome-extension` directory
5. The extension should now appear in your extensions list

## Development

To watch for changes and rebuild automatically:
```bash
npm run watch
```

After making changes, click the refresh icon on the extension card in `chrome://extensions/`.

## Project Structure

```
citrus-chrome-extension/
├── manifest.json           # Extension manifest
├── popup.html             # Popup UI
├── icons/                 # Extension icons
├── src/
│   ├── background.ts      # Service worker
│   ├── popup.ts           # Popup logic
│   ├── content-amazon.ts  # Amazon content script
│   └── utils/
│       ├── api.ts         # Citrus API sync
│       ├── capture.ts     # Screenshot/content capture
│       ├── storage.ts     # Local storage
│       └── email-parser.ts # Email receipt parser
└── dist/                  # Compiled JavaScript (generated)
```

## Features

### 1. Right-Click Capture
- Right-click on any page
- Select "Save Receipt to Citrus" to capture page content
- Select "Capture Screenshot to Citrus" to save a screenshot
- Select "Save Selection to Citrus" to save selected text

### 2. Amazon Order Import
- Navigate to an Amazon order details page
- Click the "🍊 Save to Citrus" button that appears
- Order details will be extracted and saved

### 3. Quick Search
- Click the extension icon
- Use the search box to find saved receipts
- Click any receipt to view details

### 4. Analytics
- Click the extension icon
- Switch to the "Analytics" tab
- View receipt statistics and sync status
- Click "Sync All" to sync pending receipts

### 5. Settings
- Click the extension icon
- Switch to the "Settings" tab
- Configure API endpoint and API key
- Enable/disable auto-sync and notifications
- Click "Test" to verify connection

## Configuration

### API Setup
1. Open the extension popup
2. Go to Settings tab
3. Enter your Citrus API endpoint (e.g., `https://api.citrus.example.com`)
4. Enter your API key
5. Enable auto-sync if desired
6. Click "Save Settings"
7. Click "Test" to verify the connection

## Troubleshooting

### Extension won't load
- Ensure all TypeScript files are compiled (`npm run build`)
- Check that icon PNG files exist in the `icons/` directory
- Check the Chrome console for errors

### Screenshots not capturing
- Ensure the extension has the `activeTab` permission
- Try refreshing the page and trying again

### Amazon button not appearing
- Ensure you're on an Amazon order details page
- Check the content script is running (Chrome DevTools > Sources)

### Sync not working
- Verify API endpoint and key in Settings
- Click "Test" to check connection
- Check browser console for error messages

## Email Receipt Forwarding

To import receipts from email:
1. Forward receipt emails to your designated Citrus email address
2. The Citrus backend will process and make them available via the API
3. Or copy/paste email content into the extension (feature can be extended)

## Development Notes

- The extension uses Manifest V3
- TypeScript is compiled to ES2020 modules
- Local storage is used for offline receipt storage
- Background service worker handles context menus and coordination
- Content scripts inject into Amazon pages only

## Permissions Explained

- `contextMenus`: Right-click menu options
- `activeTab`: Access current tab for capture
- `tabs`: Tab management
- `storage`: Local receipt storage
- `notifications`: Success/error notifications
- `clipboardRead`: Future clipboard import feature
- `host_permissions`: Access web pages for content extraction
