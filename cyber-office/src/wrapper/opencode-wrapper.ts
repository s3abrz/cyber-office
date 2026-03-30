#!/usr/bin/env node

/**
 * OpenCode Wrapper - запускает OpenCode и отправляет события в Cyber Office
 * 
 * Использование:
 *   npx tsx src/wrapper/opencode-wrapper.ts
 *   npx tsx src/wrapper/opencode-wrapper.ts --port 8080 --verbose
 */

import { spawn, ChildProcess } from 'child_process';
import AgentBridgeClient from '../bridge/client';
import { AgentStatus } from '../types';

interface ParsedAction {
  status: AgentStatus;
  task: string;
}

const patterns: { regex: RegExp; status: AgentStatus; task: (match: string[]) => string }[] = [
  // Typing patterns
  { regex: /Writing\s+(.+)/i, status: 'typing', task: (m) => `Writing ${m[1]}` },
  { regex: /Editing\s+(.+)/i, status: 'typing', task: (m) => `Editing ${m[1]}` },
  { regex: /Creating\s+(.+)/i, status: 'typing', task: (m) => `Creating ${m[1]}` },
  { regex: /Updating\s+(.+)/i, status: 'typing', task: (m) => `Updating ${m[1]}` },
  { regex: /Applying\s+(.+)/i, status: 'typing', task: (m) => `Applying ${m[1]}` },
  { regex: /Adding\s+(.+)/i, status: 'typing', task: (m) => `Adding ${m[1]}` },
  { regex: /Removing\s+(.+)/i, status: 'typing', task: (m) => `Removing ${m[1]}` },
  
  // Reading patterns
  { regex: /Reading\s+(.+)/i, status: 'reading', task: (m) => `Reading ${m[1]}` },
  { regex: /Searching\s+(.+)/i, status: 'reading', task: (m) => `Searching ${m[1]}` },
  { regex: /Finding\s+(.+)/i, status: 'reading', task: (m) => `Finding ${m[1]}` },
  { regex: /Analyzing\s+(.+)/i, status: 'reading', task: (m) => `Analyzing ${m[1]}` },
  { regex: /Scanning\s+(.+)/i, status: 'reading', task: (m) => `Scanning ${m[1]}` },
  { regex: /Exploring\s+(.+)/i, status: 'reading', task: (m) => `Exploring ${m[1]}` },
  
  // Running patterns
  { regex: /Running\s+(.+)/i, status: 'running', task: (m) => `Running ${m[1]}` },
  { regex: /Executing\s+(.+)/i, status: 'running', task: (m) => `Executing ${m[1]}` },
  { regex: /Building\s+(.+)/i, status: 'running', task: (m) => `Building ${m[1]}` },
  { regex: /Installing\s+(.+)/i, status: 'running', task: (m) => `Installing ${m[1]}` },
  { regex: /Compiling\s+(.+)/i, status: 'running', task: (m) => `Compiling ${m[1]}` },
  { regex: /Testing\s+(.+)/i, status: 'running', task: (m) => `Testing ${m[1]}` },
  { regex: /Linting\s+(.+)/i, status: 'running', task: (m) => `Linting ${m[1]}` },
  { regex: /Committing\s+(.+)/i, status: 'running', task: (m) => `Committing ${m[1]}` },
  
  // Waiting patterns
  { regex: /Awaiting\s+(.+)/i, status: 'waiting', task: (m) => `Awaiting ${m[1]}` },
  { regex: /Waiting\s+(.+)/i, status: 'waiting', task: (m) => `Waiting ${m[1]}` },
  { regex: /Confirm\s+(.+)/i, status: 'waiting', task: (m) => `Confirm ${m[1]}` },
  { regex: /Approve\s+(.+)/i, status: 'waiting', task: (m) => `Approve ${m[1]}` },
];

export class OpenCodeWrapper {
  private agentId: string;
  private bridge: AgentBridgeClient;
  private process: ChildProcess | null = null;
  private currentStatus: AgentStatus = 'idle';
  private currentTask: string = 'Initializing...';
  private verbose: boolean;
  private idleTimeout: NodeJS.Timeout | null = null;
  private idleThreshold: number = 10000;

  constructor(port: number = 8080, verbose: boolean = false) {
    this.agentId = `opencode-${Date.now()}`;
    this.bridge = new AgentBridgeClient({ port });
    this.verbose = verbose;
  }

  async start(opencodeArgs: string[] = []) {
    console.log(`[Wrapper] Connecting to Cyber Office bridge...`);
    
    try {
      await this.bridge.connect();
      console.log(`[Wrapper] Connected to Cyber Office`);
    } catch (err) {
      console.error(`[Wrapper] Failed to connect to bridge. Is Cyber Office running with WebSocket server?`);
      console.error(`[Wrapper] Run: npm run dev:ws`);
      process.exit(1);
    }

    this.bridge.spawnAgent(this.agentId, 'OpenCode', 'coder', '#00d4ff');
    this.bridge.updateStatus(this.agentId, 'reading', 'Starting OpenCode...');

    const opencodeCommand = this.findOpenCodeCommand();
    
    console.log(`[Wrapper] Starting: ${opencodeCommand} ${opencodeArgs.join(' ')}`);

    this.process = spawn(opencodeCommand, opencodeArgs, {
      stdio: ['pipe', 'pipe', 'pipe'],
      shell: true,
      env: { ...process.env },
    });

    this.process.stdout?.on('data', (data: Buffer) => {
      const lines = data.toString().split('\n').filter(l => l.trim());
      for (const line of lines) {
        this.parseOutput(line, 'stdout');
      }
    });

    this.process.stderr?.on('data', (data: Buffer) => {
      const lines = data.toString().split('\n').filter(l => l.trim());
      for (const line of lines) {
        this.parseOutput(line, 'stderr');
      }
    });

    this.process.on('close', (code) => {
      console.log(`[Wrapper] OpenCode exited with code ${code}`);
      this.cleanup();
    });

    this.process.on('error', (err) => {
      console.error(`[Wrapper] Process error:`, err);
      this.cleanup();
    });

    process.on('SIGINT', () => {
      console.log('\n[Wrapper] Received SIGINT, shutting down...');
      this.cleanup();
      process.exit(0);
    });
  }

  private findOpenCodeCommand(): string {
    const commands = ['opencode', 'npx opencode', 'node ./node_modules/opencode/bin/opencode.js'];
    
    for (const cmd of commands) {
      try {
        const result = spawn('which', [cmd.split(' ')[0]], { shell: true });
        if (result.exitCode === 0) {
          return cmd;
        }
      } catch {}
    }
    
    return 'opencode';
  }

  private parseOutput(line: string, source: 'stdout' | 'stderr') {
    if (this.verbose) {
      console.log(`[${source}] ${line}`);
    }

    const action = this.detectAction(line);
    
    if (action) {
      this.updateStatus(action.status, action.task);
      this.resetIdleTimeout();
    }

    this.updateIdleState(line);
  }

  private detectAction(line: string): ParsedAction | null {
    for (const pattern of patterns) {
      const match = line.match(pattern.regex);
      if (match) {
        return {
          status: pattern.status,
          task: pattern.task(match),
        };
      }
    }
    return null;
  }

  private updateStatus(status: AgentStatus, task: string) {
    if (status === this.currentStatus && task === this.currentTask) {
      return;
    }

    this.currentStatus = status;
    this.currentTask = task;

    if (this.verbose) {
      console.log(`[Wrapper] Status: ${status} - ${task}`);
    }

    this.bridge.updateStatus(this.agentId, status, task);
  }

  private updateIdleState(line: string) {
    if (line.toLowerCase().includes('ready') || 
        line.toLowerCase().includes('waiting for input') ||
        line.toLowerCase().includes('complete')) {
      this.updateStatus('idle', 'Ready');
    }
  }

  private resetIdleTimeout() {
    if (this.idleTimeout) {
      clearTimeout(this.idleTimeout);
    }

    this.idleTimeout = setTimeout(() => {
      if (this.currentStatus !== 'idle' && this.currentStatus !== 'waiting') {
        this.updateStatus('idle', 'Idle - awaiting next task');
      }
    }, this.idleThreshold);
  }

  private cleanup() {
    if (this.idleTimeout) {
      clearTimeout(this.idleTimeout);
    }

    this.bridge.removeAgent(this.agentId);
    this.bridge.disconnect();

    if (this.process) {
      this.process.kill();
    }
  }
}

const args = process.argv.slice(2);
let port = 8080;
let verbose = false;
let opencodeArgs: string[] = [];

for (let i = 0; i < args.length; i++) {
  if (args[i] === '--port' && args[i + 1]) {
    port = parseInt(args[i + 1], 10);
    i++;
  } else if (args[i] === '--verbose' || args[i] === '-v') {
    verbose = true;
  } else if (args[i] === '--help' || args[i] === '-h') {
    console.log(`
OpenCode Wrapper - Cyber Office Integration

Usage:
  npx tsx src/wrapper/opencode-wrapper.ts [options] [-- opencode-args...]

Options:
  --port <n>     WebSocket port (default: 8080)
  --verbose, -v   Show all output
  --help, -h      Show this help

Examples:
  npx tsx src/wrapper/opencode-wrapper.ts
  npx tsx src/wrapper/opencode-wrapper.ts --port 9000 -v
  npx tsx src/wrapper/opencode-wrapper.ts --verbose -- --dangerously-skip-permissions
`);
    process.exit(0);
  } else {
    opencodeArgs.push(args[i]);
  }
}

const wrapper = new OpenCodeWrapper(port, verbose);
wrapper.start(opencodeArgs);
