import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { TokenGauge } from '../components/TokenGauge';
import { TrendGraph } from '../components/TrendGraph';
import { RalphPanel } from '../components/RalphPanel';
import { CodeQualityDashboard } from '../components/CodeQualityDashboard';
import { LessonsPanel } from '../components/LessonsPanel';
import { WorkflowTemplates } from '../components/WorkflowTemplates';
import { SplineMascot } from '../components/SplineMascot';
import { ProcessFlowVisualizer } from '../components/ProcessFlowVisualizer';
import { BrainVisualization } from '../components/BrainVisualization';
import { OwlexCouncilViewer } from '../components/OwlexCouncilViewer';
import { MCPDashboard } from '../components/MCPDashboard';
import './styles.css';

interface AppProps {}

export const App: React.FC<AppProps> = () => {
  const [metrics, setMetrics] = useState<any>(null);
  const [codebaseStats, setCodebaseStats] = useState<any>(null);
  const [ralphStatus, setRalphStatus] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<string>('overview');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadInitialData();

    // Set up real-time updates
    if (window.api) {
      window.api.onMetricsUpdate((data: any) => {
        setMetrics(data);
      });

      window.api.onCodebaseUpdate((data: any) => {
        setCodebaseStats(data);
      });

      window.api.onRalphUpdate((data: any) => {
        setRalphStatus(data);
      });
    }

    // Refresh data every 30 seconds
    const interval = setInterval(() => {
      loadInitialData();
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  const loadInitialData = async () => {
    if (window.api) {
      try {
        const [metricsData, statsData, ralphData] = await Promise.all([
          window.api.getMetrics(),
          window.api.getCodebaseStats(),
          window.api.getRalphStatus(),
        ]);

        setMetrics(metricsData);
        setCodebaseStats(statsData);
        setRalphStatus(ralphData);
        setIsLoading(false);
      } catch (error) {
        console.error('Error loading data:', error);
        setIsLoading(false);
      }
    }
  };

  const handleExport = async (format: string) => {
    if (window.api) {
      await window.api.exportMetrics(format);
    }
  };

  if (isLoading) {
    return (
      <div className="loading-container">
        <motion.div
          className="loading-spinner"
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
        >
          <div className="spinner-ring" />
        </motion.div>
        <p>Loading AI Command Center...</p>
      </div>
    );
  }

  return (
    <div className="app-container">
      {/* Floating Spline Mascot */}
      <SplineMascot />

      {/* Header */}
      <div className="app-header">
        <div className="header-title">
          <div className="logo-container">
            <motion.div
              className="logo-icon"
              animate={{
                scale: [1, 1.1, 1],
                rotate: [0, 5, -5, 0],
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            >
              🤖
            </motion.div>
            <div>
              <h1>AI COMMAND CENTER</h1>
              <div className="header-subtitle">Multi-Agent LLM Orchestration</div>
            </div>
          </div>
        </div>
        <div className="header-actions">
          <motion.button
            className="export-btn"
            onClick={() => handleExport('json')}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            📊 Export
          </motion.button>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="tab-navigation">
        {[
          { id: 'overview', label: 'Overview', icon: '📊' },
          { id: 'brain', label: 'Brain', icon: '🧠' },
          { id: 'workflow', label: 'Workflow', icon: '🔄' },
          { id: 'council', label: 'Council', icon: '🦉' },
          { id: 'team', label: 'Team', icon: '🎯' },
          { id: 'ralph', label: 'Ralph', icon: '🔁' },
          { id: 'quality', label: 'Quality', icon: '✨' },
          { id: 'lessons', label: 'Lessons', icon: '📚' },
          { id: 'templates', label: 'Templates', icon: '📋' },
        ].map((tab) => (
          <motion.button
            key={tab.id}
            className={`tab-button ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <span className="tab-icon">{tab.icon}</span>
            <span className="tab-label">{tab.label}</span>
          </motion.button>
        ))}
      </div>

      {/* Content Area */}
      <div className="content-area">
        <AnimatePresence mode="wait">
          {activeTab === 'overview' && (
            <motion.div
              key="overview"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="tab-content"
            >
              <div className="metrics-grid">
                <motion.div
                  className="card glass"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                >
                  <TokenGauge metrics={metrics} />
                </motion.div>
                <motion.div
                  className="card glass"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                >
                  <TrendGraph metrics={metrics} />
                </motion.div>
              </div>
              <motion.div
                className="codebase-overview glass card"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                <h3 className="gradient-text">Codebase Snapshot</h3>
                {codebaseStats && (
                  <div className="stats-grid">
                    <motion.div
                      className="stat-card"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <div className="stat-value">{codebaseStats.totalFiles}</div>
                      <div className="stat-label">Files</div>
                    </motion.div>
                    <motion.div
                      className="stat-card"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <div className="stat-value">
                        {codebaseStats.totalLines?.toLocaleString()}
                      </div>
                      <div className="stat-label">Lines of Code</div>
                    </motion.div>
                    <motion.div
                      className="stat-card"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <div className="stat-value">
                        {codebaseStats.complexity?.average?.toFixed(1)}
                      </div>
                      <div className="stat-label">Avg Complexity</div>
                    </motion.div>
                  </div>
                )}
              </motion.div>
            </motion.div>
          )}

          {activeTab === 'brain' && (
            <motion.div
              key="brain"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="tab-content"
            >
              <div className="card glass">
                <BrainVisualization />
              </div>
            </motion.div>
          )}

          {activeTab === 'workflow' && (
            <motion.div
              key="workflow"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="tab-content"
            >
              <div className="card glass">
                <ProcessFlowVisualizer isActive={true} autoPlay={false} />
              </div>
            </motion.div>
          )}

          {activeTab === 'council' && (
            <motion.div
              key="council"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="tab-content"
            >
              <div className="card glass">
                <OwlexCouncilViewer isActive={true} autoStart={false} />
              </div>
            </motion.div>
          )}

          {activeTab === 'team' && (
            <motion.div
              key="team"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="tab-content"
            >
              <div className="card glass">
                <MCPDashboard />
              </div>
            </motion.div>
          )}

          {activeTab === 'ralph' && (
            <motion.div
              key="ralph"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="tab-content"
            >
              <RalphPanel status={ralphStatus} />
            </motion.div>
          )}

          {activeTab === 'quality' && (
            <motion.div
              key="quality"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="tab-content"
            >
              <CodeQualityDashboard codebaseStats={codebaseStats} />
            </motion.div>
          )}

          {activeTab === 'lessons' && (
            <motion.div
              key="lessons"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="tab-content"
            >
              <LessonsPanel />
            </motion.div>
          )}

          {activeTab === 'templates' && (
            <motion.div
              key="templates"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="tab-content"
            >
              <WorkflowTemplates />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Footer with last update time */}
      <div className="app-footer">
        <span className="footer-text">
          Last updated: {new Date().toLocaleTimeString()}
        </span>
        {ralphStatus?.isActive && (
          <motion.div
            className="ralph-indicator"
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ duration: 1, repeat: Infinity }}
          >
            <span className="indicator-dot" />
            Ralph Active
          </motion.div>
        )}
      </div>
    </div>
  );
};
