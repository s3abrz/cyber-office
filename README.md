
<img width="1915" height="904" alt="Screenshot_47" src="https://github.com/user-attachments/assets/5b920f1a-2f0f-4615-9a16-a41e24bb0dfb" />

# Cyber Office - OpenCode Agent Visualization

<p align="center">
  <img src="https://img.shields.io/badge/Platform-Windows-blue" alt="Platform">
  <img src="https://img.shields.io/badge/Platform-Linux-green" alt="Platform">
  <img src="https://img.shields.io/badge/Platform-macOS-orange" alt="Platform">
  <img src="https://img.shields.io/badge/OpenCode-Plugin-purple" alt="OpenCode">
</p>

Cyberpunk-styled office visualization for OpenCode AI agents. Watch your agents work in real-time as pixel characters in a futuristic office environment.

## Features

- **Real-time Visualization**: Watch agents move around the office as they work
- **Agent Status Tracking**: See what each agent is doing (typing, reading, running)
- **Token Usage Monitoring**: Track token consumption per agent
- **Cyberpunk Aesthetic**: Neon-lit office with animated characters
- **Role-based Agents**: Coders, Explorers, Builders, Reviewers with unique behaviors
- **Auto-connect**: Plugin automatically connects when OpenCode starts

## Quick Start

### Option 1: Launcher (Recommended)

**Windows:**
```bash
cd cyber-office
CyberOfficeLauncher.bat
```

Or double-click `CyberOfficeLauncher.bat` in File Explorer.

Options:
- `CyberOfficeLauncher.bat --ws-only` — только WS сервер
- `CyberOfficeLauncher.bat --opencode` — с OpenCode

**Or use npm scripts:**
```bash
cd cyber-office
npm run launch        # Frontend + WebSocket
npm run launch:ws    # Только WS сервер
npm run launch:full  # Frontend + WS + OpenCode
```

### Option 2: Manual

```bash
# Terminal 1: Start WebSocket server (port 8080)
cd cyber-office
npm run dev:ws

# Terminal 2: Start UI (port 5173)
npm run dev
```

Then open http://127.0.0.1:5173 in your browser.

### Connecting the Plugin

**Option 1: Local plugin**

Place the plugin in OpenCode's plugin directory:
```
~/.config/opencode/plugins/office-agents-visualizer/
```

Or use via config by specifying the path:
```json
{
  "plugins": [
    "C:\\Users\\s3abrz\\Documents\\cyberOffice\\assets\\plugin\\dist\\index.js"
  ]
}
```

**Option 2: npm package**

Publish to npm and add to config:
```json
{
  "plugins": ["office-agents-visualizer"]
}
```

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      Cyber Office UI                         │
│                   (http://127.0.0.1:5173)                    │
│                                                             │
│  ┌─────────┐    WebSocket    ┌─────────────────────────┐  │
│  │  React  │ ◄────────────── │  WebSocket Server :8080  │  │
│  │   App   │                 │  (websocket-server.ts)    │  │
│  └─────────┘                 └───────────┬─────────────┘  │
└──────────────────────────────────────────┼─────────────────┘
                                           │
                       ┌────────────────────┼────────────────────┐
                       │                    │                    │
                       ▼                    ▼                    ▼
               ┌──────────────┐    ┌──────────────┐    ┌──────────────┐
               │   OpenCode   │    │   OpenCode   │    │   OpenCode   │
               │   (Agent)    │    │   (Agent)    │    │   (Agent)    │
               └──────────────┘    └──────────────┘    └──────────────┘
                       │
                       ▼
               ┌──────────────┐
               │ OpenCode     │
               │ Plugin       │
               │ (assets/plugin)│
               └──────────────┘
```

## Agent Roles

| Role | Color | Behavior | Goes To |
|------|-------|----------|---------|
| `coder` | Magenta | Writing/editing code | Workstation |
| `explorer` | Cyan | Web search/fetch | Hologram terminal |
| `builder` | Yellow | Building/installing | Robot station |
| `reviewer` | Green | Analyzing code | Review desk |

## Project Structure

```
cyberOffice/
├── cyber-office/              # Frontend + WebSocket server
│   ├── src/
│   │   ├── App.tsx            # Main React component
│   │   ├── bridge/
│   │   │   ├── websocket-server.ts  # WebSocket server (:8080)
│   │   │   └── client.ts            # Bridge client
│   │   ├── components/        # React components
│   │   │   ├── FutureOffice.tsx
│   │   │   ├── AgentSprite.tsx
│   │   │   ├── DashboardStats.tsx
│   │   │   └── ...
│   │   └── hooks/
│   │       └── useAgentBridge.ts    # WebSocket hook
│   ├── public/                # Static assets
│   ├── dist/                  # Built files
│   └── CyberOfficeLauncher.exe # Windows launcher
├── assets/
│   ├── characters/            # Agent sprites (frames + animated)
│   ├── objects/               # Office objects (desks, terminals, etc.)
│   ├── tiles/                 # Floor/wall tiles
│   └── plugin/                # OpenCode plugin
│       ├── src/
│       │   ├── plugin.ts      # Main plugin entry
│       │   └── index.ts       # Exports
│       └── dist/              # Compiled JS (for OpenCode)
└── README.md
```

## Configuration

### WebSocket Events

The plugin sends these events to the visualization:

| Event | Description | Payload |
|-------|-------------|---------|
| `agent:spawn` | New agent created | `{ name, role }` |
| `agent:remove` | Agent removed | - |
| `agent:status` | Status changed | `{ status, task }` |
| `agent:token` | Token usage update | `{ used, max, prompt, completion }` |
| `agent:move` | Agent position changed | `{ x, y }` |
| `bridge:connected` | Bridge connected | - |

## Development

### Prerequisites

- Node.js 18+
- OpenCode installed

### Setup

```bash
# Install frontend dependencies
cd cyber-office
npm install

# Install plugin dependencies and build
cd ../assets/plugin
npm install
npm run build
```

### Available Scripts

```bash
# Frontend only
npm run dev           # Start Vite dev server (port 5173)
npm run dev:ws        # Start WebSocket server (port 8080)
npm run dev:full      # Start both dev servers

# Launcher (recommended)
npm run launch        # Start frontend + WS server
npm run launch:ws     # WS server only
npm run launch:full   # Start frontend + WS + OpenCode

# Build
npm run build         # Production build
```

### Rebuilding the Plugin

After making changes to the plugin:

```bash
cd assets/plugin
npm run build
```

The compiled plugin will be in `assets/plugin/dist/index.js`.

## Troubleshooting

### Plugin not connecting

1. Make sure WebSocket server is running: `netstat -ano | findstr :8080`
2. Check if port 8080 is free
3. Check OpenCode console for `[OfficeAgents]` messages

### Browser shows blank page

1. Make sure Vite started: `netstat -ano | findstr :5173`
2. Check browser console (F12) for errors
3. Try http://127.0.0.1:5173 instead of localhost

### Token statistics not showing

1. Verify WebSocket connection in browser console
2. Check `[OfficeAgents]` logs in OpenCode
3. Ensure plugin is sending events (look for `agent:token` messages)

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Update documentation if needed
5. Submit a pull request

## License

MIT License - see LICENSE file for details
