# Micro-Agent 001: Initial Project Documentation

## 1. Check completion
```bash
[ -f .claude/completed/001 ] && echo "✅ Done $(cat .claude/completed/001)" && exit 0
```

## 2. Task
Create ONE file: `CLAUDE_AGENT_PROMPT.md`

Content:
```markdown
# Citrus Chrome Extension - AI Agent Instructions

## Project Overview
Chrome extension for Citrus receipt management. Enables quick receipt capture, automatic page detection, and integration with Citrus platform directly from the browser.

## Technology Stack
- **Platform**: Chrome Extension Manifest V3
- **Language**: TypeScript / JavaScript
- **Build**: Webpack / Vite (check package.json)
- **UI**: React (popup/options pages)
- **Storage**: Chrome Storage API

## Project Structure
```
citrus-chrome-extension/
├── src/
│   ├── background/     # Service worker
│   ├── content/        # Content scripts
│   ├── popup/          # Extension popup UI
│   ├── options/        # Options/settings page
│   └── utils/          # Shared utilities
├── public/
│   ├── manifest.json   # Extension manifest
│   └── icons/          # Extension icons
└── package.json        # Dependencies
```

## Development Guidelines

### Code Standards
1. **Manifest V3**: Use latest Chrome extension APIs
2. **Permissions**: Request minimal required permissions
3. **Content Script Safety**: Avoid breaking host pages
4. **Privacy**: Handle user data securely
5. **Performance**: Minimal impact on browser

### Testing Your Changes
```bash
npm run build       # Must pass before completion
npm run dev         # Development build with watch
```

### Loading Extension for Testing
1. Build the extension
2. Open `chrome://extensions`
3. Enable "Developer mode"
4. Click "Load unpacked"
5. Select the `dist/` or `build/` folder

### Branch Strategy
- **Main branch**: `main`
- **Agent branches**: `claude/agent-{NUMBER}-{description}`
- **Pull Requests**: Always create PRs to main

## Common Tasks

### Adding Features to Popup
1. Update `src/popup/` components
2. Test in extension popup (320x600px typical)
3. Ensure fast load time
4. Handle offline states

### Content Script Development
1. Add scripts to `src/content/`
2. Register in manifest.json
3. Use isolated world (avoid conflicts)
4. Test on multiple websites

### Background Service Worker
1. Update `src/background/`
2. Handle extension events
3. Manage state and storage
4. Test lifecycle events

### Adding Permissions
1. Update manifest.json
2. Document why permission needed
3. Request at appropriate time
4. Handle permission denials

## Important Notes
- Chrome Manifest V3 required (V2 deprecated)
- Content scripts run in isolated world
- Service worker replaces background pages
- Storage sync vs local (choose appropriately)
- Related: Citrus web app, mobile apps, backend

## Available Commands
Check `package.json`:
```bash
npm run dev     # Development build (watch mode)
npm run build   # Production build
npm run test    # Tests
```

## Extension Manifest
Key sections to maintain:
- **name/version**: Extension identity
- **permissions**: Minimal required set
- **host_permissions**: Specific domains if needed
- **content_scripts**: Injection configuration
- **background**: Service worker setup

## Current Priorities
1. Improve receipt capture flow
2. Add context menu integration
3. Enhance popup UI/UX
4. Optimize content script performance
5. Update documentation

## Testing Checklist
- [ ] Popup loads and functions
- [ ] Content scripts don't break pages
- [ ] Background service worker stable
- [ ] Permissions requested appropriately
- [ ] Storage sync works correctly
- [ ] Icons display properly
- [ ] Build produces valid extension

---

**Last Updated**: 2025-11-19
**Maintained By**: Micro-Agent 001
```

## 3. Verification
```bash
npm run build
if [ $? -ne 0 ]; then
  echo "❌ Build failed. Review errors and fix code."
  exit 1
fi
```

## 4. Mark Complete
```bash
echo "$(date) - Verified" > .claude/completed/001
```

## 5. Create Pull Request
```bash
git checkout -b claude/agent-001-initial-setup
git add CLAUDE_AGENT_PROMPT.md .claude/completed/001 .claude/agents/001-initial-setup.md
git commit -m "feat: Agent 001 - Initial Project Documentation

- Created CLAUDE_AGENT_PROMPT.md for Chrome extension
- Documented Manifest V3 patterns
- Verified build successful

🤖 Generated with Claude Code (Verified Build)"
git push -u origin claude/agent-001-initial-setup

gh pr create \
  --title "Agent 001: Initial Project Documentation" \
  --body "## Summary
- Created \`CLAUDE_AGENT_PROMPT.md\` for AI agents
- ✅ Build verification: PASSED
- ✅ Completion marker: \`.claude/completed/001\`

🤖 Generated with Claude Code" \
  --base main
```
