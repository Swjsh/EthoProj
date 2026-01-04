import * as fs from 'fs';
import * as path from 'path';

export interface TokenMetrics {
  timestamp: Date;
  tokensUsed: number;
  tokensRemaining: number;
  totalTokens: number;
  model: string;
  task: string;
}

export interface EfficiencyMetrics {
  timestamp: Date;
  tasksCompleted: number;
  averageTokensPerTask: number;
  successRate: number;
  averageTime: number;
}

export interface MetricsData {
  tokenHistory: TokenMetrics[];
  efficiencyHistory: EfficiencyMetrics[];
  currentTokenUsage: {
    used: number;
    remaining: number;
    total: number;
    percentage: number;
  };
  trends: {
    last7Days: {
      totalTokens: number;
      tasksCompleted: number;
      averageEfficiency: number;
    };
    last24Hours: {
      totalTokens: number;
      tasksCompleted: number;
      averageEfficiency: number;
    };
  };
}

export class MetricsCollector {
  private metricsPath: string;
  private metrics: MetricsData;
  private updateInterval: NodeJS.Timeout | null = null;

  constructor(metricsPath?: string) {
    this.metricsPath = metricsPath || path.join(process.cwd(), '.agent', 'metrics.json');
    this.metrics = this.loadMetrics();
  }

  public reset(): void {
    this.metrics = this.getDefaultMetrics();
  }

  private loadMetrics(): MetricsData {
    try {
      if (fs.existsSync(this.metricsPath)) {
        const data = fs.readFileSync(this.metricsPath, 'utf-8');
        const parsed = JSON.parse(data);
        // Convert string dates back to Date objects
        parsed.tokenHistory = parsed.tokenHistory.map((t: any) => ({
          ...t,
          timestamp: new Date(t.timestamp),
        }));
        parsed.efficiencyHistory = parsed.efficiencyHistory.map((e: any) => ({
          ...e,
          timestamp: new Date(e.timestamp),
        }));
        return parsed;
      }
    } catch (error) {
      console.error('Error loading metrics:', error);
    }

    return this.getDefaultMetrics();
  }

  private getDefaultMetrics(): MetricsData {
    return {
      tokenHistory: [],
      efficiencyHistory: [],
      currentTokenUsage: {
        used: 0,
        remaining: 200000,
        total: 200000,
        percentage: 0,
      },
      trends: {
        last7Days: {
          totalTokens: 0,
          tasksCompleted: 0,
          averageEfficiency: 0,
        },
        last24Hours: {
          totalTokens: 0,
          tasksCompleted: 0,
          averageEfficiency: 0,
        },
      },
    };
  }

  private saveMetrics(): void {
    try {
      const dir = path.dirname(this.metricsPath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      fs.writeFileSync(this.metricsPath, JSON.stringify(this.metrics, null, 2));
    } catch (error) {
      console.error('Error saving metrics:', error);
    }
  }

  public addTokenMetric(metric: Omit<TokenMetrics, 'timestamp'>): void {
    const tokenMetric: TokenMetrics = {
      ...metric,
      timestamp: new Date(),
    };

    this.metrics.tokenHistory.push(tokenMetric);

    // Update current usage
    this.metrics.currentTokenUsage = {
      used: metric.tokensUsed,
      remaining: metric.tokensRemaining,
      total: metric.totalTokens,
      percentage: (metric.tokensUsed / metric.totalTokens) * 100,
    };

    // Keep only last 7 days of data
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    this.metrics.tokenHistory = this.metrics.tokenHistory.filter(
      (t) => t.timestamp > sevenDaysAgo
    );

    this.calculateTrends();
    this.saveMetrics();
  }

  public addEfficiencyMetric(metric: Omit<EfficiencyMetrics, 'timestamp'>): void {
    const efficiencyMetric: EfficiencyMetrics = {
      ...metric,
      timestamp: new Date(),
    };

    this.metrics.efficiencyHistory.push(efficiencyMetric);

    // Keep only last 7 days of data
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    this.metrics.efficiencyHistory = this.metrics.efficiencyHistory.filter(
      (e) => e.timestamp > sevenDaysAgo
    );

    this.calculateTrends();
    this.saveMetrics();
  }

  private calculateTrends(): void {
    const now = new Date();
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const twentyFourHoursAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);

    // Calculate 7-day trends
    const last7DaysTokens = this.metrics.tokenHistory.filter(
      (t) => t.timestamp > sevenDaysAgo
    );
    const last7DaysEfficiency = this.metrics.efficiencyHistory.filter(
      (e) => e.timestamp > sevenDaysAgo
    );

    this.metrics.trends.last7Days = {
      totalTokens: last7DaysTokens.reduce((sum, t) => sum + t.tokensUsed, 0),
      tasksCompleted: last7DaysEfficiency.reduce(
        (sum, e) => sum + e.tasksCompleted,
        0
      ),
      averageEfficiency:
        last7DaysEfficiency.length > 0
          ? last7DaysEfficiency.reduce((sum, e) => sum + e.successRate, 0) /
          last7DaysEfficiency.length
          : 0,
    };

    // Calculate 24-hour trends
    const last24HoursTokens = this.metrics.tokenHistory.filter(
      (t) => t.timestamp > twentyFourHoursAgo
    );
    const last24HoursEfficiency = this.metrics.efficiencyHistory.filter(
      (e) => e.timestamp > twentyFourHoursAgo
    );

    this.metrics.trends.last24Hours = {
      totalTokens: last24HoursTokens.reduce((sum, t) => sum + t.tokensUsed, 0),
      tasksCompleted: last24HoursEfficiency.reduce(
        (sum, e) => sum + e.tasksCompleted,
        0
      ),
      averageEfficiency:
        last24HoursEfficiency.length > 0
          ? last24HoursEfficiency.reduce((sum, e) => sum + e.successRate, 0) /
          last24HoursEfficiency.length
          : 0,
    };
  }

  public startTracking(): void {
    // Poll for updates every 30 seconds
    this.updateInterval = setInterval(() => {
      this.pollClaudeCodeMetrics();
    }, 30000);

    // Initial poll
    this.pollClaudeCodeMetrics();
  }

  public stopTracking(): void {
    if (this.updateInterval) {
      clearInterval(this.updateInterval);
      this.updateInterval = null;
    }
  }

  private async pollClaudeCodeMetrics(): Promise<void> {
    // Try to read token usage from .agent directory or conversation logs
    try {
      const agentDir = path.join(process.cwd(), '.agent');
      if (fs.existsSync(agentDir)) {
        // Look for conversation files or metrics
        const files = fs.readdirSync(agentDir);
        // This is a placeholder - in real implementation, we'd parse
        // actual Claude Code conversation logs for token usage
        // For now, we'll simulate with random data for testing
      }
    } catch (error) {
      console.error('Error polling metrics:', error);
    }
  }

  public getMetrics(): MetricsData {
    return this.metrics;
  }

  public exportMetrics(format: string = 'json'): string {
    const exportPath = path.join(
      process.cwd(),
      'exports',
      `metrics-${Date.now()}.${format}`
    );

    const dir = path.dirname(exportPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    if (format === 'json') {
      fs.writeFileSync(exportPath, JSON.stringify(this.metrics, null, 2));
    } else if (format === 'csv') {
      const csv = this.convertToCSV();
      fs.writeFileSync(exportPath, csv);
    }

    return exportPath;
  }

  private convertToCSV(): string {
    const headers = ['Timestamp', 'Tokens Used', 'Model', 'Task'];
    const rows = this.metrics.tokenHistory.map((t) => [
      t.timestamp.toISOString(),
      t.tokensUsed.toString(),
      t.model,
      t.task,
    ]);

    return [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
  }
}
