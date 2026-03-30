#!/usr/bin/env node

/**
 * OpenCode Wrapper v2 - Улучшенная версия с анализом инструментов
 * 
 * Парсит вывод OpenCode для определения:
 * - Какой инструмент используется (Read, Write, Bash, Edit, etc.)
 * - Текущий файл или команду
 * - Статус агента
 */

import { spawn, ChildProcess } from 'child_process';
import AgentBridgeClient from '../bridge/client';
import { AgentStatus } from '../types';

interface ToolUsage {
  tool: string;
  target: string;
  timestamp: number;
}

export class OpenCodeWrapperV2 {
  private agentId: string;
  private bridge: AgentBridgeClient;
  private process: ChildProcess | null = null;
  private currentStatus: AgentStatus = 'idle';
  private currentTask: string = 'Initializing...';
  private verbose: boolean;
  private idleTimeout: NodeJS.Timeout | null = null;
  private idleThreshold: number = 15000;
  private lastActivityTime: number = Date.now();
  private toolHistory: ToolUsage[] = [];
  private maxToolHistory = 50;
  private outputBuffer: string = '';
  private tokenUsage: number = 0;
  private maxTokens: number = 200000;

  private toolPatterns = [
    { tool: 'Read', regex: /Reading\s+(?:file\s+)?[`"']?(.+?)[`"']?\s*(?:$|\n)/i, status: 'reading' as AgentStatus },
    { tool: 'Write', regex: /Writing\s+(?:file\s+)?[`"']?(.+?)[`"']?\s*(?:$|\n)/i, status: 'typing' as AgentStatus },
    { tool: 'Edit', regex: /Editing\s+(?:file\s+)?[`"']?(.+?)[`"']?\s*(?:$|\n)/i, status: 'typing' as AgentStatus },
    { tool: 'Bash', regex: /Running\s+[`"']?(.+?)[`"']?\s*(?:$|\n)/i, status: 'running' as AgentStatus },
    { tool: 'Grep', regex: /Searching\s+(?:for\s+)?[`"']?(.+?)[`"']?\s*(?:in|$)/i, status: 'reading' as AgentStatus },
    { tool: 'Glob', regex: /Finding\s+(?:files?\s+)?[`"']?(.+?)[`"']?\s*(?:$|\n)/i, status: 'reading' as AgentStatus },
    { tool: 'WebSearch', regex: /Searching\s+(?:the\s+)?web\s+for\s+[`"']?(.+?)[`"']?\s*(?:$|\n)/i, status: 'reading' as AgentStatus },
    { tool: 'WebFetch', regex: /Fetching\s+(?:from\s+)?[`"']?(.+?)[`"']?\s*(?:$|\n)/i, status: 'reading' as AgentStatus },
    { tool: 'Notebook', regex: /(?:Creating|Editing|Running)\s+(?:notebook|cell)/i, status: 'typing' as AgentStatus },
  ];

  constructor(port: number = 8080, verbose: boolean = false) {
    this.agentId = `opencode-${Date.now()}`;
    this.bridge = new AgentBridgeClient({ port });
    this.verbose = verbose;
  }

  async start(opencodeArgs: string[] = []) {
    console.log(`
╔══════════════════════════════════════════════════════════╗
║           OpenCode Wrapper - Cyber Office Bridge          ║
╠══════════════════════════════════════════════════════════╣
║  Bridge: ws://localhost:8080                            ║
║  Agent: ${this.agentId.padEnd(42)}║
╚══════════════════════════════════════════════════════════╝
`);
    
    try {
      await this.bridge.connect();
      console.log('[Wrapper] ✓ Connected to Cyber Office');
    } catch (err) {
      console.error('[Wrapper] ✗ Failed to connect to bridge');
      console.error('[Wrapper]   Make sure Cyber Office WebSocket server is running:');
      console.error('[Wrapper]   npm run dev:ws');
      process.exit(1);
    }

    this.bridge.spawnAgent(this.agentId, 'OpenCode', 'coder', '#00d4ff');
    this.updateStatus('reading', 'Starting OpenCode...');

    const opencodePath = this.findOpenCode();
    console.log(`[Wrapper] Launching: ${opencodePath} ${opencodeArgs.join(' ')}`);

    this.process = spawn(opencodePath, opencodeArgs, {
      stdio: ['pipe', 'pipe', 'pipe'],
      shell: true,
      env: { ...process.env },
    });

    this.process.stdout?.on('data', (data: Buffer) => {
      this.handleOutput(data.toString(), 'stdout');
    });

    this.process.stderr?.on('data', (data: Buffer) => {
      this.handleOutput(data.toString(), 'stderr');
    });

    this.process.on('close', (code) => {
      this.updateStatus('idle', `Process exited (code: ${code})`);
      setTimeout(() => {
        this.bridge.removeAgent(this.agentId);
        this.bridge.disconnect();
        process.exit(code || 0);
      }, 2000);
    });

    this.process.on('error', (err) => {
      console.error(`[Wrapper] ✗ Process error:`, err.message);
      this.cleanup();
    });

    process.on('SIGINT', () => {
      console.log('\n[Wrapper] Shutting down...');
      this.cleanup();
      process.exit(0);
    });

    this.startIdleChecker();
  }

  private findOpenCode(): string {
    const possiblePaths = [
      'opencode',
      'npx opencode',
      './node_modules/.bin/opencode',
      process.env.OPENCODE_PATH || 'opencode',
    ];

    for (const cmd of possiblePaths) {
      try {
        const shellCmd = process.platform === 'win32' ? 'where' : 'which';
        const shell = spawn(shellCmd, [cmd.split(' ')[0]], { shell: true, stdio: 'ignore' });
        shell.on('close', (code) => {
          if (code === 0) return;
        });
      } catch {}
    }

    return 'opencode';
  }

  private handleOutput(text: string, source: 'stdout' | 'stderr') {
    this.outputBuffer += text + '\n';

    const lines = text.split('\n').filter(l => l.trim());
    
    for (const line of lines) {
      if (this.verbose) {
        console.log(`[${source}] ${line}`);
      }

      this.parseLine(line);
    }

    if (this.outputBuffer.length > 10000) {
      this.outputBuffer = this.outputBuffer.slice(-5000);
    }
  }

  private parseLine(line: string) {
    this.lastActivityTime = Date.now();

    const toolMatch = this.detectTool(line);
    if (toolMatch) {
      this.recordToolUsage(toolMatch.tool, toolMatch.target);
      this.updateStatusFromTool(toolMatch.tool, toolMatch.target);
      return;
    }

    this.detectStatusChange(line);
  }

  private detectTool(line: string): { tool: string; target: string } | null {
    for (const pattern of this.toolPatterns) {
      const match = line.match(pattern.regex);
      if (match) {
        return {
          tool: pattern.tool,
          target: match[1] || 'unknown',
        };
      }
    }

    if (line.includes('[TOOL]') || line.includes('Using tool')) {
      const toolMatch = line.match(/(?:tool|action):\s*(\w+)/i);
      if (toolMatch) {
        return { tool: toolMatch[1], target: 'in progress' };
      }
    }

    return null;
  }

  private updateStatusFromTool(tool: string, target: string) {
    const statusMap: Record<string, AgentStatus> = {
      Read: 'reading',
      Write: 'typing',
      Edit: 'typing',
      Bash: 'running',
      Grep: 'reading',
      Glob: 'reading',
      WebSearch: 'reading',
      WebFetch: 'reading',
      Notebook: 'typing',
    };

    const status = statusMap[tool] || 'reading';
    const task = target !== 'in progress' 
      ? `${tool}: ${this.truncate(target, 40)}`
      : `${tool} in progress`;

    this.updateStatus(status, task);
  }

  private detectStatusChange(line: string) {
    const lowerLine = line.toLowerCase();

    if (lowerLine.includes('waiting for input') || 
        lowerLine.includes('needs confirmation') ||
        lowerLine.includes('awaiting approval')) {
      this.updateStatus('waiting', 'Awaiting user input...');
      return;
    }

    if (lowerLine.includes('error') || lowerLine.includes('failed')) {
      this.updateStatus('idle', `Error: ${this.truncate(line, 50)}`);
      return;
    }

    if (lowerLine.includes('complete') || 
        lowerLine.includes('finished') ||
        lowerLine.includes('done')) {
      if (Date.now() - this.lastActivityTime > 3000) {
        this.updateStatus('idle', 'Ready');
      }
    }
  }

  private recordToolUsage(tool: string, target: string) {
    this.toolHistory.push({ tool, target, timestamp: Date.now() });
    
    if (this.toolHistory.length > this.maxToolHistory) {
      this.toolHistory = this.toolHistory.slice(-this.maxToolHistory);
    }

    if (tool === 'Bash' && (target.includes('npm') || target.includes('node'))) {
      this.estimateTokenUsage();
    }
  }

  private estimateTokenUsage() {
    const recentTools = this.toolHistory.filter(t => Date.now() - t.timestamp < 60000);
    const estimatedTokens = recentTools.length * 500 + Math.floor(Math.random() * 1000);
    this.tokenUsage = Math.min(this.tokenUsage + estimatedTokens, this.maxTokens);
    this.bridge.updateTokens(this.agentId, this.tokenUsage, this.maxTokens);
  }

  private updateStatus(status: AgentStatus, task: string) {
    if (status === this.currentStatus && task === this.currentTask) {
      return;
    }

    const oldStatus = this.currentStatus;
    this.currentStatus = status;
    this.currentTask = task;

    this.logStatusChange(oldStatus, status, task);
    this.bridge.updateStatus(this.agentId, status, task);
    this.resetIdleTimer();
  }

  private logStatusChange(from: AgentStatus, to: AgentStatus, task: string) {
    const icons: Record<string, string> = {
      idle: '💤',
      typing: '⌨️',
      reading: '📖',
      running: '⚡',
      waiting: '⏳',
      walking: '🚶',
    };

    if (this.verbose || from !== to) {
      console.log(`[Wrapper] ${icons[to] || '•'} ${to}: ${task}`);
    }
  }

  private startIdleChecker() {
    setInterval(() => {
      const idleTime = Date.now() - this.lastActivityTime;
      
      if (idleTime > this.idleThreshold && this.currentStatus !== 'idle' && this.currentStatus !== 'waiting') {
        this.updateStatus('idle', 'Idle - awaiting next task');
      }
    }, 5000);
  }

  private resetIdleTimer() {
    if (this.idleTimeout) {
      clearTimeout(this.idleTimeout);
    }
  }

  private truncate(str: string, len: number): string {
    return str.length > len ? str.slice(0, len - 3) + '...' : str;
  }

  private cleanup() {
    if (this.idleTimeout) {
      clearTimeout(this.idleTimeout);
    }

    try {
      this.bridge.removeAgent(this.agentId);
      this.bridge.disconnect();
    } catch {}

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
  const arg = args[i];
  
  if (arg === '--port' && args[i + 1]) {
    port = parseInt(args[i + 1], 10);
    i++;
  } else if (arg === '--verbose' || arg === '-v') {
    verbose = true;
  } else if (arg === '--help' || arg === '-h') {
    console.log(`
╔══════════════════════════════════════════════════════════╗
║           OpenCode Wrapper - Cyber Office Bridge         ║
╠══════════════════════════════════════════════════════════╣
║                                                          ║
║  Usage:                                                  ║
║    npx tsx src/wrapper/opencode-wrapper.ts [options]      ║
║                                                          ║
║  Options:                                                ║
║    --port <n>     WebSocket port (default: 8080)        ║
║    --verbose, -v  Show all OpenCode output               ║
║    --help, -h     Show this help                         ║
║                                                          ║
║  Examples:                                               ║
║    npx tsx src/wrapper/opencode-wrapper.ts               ║
║    npx tsx src/wrapper/opencode-wrapper.ts -v             ║
║    npx tsx src/wrapper/opencode-wrapper.ts --port 9000    ║
║                                                          ║
╚══════════════════════════════════════════════════════════╝
`);
    process.exit(0);
  } else {
    opencodeArgs.push(arg);
  }
}

const wrapper = new OpenCodeWrapperV2(port, verbose);
wrapper.start(opencodeArgs);
