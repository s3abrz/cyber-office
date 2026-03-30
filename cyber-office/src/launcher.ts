#!/usr/bin/env node

import { spawn, ChildProcess } from 'child_process';
import { createInterface } from 'readline';
import { platform } from 'os';

const SERVE_PORT = 5173;
const SERVE_PORT_STR = String(SERVE_PORT);
const WS_PORT = 8080;
const OPENCODE_PLUGIN_PATH = 'C:\\Users\\s3abrz\\Documents\\cyberOffice\\assets\\plugin\\dist\\index.js';

interface ProcessInfo {
  process: ChildProcess;
  name: string;
}

const processes: ProcessInfo[] = [];
const args = process.argv.slice(2);

function log(message: string, type: 'info' | 'success' | 'error' = 'info') {
  const timestamp = new Date().toLocaleTimeString();
  const prefix = type === 'success' ? '✓' : type === 'error' ? '✗' : '•';
  console.log(`[${timestamp}] ${prefix} ${message}`);
}

function startProcess(command: string, args: string[], name: string, cwd?: string): ChildProcess {
  log(`Starting ${name}...`, 'info');

  const proc = spawn(command, args, {
    cwd: cwd || process.cwd(),
    shell: true,
    stdio: 'inherit',
  });

  proc.on('error', (err) => {
    log(`Error starting ${name}: ${err.message}`, 'error');
  });

  proc.on('close', (code) => {
    log(`${name} exited with code ${code}`, code === 0 ? 'success' : 'error');
  });

  processes.push({ process: proc, name });
  return proc;
}

function openBrowser(url: string) {
  const command = platform() === 'win32' ? 'start' : platform() === 'darwin' ? 'open' : 'xdg-open';
  spawn(command, [url], { shell: true, detached: true });
  log(`Opening browser at ${url}`, 'success');
}

async function waitForPort(port: number, timeout: number = 30000): Promise<boolean> {
  const start = Date.now();
  
  while (Date.now() - start < timeout) {
    try {
      const net = await import('net');
      const socket = new net.Socket();
      
      await new Promise<void>((resolve, reject) => {
        socket.once('connect', () => {
          socket.destroy();
          resolve();
        });
        socket.once('error', () => {
          socket.destroy();
          reject(new Error('Port not ready'));
        });
        socket.connect(port, '127.0.0.1');
      });
      
      return true;
    } catch {
      await new Promise(r => setTimeout(r, 500));
    }
  }
  
  return false;
}

async function main() {
  const help = args.includes('--help') || args.includes('-h');
  
  if (help) {
    console.log(`
╔══════════════════════════════════════════════════════════╗
║            Cyber Office Launcher v1.0                    ║
╠══════════════════════════════════════════════════════════╣
║                                                          ║
║  Usage:                                                 ║
║    npm run launch [options]                              ║
║                                                          ║
║  Options:                                              ║
║    --ws-only      Start only WebSocket server           ║
║    --opencode, -o Start with OpenCode                    ║
║    --help, -h      Show this help                        ║
║                                                          ║
║  Examples:                                              ║
║    npm run launch         # Start frontend + WS         ║
║    npm run launch --ws-only    # WS server only         ║
║    npm run launch --opencode   # Full launch with OC    ║
║                                                          ║
╚══════════════════════════════════════════════════════════╝
`);
    return;
  }

  console.log(`
╔══════════════════════════════════════════════════════════╗
║            Cyber Office Launcher v1.0                    ║
╠══════════════════════════════════════════════════════════╣
║  Frontend:   http://127.0.0.1:${SERVE_PORT_STR}                     ║
║  WebSocket:  ws://localhost:${WS_PORT}                         ║
╚══════════════════════════════════════════════════════════╝
`);

  const withOpenCode = args.includes('--opencode') || args.includes('-o');
  const onlyWS = args.includes('--ws-only');

  log('Starting WebSocket server...', 'info');
  startProcess('npx', ['tsx', 'src/bridge/websocket-server.ts'], 'WebSocket Server');

  if (!onlyWS) {
    log('Starting Vite dev server...', 'info');
    startProcess('npx', ['vite', '--host', '127.0.0.1'], 'Vite Dev Server');
  }

  const wsReady = await waitForPort(WS_PORT);
  if (wsReady) {
    log('WebSocket server ready', 'success');
  } else {
    log('WebSocket server failed to start', 'error');
  }

  if (!onlyWS) {
    const viteReady = await waitForPort(SERVE_PORT);
    if (viteReady) {
      log('Vite dev server ready', 'success');
      openBrowser(`http://127.0.0.1:${SERVE_PORT}`);
    } else {
      log('Vite dev server failed to start', 'error');
    }
  }

  if (withOpenCode) {
    log('Starting OpenCode with plugin...', 'info');
    
    const opencodeArgs = [
      '--plugin',
      OPENCODE_PLUGIN_PATH,
      ...args.filter(a => a !== '--opencode' && a !== '-o')
    ];
    
    startProcess('opencode', opencodeArgs, 'OpenCode');
  }

  log('All services started!', 'success');
  console.log('\nPress Ctrl+C to stop all services\n');

  process.on('SIGINT', () => {
    log('Shutting down...', 'info');
    for (const { process: proc, name } of processes.reverse()) {
      log(`Stopping ${name}...`, 'info');
      proc.kill('SIGTERM');
    }
    process.exit(0);
  });
}

main().catch(err => {
  log(`Launcher error: ${err.message}`, 'error');
  process.exit(1);
});
