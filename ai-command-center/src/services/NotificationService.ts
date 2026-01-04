import { EfficiencyScorer, OptimizationSuggestion } from './EfficiencyScorer';
import { HeartbeatMonitor } from './HeartbeatMonitor';
import { EventEmitter } from 'events';

export interface Notification {
  id: string;
  type: 'info' | 'warning' | 'success' | 'critical';
  category: 'context' | 'cache' | 'model' | 'security' | 'performance' | 'quality' | 'prompt' | 'workflow';
  title: string;
  message: string;
  action?: {
    label: string;
    handler: () => void;
  };
  timestamp: Date;
  read: boolean;
  dismissed: boolean;
}

export class NotificationService extends EventEmitter {
  private notifications: Notification[] = [];
  private efficiencyScorer: EfficiencyScorer;
  private heartbeatMonitor: HeartbeatMonitor | null = null;
  private checkInterval: NodeJS.Timeout | null = null;

  constructor(efficiencyScorer: EfficiencyScorer) {
    super();
    this.efficiencyScorer = efficiencyScorer;
  }

  public setHeartbeatMonitor(monitor: HeartbeatMonitor): void {
    this.heartbeatMonitor = monitor;
  }

  public start(): void {
    if (this.checkInterval) {
      return;
    }

    // Check for notifications every minute
    this.checkInterval = setInterval(() => {
      this.checkAndNotify();
    }, 60 * 1000);

    // Initial check
    this.checkAndNotify();
  }

  public stop(): void {
    if (this.checkInterval) {
      clearInterval(this.checkInterval);
      this.checkInterval = null;
    }
  }

  private async checkAndNotify(): Promise<void> {
    // Check efficiency suggestions
    const suggestions = this.efficiencyScorer.getSuggestions();
    suggestions.forEach(suggestion => this.handleOptimizationSuggestion(suggestion));

    // Check heartbeat status
    if (this.heartbeatMonitor) {
      const status = this.heartbeatMonitor.getCurrentStatus();
      if (status) {
        this.handleHeartbeatStatus(status);
      }
    }

    // Check context window usage
    this.checkContextWindowUsage();

    // Check cache opportunities
    this.checkCacheOpportunities();
  }

  private handleOptimizationSuggestion(suggestion: OptimizationSuggestion): void {
    const existingNotification = this.notifications.find(
      n => n.category === suggestion.type && !n.dismissed
    );

    if (existingNotification) {
      return; // Don't duplicate notifications
    }

    const notificationType = suggestion.priority === 'high' ? 'critical' : 'warning';

    this.addNotification({
      type: notificationType,
      category: suggestion.type,
      title: `Optimization Opportunity: ${suggestion.type}`,
      message: suggestion.message,
      action: {
        label: suggestion.action,
        handler: () => this.handleOptimizationAction(suggestion),
      },
    });
  }

  private handleHeartbeatStatus(status: any): void {
    // Critical bugs detected
    if (status.bugs.critical > 0) {
      this.addNotification({
        type: 'critical',
        category: 'quality',
        title: `${status.bugs.critical} Critical Bugs Detected`,
        message: 'Heartbeat monitor found critical issues that need immediate attention',
        action: {
          label: 'View Details',
          handler: () => console.log('Navigate to heartbeat dashboard'),
        },
      });
    }

    // Low code quality score
    if (status.codeQuality.score < 70) {
      this.addNotification({
        type: 'warning',
        category: 'quality',
        title: 'Code Quality Below Threshold',
        message: `Current score: ${status.codeQuality.score}/100. Consider refactoring.`,
      });
    }

    // Security vulnerabilities
    if (status.security.vulnerabilities.length > 0) {
      this.addNotification({
        type: 'critical',
        category: 'security',
        title: `${status.security.vulnerabilities.length} Security Vulnerabilities Found`,
        message: 'Review and fix security issues immediately',
        action: {
          label: 'View Vulnerabilities',
          handler: () => console.log('Navigate to security dashboard'),
        },
      });
    }
  }

  private checkContextWindowUsage(): void {
    const stats = this.efficiencyScorer.getStats();
    const tokensToday = stats.todayTokens;

    // Warn at 80% of typical limit (160k out of 200k)
    if (tokensToday > 160000) {
      this.addNotification({
        type: 'warning',
        category: 'context',
        title: 'Context Window Near Limit',
        message: `You've used ${tokensToday.toLocaleString()} tokens today. Consider clearing context.`,
        action: {
          label: 'Clear Context',
          handler: () => this.clearContext(),
        },
      });
    }

    // Critical at 90%
    if (tokensToday > 180000) {
      this.addNotification({
        type: 'critical',
        category: 'context',
        title: 'Context Window Critical',
        message: 'Approaching token limit. Clear context window now!',
        action: {
          label: 'Clear Now',
          handler: () => this.clearContext(),
        },
      });
    }
  }

  private checkCacheOpportunities(): void {
    // Check for patterns that indicate caching would help
    const stats = this.efficiencyScorer.getStats();

    if (stats.total > 50 && stats.avgResponseTime > 10000) {
      this.addNotification({
        type: 'info',
        category: 'cache',
        title: 'Enable Prompt Caching',
        message: 'Your queries could benefit from prompt caching to reduce latency',
        action: {
          label: 'Learn More',
          handler: () => console.log('Open caching docs'),
        },
      });
    }
  }

  private handleOptimizationAction(suggestion: OptimizationSuggestion): void {
    switch (suggestion.type) {
      case 'context':
        this.clearContext();
        break;
      case 'model':
        this.suggestModelSwitch();
        break;
      case 'cache':
        this.enableCaching();
        break;
      default:
        console.log(`Handling optimization: ${suggestion.type}`);
    }
  }

  private clearContext(): void {
    this.addNotification({
      type: 'success',
      category: 'context',
      title: 'Context Cleared',
      message: 'Your context window has been reset. Start a new conversation for best results.',
    });

    // Emit event for UI to handle
    this.emit('context-cleared');
  }

  private suggestModelSwitch(): void {
    this.addNotification({
      type: 'info',
      category: 'model',
      title: 'Model Selection Suggestion',
      message: 'For simple queries, consider using Haiku model to save tokens',
    });
  }

  private enableCaching(): void {
    this.addNotification({
      type: 'info',
      category: 'cache',
      title: 'Prompt Caching',
      message: 'Prompt caching can reduce costs for repetitive queries by up to 90%',
      action: {
        label: 'View Documentation',
        handler: () => console.log('Open caching documentation'),
      },
    });
  }

  private addNotification(params: Omit<Notification, 'id' | 'timestamp' | 'read' | 'dismissed'>): void {
    const notification: Notification = {
      ...params,
      id: `notif-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date(),
      read: false,
      dismissed: false,
    };

    this.notifications.unshift(notification);

    // Keep only last 50 notifications
    if (this.notifications.length > 50) {
      this.notifications = this.notifications.slice(0, 50);
    }

    // Emit event for UI
    this.emit('notification', notification);
  }

  public getNotifications(filter?: {
    type?: Notification['type'];
    category?: Notification['category'];
    unreadOnly?: boolean;
  }): Notification[] {
    let filtered = this.notifications.filter(n => !n.dismissed);

    if (filter?.type) {
      filtered = filtered.filter(n => n.type === filter.type);
    }

    if (filter?.category) {
      filtered = filtered.filter(n => n.category === filter.category);
    }

    if (filter?.unreadOnly) {
      filtered = filtered.filter(n => !n.read);
    }

    return filtered;
  }

  public markAsRead(id: string): void {
    const notification = this.notifications.find(n => n.id === id);
    if (notification) {
      notification.read = true;
      this.emit('notification-read', notification);
    }
  }

  public dismiss(id: string): void {
    const notification = this.notifications.find(n => n.id === id);
    if (notification) {
      notification.dismissed = true;
      this.emit('notification-dismissed', notification);
    }
  }

  public dismissAll(): void {
    this.notifications.forEach(n => {
      n.dismissed = true;
    });
    this.emit('notifications-dismissed-all');
  }

  public getUnreadCount(): number {
    return this.notifications.filter(n => !n.read && !n.dismissed).length;
  }
}
