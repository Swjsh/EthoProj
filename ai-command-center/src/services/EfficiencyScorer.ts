import * as fs from 'fs';
import * as path from 'path';

export interface QueryMetrics {
  id: string;
  timestamp: Date;
  query: string;
  tokensUsed: number;
  responseTime: number; // milliseconds
  success: boolean;
  iterations: number;
  model: string;
  taskCompleted: boolean;
}

export interface EfficiencyScore {
  overall: number; // 0-100
  breakdown: {
    tokenEfficiency: number;
    timeEfficiency: number;
    successRate: number;
    iterationEfficiency: number;
  };
  recommendations: string[];
  trend: 'improving' | 'declining' | 'stable';
}

export interface OptimizationSuggestion {
  type: 'context' | 'cache' | 'model' | 'prompt' | 'workflow';
  priority: 'low' | 'medium' | 'high';
  message: string;
  estimatedSavings: {
    tokens?: number;
    time?: number;
  };
  action: string;
}

export class EfficiencyScorer {
  private queries: QueryMetrics[] = [];
  private maxQueries: number = 1000;
  private dataPath: string;

  constructor() {
    this.dataPath = path.join(process.cwd(), '.agent', 'efficiency-data.json');
    this.loadData();
  }

  private loadData(): void {
    try {
      if (fs.existsSync(this.dataPath)) {
        const data = JSON.parse(fs.readFileSync(this.dataPath, 'utf-8'));
        this.queries = data.queries.map((q: any) => ({
          ...q,
          timestamp: new Date(q.timestamp),
        }));
      }
    } catch (error) {
      console.error('Error loading efficiency data:', error);
    }
  }

  private saveData(): void {
    try {
      const dir = path.dirname(this.dataPath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }

      fs.writeFileSync(
        this.dataPath,
        JSON.stringify({ queries: this.queries }, null, 2)
      );
    } catch (error) {
      console.error('Error saving efficiency data:', error);
    }
  }

  public recordQuery(metrics: Omit<QueryMetrics, 'id' | 'timestamp'>): void {
    const query: QueryMetrics = {
      ...metrics,
      id: `query-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date(),
    };

    this.queries.push(query);

    // Keep only recent queries
    if (this.queries.length > this.maxQueries) {
      this.queries = this.queries.slice(-this.maxQueries);
    }

    this.saveData();
  }

  public calculateEfficiencyScore(timeframe: 'hour' | 'day' | 'week' | 'all' = 'day'): EfficiencyScore {
    const relevantQueries = this.getQueriesInTimeframe(timeframe);

    if (relevantQueries.length === 0) {
      return {
        overall: 0,
        breakdown: {
          tokenEfficiency: 0,
          timeEfficiency: 0,
          successRate: 0,
          iterationEfficiency: 0,
        },
        recommendations: ['No queries recorded yet'],
        trend: 'stable',
      };
    }

    // Calculate component scores
    const tokenEfficiency = this.calculateTokenEfficiency(relevantQueries);
    const timeEfficiency = this.calculateTimeEfficiency(relevantQueries);
    const successRate = this.calculateSuccessRate(relevantQueries);
    const iterationEfficiency = this.calculateIterationEfficiency(relevantQueries);

    // Overall score (weighted average)
    const overall = (
      tokenEfficiency * 0.35 +
      timeEfficiency * 0.25 +
      successRate * 0.30 +
      iterationEfficiency * 0.10
    );

    // Generate recommendations
    const recommendations = this.generateRecommendations({
      tokenEfficiency,
      timeEfficiency,
      successRate,
      iterationEfficiency,
    });

    // Calculate trend
    const trend = this.calculateTrend(timeframe);

    return {
      overall: Math.round(overall),
      breakdown: {
        tokenEfficiency: Math.round(tokenEfficiency),
        timeEfficiency: Math.round(timeEfficiency),
        successRate: Math.round(successRate),
        iterationEfficiency: Math.round(iterationEfficiency),
      },
      recommendations,
      trend,
    };
  }

  private getQueriesInTimeframe(timeframe: 'hour' | 'day' | 'week' | 'all'): QueryMetrics[] {
    if (timeframe === 'all') {
      return this.queries;
    }

    const now = Date.now();
    const timeframes = {
      hour: 60 * 60 * 1000,
      day: 24 * 60 * 60 * 1000,
      week: 7 * 24 * 60 * 60 * 1000,
    };

    const cutoff = now - timeframes[timeframe];
    return this.queries.filter(q => q.timestamp.getTime() > cutoff);
  }

  private calculateTokenEfficiency(queries: QueryMetrics[]): number {
    if (queries.length === 0) return 0;

    // Calculate average tokens per successful task
    const successfulQueries = queries.filter(q => q.taskCompleted);
    if (successfulQueries.length === 0) return 0;

    const avgTokens = successfulQueries.reduce((sum, q) => sum + q.tokensUsed, 0) / successfulQueries.length;

    // Benchmark: 5000 tokens per task is good (100 score)
    // 20000 tokens per task is poor (0 score)
    const benchmark = 5000;
    const worst = 20000;

    let score = 100 - ((avgTokens - benchmark) / (worst - benchmark)) * 100;
    return Math.max(0, Math.min(100, score));
  }

  private calculateTimeEfficiency(queries: QueryMetrics[]): number {
    if (queries.length === 0) return 0;

    const avgTime = queries.reduce((sum, q) => sum + q.responseTime, 0) / queries.length;

    // Benchmark: 5 seconds is good (100 score)
    // 60 seconds is poor (0 score)
    const benchmark = 5000;
    const worst = 60000;

    let score = 100 - ((avgTime - benchmark) / (worst - benchmark)) * 100;
    return Math.max(0, Math.min(100, score));
  }

  private calculateSuccessRate(queries: QueryMetrics[]): number {
    if (queries.length === 0) return 0;

    const successful = queries.filter(q => q.success).length;
    return (successful / queries.length) * 100;
  }

  private calculateIterationEfficiency(queries: QueryMetrics[]): number {
    if (queries.length === 0) return 0;

    const avgIterations = queries.reduce((sum, q) => sum + q.iterations, 0) / queries.length;

    // Benchmark: 1 iteration is perfect (100 score)
    // 5+ iterations is poor (0 score)
    const benchmark = 1;
    const worst = 5;

    let score = 100 - ((avgIterations - benchmark) / (worst - benchmark)) * 100;
    return Math.max(0, Math.min(100, score));
  }

  private generateRecommendations(breakdown: EfficiencyScore['breakdown']): string[] {
    const recs: string[] = [];

    if (breakdown.tokenEfficiency < 70) {
      recs.push('Consider using more specific prompts to reduce token usage');
      recs.push('Review context window and clear unnecessary history');
    }

    if (breakdown.timeEfficiency < 70) {
      recs.push('Break complex tasks into smaller steps');
      recs.push('Consider using a faster model for simple queries');
    }

    if (breakdown.successRate < 80) {
      recs.push('Improve prompt clarity and specificity');
      recs.push('Add examples to guide the model better');
    }

    if (breakdown.iterationEfficiency < 70) {
      recs.push('Use Ralph loops for iterative tasks');
      recs.push('Provide clearer success criteria in prompts');
    }

    if (recs.length === 0) {
      recs.push('Great work! Efficiency is optimal');
    }

    return recs;
  }

  private calculateTrend(timeframe: 'hour' | 'day' | 'week' | 'all'): 'improving' | 'declining' | 'stable' {
    const queries = this.getQueriesInTimeframe(timeframe);
    if (queries.length < 10) return 'stable';

    // Split into first half and second half
    const midpoint = Math.floor(queries.length / 2);
    const firstHalf = queries.slice(0, midpoint);
    const secondHalf = queries.slice(midpoint);

    const firstScore = this.calculateQuickScore(firstHalf);
    const secondScore = this.calculateQuickScore(secondHalf);

    const diff = secondScore - firstScore;

    if (diff > 5) return 'improving';
    if (diff < -5) return 'declining';
    return 'stable';
  }

  private calculateQuickScore(queries: QueryMetrics[]): number {
    if (queries.length === 0) return 0;

    const successRate = queries.filter(q => q.success).length / queries.length;
    const avgTokens = queries.reduce((sum, q) => sum + q.tokensUsed, 0) / queries.length;

    // Simple score based on success and tokens
    return successRate * 100 - (avgTokens / 100);
  }

  public getSuggestions(): OptimizationSuggestion[] {
    const suggestions: OptimizationSuggestion[] = [];
    const recentQueries = this.getQueriesInTimeframe('day');

    // Check for context window issues
    const totalTokensToday = recentQueries.reduce((sum, q) => sum + q.tokensUsed, 0);
    if (totalTokensToday > 100000) {
      suggestions.push({
        type: 'context',
        priority: 'high',
        message: 'High token usage detected today',
        estimatedSavings: { tokens: totalTokensToday * 0.2 },
        action: 'Clear context window and start fresh conversation',
      });
    }

    // Check for cache opportunities
    const repeatedQueries = this.findRepeatedQueries(recentQueries);
    if (repeatedQueries.length > 5) {
      suggestions.push({
        type: 'cache',
        priority: 'medium',
        message: 'Repeated queries detected',
        estimatedSavings: { tokens: repeatedQueries.length * 500 },
        action: 'Enable prompt caching for common queries',
      });
    }

    // Check for model optimization
    const simpleQueries = recentQueries.filter(q =>
      q.query.length < 100 && q.tokensUsed > 5000
    );
    if (simpleQueries.length > 3) {
      suggestions.push({
        type: 'model',
        priority: 'medium',
        message: 'Simple queries using high token counts',
        estimatedSavings: { tokens: simpleQueries.length * 3000 },
        action: 'Use Haiku model for simple queries',
      });
    }

    return suggestions.sort((a, b) => {
      const priority = { high: 3, medium: 2, low: 1 };
      return priority[b.priority] - priority[a.priority];
    });
  }

  private findRepeatedQueries(queries: QueryMetrics[]): QueryMetrics[] {
    const queryMap = new Map<string, number>();

    queries.forEach(q => {
      const normalized = q.query.toLowerCase().trim();
      queryMap.set(normalized, (queryMap.get(normalized) || 0) + 1);
    });

    return queries.filter(q => {
      const normalized = q.query.toLowerCase().trim();
      return (queryMap.get(normalized) || 0) > 1;
    });
  }

  public getStats() {
    const allQueries = this.queries;
    const todayQueries = this.getQueriesInTimeframe('day');

    return {
      total: allQueries.length,
      today: todayQueries.length,
      totalTokens: allQueries.reduce((sum, q) => sum + q.tokensUsed, 0),
      todayTokens: todayQueries.reduce((sum, q) => sum + q.tokensUsed, 0),
      avgResponseTime: allQueries.length > 0
        ? allQueries.reduce((sum, q) => sum + q.responseTime, 0) / allQueries.length
        : 0,
      successRate: allQueries.length > 0
        ? (allQueries.filter(q => q.success).length / allQueries.length) * 100
        : 0,
    };
  }
}
