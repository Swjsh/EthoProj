import React from 'react';
import { motion } from 'framer-motion';

interface RalphPanelProps {
  status: any;
}

export const RalphPanel: React.FC<RalphPanelProps> = ({ status }) => {
  if (!status) {
    return (
      <div className="ralph-panel glass">
        <h3>Ralph Loop Status</h3>
        <p>No Ralph loop data available</p>
      </div>
    );
  }

  const progress = status.maxIterations > 0
    ? (status.currentIteration / status.maxIterations) * 100
    : 0;

  return (
    <div className="ralph-panel glass">
      <div className="panel-header">
        <h3>Ralph Loop Orchestration</h3>
        {status.isActive && (
          <motion.div
            className="status-badge active"
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ duration: 1, repeat: Infinity }}
          >
            <span className="status-dot" />
            Active
          </motion.div>
        )}
        {!status.isActive && (
          <div className="status-badge inactive">
            <span className="status-dot" />
            Inactive
          </div>
        )}
      </div>

      {status.isActive && (
        <>
          <div className="task-description">
            <label>Current Task:</label>
            <p>{status.taskDescription || 'No task description available'}</p>
          </div>

          <div className="progress-section">
            <div className="progress-header">
              <span>Iteration {status.currentIteration} of {status.maxIterations}</span>
              <span>{progress.toFixed(0)}%</span>
            </div>

            <div className="progress-bar-container">
              <motion.div
                className="progress-bar"
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.5, ease: 'easeOut' }}
              />
            </div>
          </div>

          {status.completionPromise && (
            <div className="completion-promise">
              <label>Completion Promise:</label>
              <div className="promise-text">{status.completionPromise}</div>
            </div>
          )}

          <div className="time-stats">
            {status.startTime && (
              <div className="time-stat">
                <span className="time-label">Started:</span>
                <span className="time-value">
                  {new Date(status.startTime).toLocaleString()}
                </span>
              </div>
            )}
          </div>
        </>
      )}

      {!status.isActive && (
        <div className="inactive-state">
          <div className="inactive-icon">🔄</div>
          <p>No active Ralph loop</p>
          <p className="hint">Start a Ralph loop to see orchestration status</p>
        </div>
      )}

      <div className="ralph-actions">
        <motion.button
          className="action-button"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => {
            // Open Ralph loop documentation
            console.log('Open Ralph docs');
          }}
        >
          📖 Documentation
        </motion.button>
      </div>
    </div>
  );
};
