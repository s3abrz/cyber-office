# Agent Guide - Cyber Office Project

This file contains information for the next agent working on this project.

## Project Overview

**Purpose**: Visualize OpenCode AI agent activity in a cyberpunk-styled office environment.

**How it works**:
1. OpenCode plugin (`assets/plugin`) connects via WebSocket to the visualization server
2. WebSocket server (`cyber-office/src/bridge/websocket-server.ts`) broadcasts events to all clients
3. React frontend (`cyber-office`) displays agents as pixel characters in an office

## Current State

- ✅ Frontend runs on http://127.0.0.1:5173
- ✅ WebSocket server runs on ws://localhost:8080
- ✅ Plugin compiles successfully
- ✅ Agents spawn and show status
- ✅ Token tracking is implemented (estimated based on text length)

## Known Issues

- Token statistics may show estimated values rather than actual API responses (the plugin estimates based on message length)
- Launcher (CyberOfficeLauncher.exe) may need rebuilding for new paths

## Key Files

| File | Purpose |
|------|---------|
| `assets/plugin/src/plugin.ts` | Main plugin - handles OpenCode hooks, sends WS events |
| `cyber-office/src/bridge/websocket-server.ts` | WebSocket server - broadcasts events |
| `cyber-office/src/hooks/useAgentBridge.ts` | Frontend WS client - receives events |
| `cyber-office/src/components/FutureOffice.tsx` | Main office visualization |

## Starting the Project

### Option 1: Launcher (recommended)

**Windows (.bat):**
```bash
cd cyber-office
CyberOfficeLauncher.bat
```

**Or npm scripts:**
```bash
cd cyber-office
npm run launch        # Frontend + WebSocket
npm run launch:full  # + OpenCode
npm run launch:ws    # WebSocket only
```

### Option 2: Manual

```bash
# Terminal 1: WebSocket server
cd cyber-office
npm run dev:ws

# Terminal 2: Frontend  
npm run dev
```

Then open http://127.0.0.1:5173

## Connecting Plugin to OpenCode

**Method 1: Local plugin directory**

Copy plugin to:
```
~/.config/opencode/plugins/office-agents-visualizer/
```

Then in `~/.opencode/config.json`:
```json
{
  "plugins": ["office-agents-visualizer"]
}
```

**Method 2: Direct path**

In `~/.opencode/config.json`:
```json
{
  "plugins": [
    "C:\\Users\\s3abrz\\Documents\\cyberOffice\\assets\\plugin\\dist\\index.js"
  ]
}
```

## Making Changes

### Frontend changes
1. Edit files in `cyber-office/src/`
2. Changes hot-reload automatically

### Plugin changes
1. Edit `assets/plugin/src/plugin.ts`
2. Run `npm run build` in `assets/plugin`
3. Restart OpenCode to reload plugin

## Testing Token Tracking

1. Start both servers
2. Open http://127.0.0.1:5173
3. Run OpenCode with the plugin connected
4. Send a message or execute a tool
5. Check if token count updates in the UI

## Ports

| Port | Service |
|------|---------|
| 5173 | Vite dev server (frontend) |
| 8080 | WebSocket server |

## Next Steps (Suggested)

1. Fix token tracking to use actual API response tokens (not estimated)
2. Add proper agent identification from OpenCode events
3. Improve launcher to work with new directory structure
4. Add Linux/macOS launcher scripts
