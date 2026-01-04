import { MetricsCollector } from '../analyzers/MetricsCollector';

describe('MetricsCollector', () => {
  let collector: MetricsCollector;

  beforeEach(() => {
    collector = new MetricsCollector();
    collector.reset(); // Ensure clean state for each test
  });

  afterEach(() => {
    collector.stopTracking();
  });

  it('should initialize with default metrics', () => {
    const metrics = collector.getMetrics();
    expect(metrics.tokenHistory).toEqual([]);
    expect(metrics.efficiencyHistory).toEqual([]);
    expect(metrics.currentTokenUsage.total).toBe(200000);
  });

  it('should add token metrics correctly', () => {
    collector.addTokenMetric({
      tokensUsed: 1000,
      tokensRemaining: 199000,
      totalTokens: 200000,
      model: 'claude-sonnet',
      task: 'test task',
    });

    const metrics = collector.getMetrics();
    expect(metrics.tokenHistory.length).toBe(1);
    expect(metrics.currentTokenUsage.used).toBe(1000);
    expect(metrics.currentTokenUsage.percentage).toBe(0.5);
  });

  it('should calculate trends correctly', () => {
    // Add some metrics
    for (let i = 0; i < 5; i++) {
      collector.addTokenMetric({
        tokensUsed: 1000 * (i + 1),
        tokensRemaining: 200000 - 1000 * (i + 1),
        totalTokens: 200000,
        model: 'claude-sonnet',
        task: `task ${i}`,
      });
    }

    const metrics = collector.getMetrics();
    expect(metrics.trends.last7Days.totalTokens).toBeGreaterThan(0);
  });

  it('should export metrics to JSON', () => {
    const exportPath = collector.exportMetrics('json');
    expect(exportPath).toContain('.json');
  });
});
