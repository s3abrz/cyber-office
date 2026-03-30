# Installation Guide

Complete installation instructions for Cyber Office plugin.

## Prerequisites

- [OpenCode](https://opencode.ai) installed
- Node.js 18 or higher
- Windows, Linux, or macOS

## Quick Start

### Running Cyber Office

**Windows (Launcher):**
```bash
cd cyber-office
CyberOfficeLauncher.bat
```

**Or npm:**
```bash
cd cyber-office
npm run launch        # Frontend + WebSocket
npm run launch:full  # + OpenCode
```

Open http://127.0.0.1:5173 in your browser.

### Connecting the Plugin

**Method 1: Copy to plugin directory**

Copy the plugin folder:
```
~/.config/opencode/plugins/office-agents-visualizer/
```

Then add to `~/.opencode/config.json`:
```json
{
  "plugins": ["office-agents-visualizer"]
}
```

**Method 2: Direct path**

```json
{
  "plugins": [
    "C:\\Users\\s3abrz\\Documents\\cyberOffice\\assets\\plugin\\dist\\index.js"
  ]
}
```

## Manual Installation

### Step 1: Install Dependencies

```bash
# Frontend
cd cyber-office
npm install

# Plugin
cd ../assets/plugin
npm install
npm run build
```

### Step 2: Configure OpenCode

Add the plugin to `~/.opencode/config.json` (see above).

### Step 3: Start the Application

```bash
# Terminal 1: WebSocket server
cd cyber-office
npm run dev:ws

# Terminal 2: UI
npm run dev
```

## Verifying Installation

1. Open browser to http://127.0.0.1:5173
2. You should see the cyberpunk office
3. Start OpenCode with the plugin enabled
4. Look for `[OfficeAgents]` messages in console
5. Agent should appear in the office visualization

## Port Configuration

| Port | Service | Default |
|------|---------|---------|
| 5173 | Vite dev server | http://127.0.0.1:5173 |
| 8080 | WebSocket server | ws://localhost:8080 |

## Troubleshooting

### Port Already in Use

```bash
# Find process using port (Windows)
netstat -ano | findstr :8080
netstat -ano | findstr :5173

# Kill the process
taskkill /PID <PID> /F
```

### Plugin Not Loading

1. Check OpenCode console for errors
2. Verify path in `~/.opencode/config.json` points to `dist/index.js`
3. Ensure plugin was built: `ls assets/plugin/dist/`

### Browser Shows Blank Page

1. Check if Vite started: `netstat -ano | findstr :5173`
2. Verify no errors in browser console (F12)
3. Try http://127.0.0.1:5173 instead of localhost

## Uninstall

1. Remove plugin entry from `~/.opencode/config.json`
2. Delete the project folder (optional)
