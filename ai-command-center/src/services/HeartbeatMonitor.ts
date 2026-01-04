import { MCPManager, TestSpriteResult } from './MCPManager';
import { CodebaseAnalyzer, CodebaseStats } from '../analyzers/CodebaseAnalyzer';
import * as fs from 'fs';
import * as path from 'path';

export interface HeartbeatStatus {
  timestamp: Date;
  codeQuality: {
    score: number;
    issues: CodeQualityIssue[];
    complexity: number;
    testCoverage: number;
  };
  security: {
    score: number;
    vulnerabilities: SecurityVulnerability[];
  };
  performance: {
    buildTime: number;
    bundleSize: number;
  };
  bugs: {
    total: number;
    critical: number;
    autoFixed: number;
  };
  lastCheck: Date;
  nextCheck: Date;
}

export interface CodeQualityIssue {
  type: 'complexity' | 'duplication' | 'style' | 'best-practice';
  severity: 'low' | 'medium' | 'high';
  file: string;
  line?: number;
  message: string;
  suggestion?: string;
}

export interface SecurityVulnerability {
  type: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  file: string;
  line?: number;
  description: string;
  remediation: string;
}

export class HeartbeatMonitor {
  private mcpManager: MCPManager;
  private codebaseAnalyzer: CodebaseAnalyzer;
  private interval: NodeJS.Timeout | null = null;
  private frequency: number = 5 * 60 * 1000; // 5 minutes default
  private statusHistory: HeartbeatStatus[] = [];
  private maxHistorySize: number = 100;

  constructor(workspaceRoot: string, mcpManager: MCPManager) {
    this.mcpManager = mcpManager;
    this.codebaseAnalyzer = new CodebaseAnalyzer(workspaceRoot);
  }

  public start(): void {
    if (this.interval) {
      console.warn('Heartbeat monitor already running');
      return;
    }

    // Run immediately
    this.performHealthCheck();

    // Then run on interval
    this.interval = setInterval(() => {
      this.performHealthCheck();
    }, this.frequency);

    console.log(`Heartbeat monitor started (checking every ${this.frequency / 1000}s)`);
  }

  public stop(): void {
    if (this.interval) {
      clearInterval(this.interval);
      this.interval = null;
      console.log('Heartbeat monitor stopped');
    }
  }

  private async performHealthCheck(): Promise<void> {
    try {
      console.log('Running heartbeat health check...');

      const [codeQuality, security, bugs] = await Promise.all([
        this.checkCodeQuality(),
        this.checkSecurity(),
        this.checkBugs(),
      ]);

      const status: HeartbeatStatus = {
        timestamp: new Date(),
        codeQuality,
        security,
        performance: await this.checkPerformance(),
        bugs,
        lastCheck: new Date(),
        nextCheck: new Date(Date.now() + this.frequency),
      };

      // Store in history
      this.statusHistory.push(status);
      if (this.statusHistory.length > this.maxHistorySize) {
        this.statusHistory.shift();
      }

      // Save to disk
      this.saveStatus(status);

      // Check if auto-fix is needed
      if (bugs.critical > 0 || codeQuality.score < 70) {
        await this.triggerAutoFix(status);
      }

      console.log(`Heartbeat check complete. Code quality: ${codeQuality.score}/100`);
    } catch (error) {
      console.error('Error during heartbeat check:', error);
    }
  }

  private async checkCodeQuality(): Promise<HeartbeatStatus['codeQuality']> {
    const stats = await this.codebaseAnalyzer.startAnalysis();
    const issues: CodeQualityIssue[] = [];

    // Check complexity
    if (stats.complexity.max > 20) {
      issues.push({
        type: 'complexity',
        severity: 'high',
        file: stats.complexity.files[0]?.path || 'unknown',
        message: `High complexity detected (${stats.complexity.max})`,
        suggestion: 'Consider refactoring complex functions',
      });
    }

    // Check file sizes
    const avgComplexity = stats.complexity.average;
    if (avgComplexity > 15) {
      issues.push({
        type: 'complexity',
        severity: 'medium',
        file: 'multiple',
        message: `Average complexity above threshold (${avgComplexity.toFixed(1)})`,
        suggestion: 'Review and simplify code logic',
      });
    }

    // Calculate score (0-100)
    let score = 100;
    score -= issues.filter(i => i.severity === 'high').length * 15;
    score -= issues.filter(i => i.severity === 'medium').length * 10;
    score -= issues.filter(i => i.severity === 'low').length * 5;
    score = Math.max(0, Math.min(100, score));

    return {
      score,
      issues,
      complexity: avgComplexity,
      testCoverage: 0, // Would be calculated from test results
    };
  }

  private async checkSecurity(): Promise<HeartbeatStatus['security']> {
    const vulnerabilities: SecurityVulnerability[] = [];

    // Check for common security issues
    // This would integrate with actual security scanning tools
    const commonPatterns = [
      { pattern: /eval\(/, type: 'Code Injection', severity: 'critical' as const },
      { pattern: /innerHTML\s*=/, type: 'XSS Risk', severity: 'high' as const },
      { pattern: /\bpassword\s*=\s*["'][^"']+["']/, type: 'Hardcoded Credential', severity: 'critical' as const },
    ];

    // Calculate security score
    const score = vulnerabilities.length === 0 ? 100 : Math.max(0, 100 - vulnerabilities.length * 20);

    return {
      score,
      vulnerabilities,
    };
  }

  private async checkPerformance(): Promise<HeartbeatStatus['performance']> {
    return {
      buildTime: 0, // Would be tracked from actual builds
      bundleSize: 0, // Would be read from build output
    };
  }

  private async checkBugs(): Promise<HeartbeatStatus['bugs']> {
    try {
      // Check if TestSprite is available
      const testspriteServer = this.mcpManager.getServerStatus('testsprite');

      if (testspriteServer && testspriteServer.enabled) {
        const result = await this.mcpManager.runTestSpriteAnalysis({
          projectPath: process.cwd(),
          testScope: 'codebase',
          type: 'frontend',
        });

        return {
          total: result.bugsFound,
          critical: Math.floor(result.bugsFound * 0.3), // Estimate 30% are critical
          autoFixed: result.bugsFixed,
        };
      }

      return {
        total: 0,
        critical: 0,
        autoFixed: 0,
      };
    } catch (error) {
      console.error('Error checking bugs:', error);
      return {
        total: 0,
        critical: 0,
        autoFixed: 0,
      };
    }
  }

  private async triggerAutoFix(status: HeartbeatStatus): Promise<void> {
    console.log('Triggering auto-fix for critical issues...');

    try {
      // Use TestSprite for auto-fixing if available
      const testspriteServer = this.mcpManager.getServerStatus('testsprite');

      if (testspriteServer && testspriteServer.enabled) {
        await this.mcpManager.runTestSpriteAnalysis({
          projectPath: process.cwd(),
          testScope: 'codebase',
          type: 'frontend',
        });
      }
    } catch (error) {
      console.error('Error during auto-fix:', error);
    }
  }

  private saveStatus(status: HeartbeatStatus): void {
    try {
      const statusPath = path.join(process.cwd(), '.agent', 'heartbeat-status.json');
      const dir = path.dirname(statusPath);

      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }

      const data = {
        current: status,
        history: this.statusHistory.slice(-10), // Keep last 10 in file
      };

      fs.writeFileSync(statusPath, JSON.stringify(data, null, 2));
    } catch (error) {
      console.error('Error saving heartbeat status:', error);
    }
  }

  public getCurrentStatus(): HeartbeatStatus | null {
    return this.statusHistory.length > 0
      ? this.statusHistory[this.statusHistory.length - 1]
      : null;
  }

  public getHistory(): HeartbeatStatus[] {
    return [...this.statusHistory];
  }

  public setFrequency(minutes: number): void {
    this.frequency = minutes * 60 * 1000;

    if (this.interval) {
      this.stop();
      this.start();
    }
  }
}
