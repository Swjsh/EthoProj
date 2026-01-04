import { exec } from 'child_process';
import { promisify } from 'util';
import * as fs from 'fs';
import * as path from 'path';

const execAsync = promisify(exec);

export interface MCPServer {
  name: string;
  enabled: boolean;
  status: 'connected' | 'disconnected' | 'error';
  lastCheck: Date;
  capabilities: string[];
}

export interface OwlexCouncilResponse {
  round1: {
    codex?: string;
    gemini?: string;
    opencode?: string;
    claude?: string;
  };
  round2?: {
    codex?: string;
    gemini?: string;
    opencode?: string;
    claude?: string;
  };
  consensus?: string;
  timestamp: Date;
}

export interface TestSpriteResult {
  testsRun: number;
  testsPassed: number;
  testsFailed: number;
  bugsFound: number;
  bugsFixed: number;
  report: string;
}

export interface Context7Documentation {
  library: string;
  version: string;
  content: string;
  relevance: number;
}

export class MCPManager {
  private mcpConfigPath: string;
  private servers: Map<string, MCPServer>;
  private context7ApiKey: string | null;

  constructor() {
    this.mcpConfigPath = path.join(process.env.HOME || process.env.USERPROFILE || '', '.mcp.json');
    this.servers = new Map();
    this.context7ApiKey = process.env.CONTEXT7_API_KEY || null;
    this.initializeServers();
  }

  private initializeServers(): void {
    // Initialize known MCP servers
    this.servers.set('owlex', {
      name: 'Owlex',
      enabled: false,
      status: 'disconnected',
      lastCheck: new Date(),
      capabilities: ['council_ask', 'multi_agent_query', 'deliberation'],
    });

    this.servers.set('testsprite', {
      name: 'TestSprite',
      enabled: false,
      status: 'disconnected',
      lastCheck: new Date(),
      capabilities: ['test_generation', 'bug_detection', 'auto_fix'],
    });

    this.servers.set('context7', {
      name: 'Context7',
      enabled: false,
      status: 'disconnected',
      lastCheck: new Date(),
      capabilities: ['documentation', 'architecture_awareness', 'code_examples'],
    });
  }

  public async checkMCPServersStatus(): Promise<Map<string, MCPServer>> {
    // Check various locations for MCP config
    const configLocations = [
      this.mcpConfigPath,
      path.join(process.cwd(), 'mcp.json')
    ];

    for (const configPath of configLocations) {
      if (fs.existsSync(configPath)) {
        try {
          const config = JSON.parse(fs.readFileSync(configPath, 'utf-8'));

          // Update server statuses based on config
          if (config.mcpServers) {
            for (const [key, value] of Object.entries(config.mcpServers as Record<string, any>)) {
              if (this.servers.has(key)) {
                const server = this.servers.get(key)!;
                server.enabled = value.enabled !== false;
                server.status = 'connected';
                server.lastCheck = new Date();
                this.servers.set(key, server);
              }
            }
          }
        } catch (error) {
          console.error(`Error reading MCP config at ${configPath}:`, error);
        }
      }
    }

    return this.servers;
  }

  // Owlex Integration - Council Ask
  public async councilAsk(
    prompt: string,
    options: {
      claudeOpinion?: string;
      deliberate?: boolean;
      critique?: boolean;
      timeout?: number;
    } = {}
  ): Promise<OwlexCouncilResponse> {
    const server = this.servers.get('owlex');
    if (!server || !server.enabled) {
      throw new Error('Owlex MCP server not configured or enabled');
    }

    try {
      // Build the council_ask command
      const args = [
        `--prompt "${prompt}"`,
        options.claudeOpinion ? `--claude-opinion "${options.claudeOpinion}"` : '',
        options.deliberate !== undefined ? `--deliberate ${options.deliberate}` : '',
        options.critique ? '--critique' : '',
        options.timeout ? `--timeout ${options.timeout}` : '',
      ].filter(Boolean).join(' ');

      // This would call the actual MCP server
      // For now, return a simulated response
      const response: OwlexCouncilResponse = {
        round1: {
          codex: 'Codex analysis pending...',
          gemini: 'Gemini analysis pending...',
          opencode: 'OpenCode analysis pending...',
          claude: options.claudeOpinion || 'Claude analysis pending...',
        },
        timestamp: new Date(),
      };

      return response;
    } catch (error) {
      console.error('Error calling Owlex council_ask:', error);
      throw error;
    }
  }

  // TestSprite Integration
  public async runTestSpriteAnalysis(options: {
    projectPath: string;
    localPort?: number;
    testScope?: 'codebase' | 'diff';
    type?: 'frontend' | 'backend';
  }): Promise<TestSpriteResult> {
    const server = this.servers.get('testsprite');
    if (!server || !server.enabled) {
      throw new Error('TestSprite MCP server not configured or enabled');
    }

    try {
      // This would call the actual TestSprite MCP
      // Simulated response for now
      const result: TestSpriteResult = {
        testsRun: 19,
        testsPassed: 18,
        testsFailed: 1,
        bugsFound: 1,
        bugsFixed: 0,
        report: 'TestSprite Analysis Complete. Found 1 issue in Mobile Optimization (TC010). All other tests passed.',
      };

      return result;
    } catch (error) {
      console.error('Error running TestSprite analysis:', error);
      throw error;
    }
  }

  // Context7 Integration
  public async queryContext7(
    library: string,
    query: string
  ): Promise<Context7Documentation> {
    const server = this.servers.get('context7');
    if (!server || !server.enabled) {
      throw new Error('Context7 MCP server not configured or enabled');
    }

    if (!this.context7ApiKey) {
      throw new Error('Context7 API key not configured');
    }

    try {
      // First resolve library ID
      const libraryId = await this.resolveLibraryId(library);

      // Then query documentation
      // This would call the actual Context7 MCP
      const doc: Context7Documentation = {
        library: libraryId,
        version: 'latest',
        content: `Documentation for ${library} pending...`,
        relevance: 0.9,
      };

      return doc;
    } catch (error) {
      console.error('Error querying Context7:', error);
      throw error;
    }
  }

  private async resolveLibraryId(libraryName: string): Promise<string> {
    // This would call Context7's resolve-library-id tool
    // For now, return a formatted ID
    return `/${libraryName.toLowerCase()}`;
  }

  public async installMCPServer(serverName: string): Promise<boolean> {
    try {
      switch (serverName) {
        case 'owlex':
          await execAsync('uv tool install git+https://github.com/agentic-mcp-tools/owlex.git');
          break;
        case 'context7':
          // Context7 uses npx, no install needed
          break;
        case 'testsprite':
          // TestSprite installation would go here
          break;
        default:
          throw new Error(`Unknown MCP server: ${serverName}`);
      }

      // Update server status
      const server = this.servers.get(serverName);
      if (server) {
        server.enabled = true;
        server.status = 'connected';
        this.servers.set(serverName, server);
      }

      return true;
    } catch (error) {
      console.error(`Error installing ${serverName}:`, error);
      return false;
    }
  }

  public getServerStatus(serverName: string): MCPServer | undefined {
    return this.servers.get(serverName);
  }

  public getAllServers(): MCPServer[] {
    return Array.from(this.servers.values());
  }

  public async configureServer(serverName: string, config: any): Promise<void> {
    // Load existing MCP config
    let mcpConfig: any = { mcpServers: {} };
    if (fs.existsSync(this.mcpConfigPath)) {
      mcpConfig = JSON.parse(fs.readFileSync(this.mcpConfigPath, 'utf-8'));
    }

    // Update with new server config
    mcpConfig.mcpServers[serverName] = config;

    // Save config
    const dir = path.dirname(this.mcpConfigPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(this.mcpConfigPath, JSON.stringify(mcpConfig, null, 2));

    // Update server status
    const server = this.servers.get(serverName);
    if (server) {
      server.enabled = true;
      server.status = 'connected';
      this.servers.set(serverName, server);
    }
  }
}
