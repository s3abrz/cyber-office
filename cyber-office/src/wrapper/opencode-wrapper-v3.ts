#!/usr/bin/env node

/**
 * OpenCode Wrapper v3 - Улучшенная версия с продвинутым парсингом
 * 
 * Парсит вывод OpenCode для определения:
 * - Какой инструмент используется (Read, Write, Bash, Edit, etc.)
 * - Текущий файл или команду
 * - Статус агента
 */

import { spawn, ChildProcess } from 'child_process';
import AgentBridgeClient from '../bridge/client';
import { AgentStatus } from '../types';

interface ParsedLine {
  type: 'tool' | 'status' | 'error' | 'info';
  content: string;
  tool?: string;
  target?: string;
  status?: AgentStatus;
}

class OpenCodeParser {
  private toolPatterns = [
    // Read patterns
    { tool: 'Read', regex: /Reading\s+(?:file\s+)?[`"']?(.+?)[`"']?\s*(?:$|\n)/i, status: 'reading' as AgentStatus },
    { tool: 'Read', regex: /Reading\s+(.+)/i, status: 'reading' as AgentStatus },
    { tool: 'Grep', regex: /Searching\s+(?:for\s+)?[`"']?(.+?)[`"']?\s*(?:in|$)/i, status: 'reading' as AgentStatus },
    { tool: 'Grep', regex: /Grep(?:ing)?\s+(?:for\s+)?[`"']?(.+?)[`"']?\s*(?:$|\n)/i, status: 'reading' as AgentStatus },
    { tool: 'Glob', regex: /(?:Finding|Looking for)\s+(?:files?\s+)?[`"']?(.+?)[`"']?\s*(?:$|\n)/i, status: 'reading' as AgentStatus },
    { tool: 'WebSearch', regex: /Web\s+Search(?:ing)?\s+(?:for\s+)?[`"']?(.+?)[`"']?\s*(?:$|\n)/i, status: 'reading' as AgentStatus },
    { tool: 'WebFetch', regex: /Fetch(?:ing)?\s+(?:from\s+)?[`"']?(.+?)[`"']?\s*(?:$|\n)/i, status: 'reading' as AgentStatus },
    { tool: 'Read', regex: /(?:Analyzing|Scanning|Exploring)\s+(.+)/i, status: 'reading' as AgentStatus },

    // Write patterns
    { tool: 'Write', regex: /Writing\s+(?:file\s+)?[`"']?(.+?)[`"']?\s*(?:$|\n)/i, status: 'typing' as AgentStatus },
    { tool: 'Write', regex: /Creating\s+(?:new\s+)?(?:file\s+)?[`"']?(.+?)[`"']?\s*(?:$|\n)/i, status: 'typing' as AgentStatus },
    { tool: 'Edit', regex: /Editing\s+(?:file\s+)?[`"']?(.+?)[`"']?\s*(?:$|\n)/i, status: 'typing' as AgentStatus },
    { tool: 'Edit', regex: /Updating\s+(?:file\s+)?[`"']?(.+?)[`"']?\s*(?:$|\n)/i, status: 'typing' as AgentStatus },
    { tool: 'Edit', regex: /Applying\s+(?:changes?\s+to\s+)?[`"']?(.+?)[`"']?\s*(?:$|\n)/i, status: 'typing' as AgentStatus },
    { tool: 'Edit', regex: /Adding\s+(.+?)\s+to\s+[`"']?(.+?)[`"']?/i, status: 'typing' as AgentStatus },
    { tool: 'Edit', regex: /Removing\s+(.+?)\s+from\s+[`"']?(.+?)[`"']?/i, status: 'typing' as AgentStatus },

    // Bash patterns
    { tool: 'Bash', regex: /Running\s+[`"']?(.+?)[`"']?\s*(?:$|\n)/i, status: 'running' as AgentStatus },
    { tool: 'Bash', regex: /Executing\s+[`"']?(.+?)[`"']?\s*(?:$|\n)/i, status: 'running' as AgentStatus },
    { tool: 'Bash', regex: /npm\s+(.+)/i, status: 'running' as AgentStatus },
    { tool: 'Bash', regex: /git\s+(.+)/i, status: 'running' as AgentStatus },
    { tool: 'Bash', regex: /Building\s+(?:project\s+)?(?:$|\n)/i, status: 'running' as AgentStatus },
    { tool: 'Bash', regex: /Installing\s+(?:dependencies?\s+)?(?:$|\n)/i, status: 'running' as AgentStatus },
    { tool: 'Bash', regex: /Compiling\s+(.+)/i, status: 'running' as AgentStatus },
    { tool: 'Bash', regex: /Testing\s+(?:project\s+)?(?:$|\n)/i, status: 'running' as AgentStatus },
    { tool: 'Bash', regex: /Linting\s+(?:project\s+)?(?:$|\n)/i, status: 'running' as AgentStatus },
    { tool: 'Bash', regex: /Committing\s+(?:changes?\s+)?(?:$|\n)/i, status: 'running' as AgentStatus },

    // Shell commands
    { tool: 'Bash', regex: /(?:cd|mkdir|rm|cp|mv|cat|echo|grep|find)\s+(.+)/i, status: 'running' as AgentStatus },
    { tool: 'Bash', regex: /node\s+(.+)/i, status: 'running' as AgentStatus },
    { tool: 'Bash', regex: /python\s+(.+)/i, status: 'running' as AgentStatus },
  ];

  private statusPatterns = [
    { regex: /Waiting\s+for\s+input/i, status: 'waiting' as AgentStatus },
    { regex: /Awaiting\s+(?:user\s+)?(?:confirmation|approval|input)/i, status: 'waiting' as AgentStatus },
    { regex: /needs?\s+(?:confirmation|approval|permission)/i, status: 'waiting' as AgentStatus },
    { regex: /Confirm\s+(.+)/i, status: 'waiting' as AgentStatus },
    { regex: /Error:\s+(.+)/i, status: 'idle' as AgentStatus },
    { regex: /Failed:\s+(.+)/i, status: 'idle' as AgentStatus },
    { regex: /Complete[dt]?/i, status: 'idle' as AgentStatus },
    { regex: /Finished/i, status: 'idle' as AgentStatus },
    { regex: /Ready/i, status: 'idle' as AgentStatus },
    { regex: /Thinking/i, status: 'reading' as AgentStatus },
    { regex: /Planning/i, status: 'reading' as AgentStatus },
    { regex: /Processing/i, status: 'reading' as AgentStatus },
  ];

  parse(line: string): ParsedLine {
    const trimmed = line.trim();
    
    if (!trimmed) {
      return { type: 'info', content: '' };
    }

    // Check for errors first
    if (/^(Error|Failed|Exception|panic)/i.test(trimmed)) {
      return { type: 'error', content: trimmed };
    }

    // Check for tool usage
    for (const pattern of this.toolPatterns) {
      const match = trimmed.match(pattern.regex);
      if (match) {
        return {
          type: 'tool',
          content: trimmed,
          tool: pattern.tool,
          target: match[1] || 'unknown',
          status: pattern.status,
        };
      }
    }

    // Check for status changes
    for (const pattern of this.statusPatterns) {
      const match = trimmed.match(pattern.regex);
      if (match) {
        return {
          type: 'status',
          content: trimmed,
          status: pattern.status,
        };
      }
    }

    // Check for file paths
    if (/^[\/~]?[./]?[a-zA-Z]/.test(trimmed) && /\.(ts|tsx|js|jsx|json|md|html|css|py|go|rs|java|cpp|h)$/i.test(trimmed)) {
      return {
        type: 'tool',
        content: trimmed,
        tool: 'File',
        target: trimmed,
        status: 'typing',
      };
    }

    return { type: 'info', content: trimmed };
  }
}

class OpenCodeWrapperV3 {
  private agentId: string;
  private bridge: AgentBridgeClient;
  private process: ChildProcess | null = null;
  private currentStatus: AgentStatus = 'idle';
  private currentTask: string = 'Initializing...';
  private verbose: boolean;
  private idleTimeout: NodeJS.Timeout | null = null;
  private idleThreshold: number = 20000;
  private lastActivityTime: number = Date.now();
  private parser = new OpenCodeParser();
  private outputBuffer: string = '';
  private commandHistory: string[] = [];
  private maxHistoryLength = 100;

  constructor(port: number = 8080, verbose: boolean = false) {
    this.agentId = `opencode-${Date.now()}`;
    this.bridge = new AgentBridgeClient({ port });
    this.verbose = verbose;
  }

  async start(opencodeArgs: string[] = []) {
    console.log(`
╔══════════════════════════════════════════════════════════╗
║        OpenCode Wrapper v3 - Enhanced Parser              ║
╠══════════════════════════════════════════════════════════╣
║  Bridge: ws://localhost:${String(port).padEnd(33)}║
║  Agent: ${this.agentId.padEnd(45)}║
╚══════════════════════════════════════════════════════════╝
`.replace('${String(port).padEnd(33)}', String(port).padEnd(33)).replace('${this.agentId.padEnd(45)}', this.agentId.padEnd(45)));
    
    try {
      await this.bridge.connect();
      this.log('✓ Connected to Cyber Office', 'success');
    } catch (err) {
      this.log('✗ Failed to connect to bridge', 'error');
      this.log('  Make sure Cyber Office WebSocket server is running:', 'error');
      this.log('  npm run dev:ws', 'info');
      process.exit(1);
    }

    this.bridge.spawnAgent(this.agentId, 'OpenCode', 'coder', '#00ffff');
    this.updateStatus('reading', 'Starting OpenCode...');

    const opencodeCommand = this.findOpenCode();
    const argsStr = opencodeArgs.join(' ') || 'none';
    this.log(`Launching: ${opencodeCommand} ${argsStr}`);

    const spawnOptions: any = {
      stdio: ['pipe', 'pipe', 'pipe'],
      env: { ...process.env },
      shell: true,
    };

    this.process = spawn(opencodeCommand, opencodeArgs, spawnOptions);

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
      this.log(`✗ Process error: ${err.message}`, 'error');
      this.cleanup();
    });

    process.on('SIGINT', () => {
      this.log('Shutting down...');
      this.cleanup();
      process.exit(0);
    });

    this.startIdleChecker();
  }

  private log(msg: string, type: 'info' | 'success' | 'error' = 'info') {
    const prefix = type === 'success' ? '✓' : type === 'error' ? '✗' : '•';
    const color = type === 'success' ? '\x1b[32m' : type === 'error' ? '\x1b[31m' : '\x1b[36m';
    console.log(`${color}${prefix}\x1b[0m ${msg}`);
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

  private handleOutput(text: string, _source: 'stdout' | 'stderr') {
    this.outputBuffer += text + '\n';
    const lines = text.split('\n').filter(l => l.trim());
    
    for (const line of lines) {
      if (this.verbose) {
        console.log(`[${_source}] ${line}`);
      }

      this.processLine(line);
    }

    if (this.outputBuffer.length > 50000) {
      this.outputBuffer = this.outputBuffer.slice(-25000);
    }
  }

  private processLine(line: string) {
    this.lastActivityTime = Date.now();
    const parsed = this.parser.parse(line);

    switch (parsed.type) {
      case 'tool':
        if (parsed.tool && parsed.target) {
          this.recordToolUsage(parsed.tool, parsed.target);
          this.updateStatusFromTool(parsed.tool, parsed.target, parsed.status);
        }
        break;

      case 'error':
        this.updateStatus('idle', `Error: ${this.truncate(line, 50)}`);
        break;

      case 'status':
        if (parsed.status) {
          this.updateStatus(parsed.status, parsed.content);
        }
        break;
    }
  }

  private updateStatusFromTool(tool: string, target: string, status?: AgentStatus) {
    const task = target !== 'unknown' 
      ? `${tool}: ${this.truncate(target, 40)}`
      : `${tool} in progress`;

    this.updateStatus(status || 'typing', task);
  }

  private recordToolUsage(tool: string, target: string) {
    const entry = `${tool}: ${target}`;
    this.commandHistory.unshift(entry);
    if (this.commandHistory.length > this.maxHistoryLength) {
      this.commandHistory.pop();
    }
  }

  private updateStatus(status: AgentStatus, task: string) {
    if (status === this.currentStatus && task === this.currentTask) {
      return;
    }

    const oldStatus = this.currentStatus;
    this.currentStatus = status;
    this.currentTask = task;

    const icons: Record<string, string> = {
      idle: '💤',
      typing: '⌨️',
      reading: '📖',
      running: '⚡',
      waiting: '⏳',
      walking: '🚶',
    };

    if (oldStatus !== status || this.verbose) {
      this.log(`${icons[status] || '•'} ${status.toUpperCase()}: ${task}`);
    }

    this.bridge.updateStatus(this.agentId, status, task);
    this.resetIdleTimer();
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
║        OpenCode Wrapper v3 - Enhanced Parser              ║
╠══════════════════════════════════════════════════════════╣
║                                                          ║
║  Usage:                                                  ║
║    npx tsx src/wrapper/opencode-wrapper-v3.ts [options]    ║
║                                                          ║
║  Options:                                                ║
║    --port <n>     WebSocket port (default: 8080)        ║
║    --verbose, -v  Show all OpenCode output                ║
║    --help, -h      Show this help                        ║
║                                                          ║
║  Recognized Tools:                                       ║
║    Read, Write, Edit, Bash, Grep, Glob, WebSearch       ║
║                                                          ║
╚══════════════════════════════════════════════════════════╝
`);
    process.exit(0);
  } else {
    opencodeArgs.push(arg);
  }
}

process.removeAllListeners('warning');
const wrapper = new OpenCodeWrapperV3(port, verbose);
wrapper.start(opencodeArgs);
