import React from 'react';
import { motion } from 'framer-motion';

interface TokenGaugeProps {
  metrics: any;
}

export const TokenGauge: React.FC<TokenGaugeProps> = ({ metrics }) => {
  if (!metrics || !metrics.currentTokenUsage) {
    return (
      <div className="token-gauge-container glass">
        <h3>Token Usage</h3>
        <p>No data available</p>
      </div>
    );
  }

  const { used, remaining, total, percentage } = metrics.currentTokenUsage;

  const getColor = (pct: number) => {
    if (pct < 50) return '#10b981'; // Green
    if (pct < 75) return '#f59e0b'; // Orange
    return '#ef4444'; // Red
  };

  const color = getColor(percentage);

  return (
    <div className="token-gauge-container glass">
      <h3>LLM Token Usage</h3>

      <div className="gauge-visual">
        <svg width="200" height="200" viewBox="0 0 200 200">
          {/* Background circle */}
          <circle
            cx="100"
            cy="100"
            r="80"
            fill="none"
            stroke="rgba(255,255,255,0.1)"
            strokeWidth="20"
          />

          {/* Animated progress circle */}
          <motion.circle
            cx="100"
            cy="100"
            r="80"
            fill="none"
            stroke={color}
            strokeWidth="20"
            strokeLinecap="round"
            strokeDasharray={`${2 * Math.PI * 80}`}
            initial={{ strokeDashoffset: 2 * Math.PI * 80 }}
            animate={{
              strokeDashoffset: 2 * Math.PI * 80 * (1 - percentage / 100),
            }}
            transition={{ duration: 1, ease: 'easeOut' }}
            style={{
              transform: 'rotate(-90deg)',
              transformOrigin: '100px 100px',
            }}
          />

          {/* Center text */}
          <text
            x="100"
            y="95"
            textAnchor="middle"
            fontSize="32"
            fontWeight="bold"
            fill="white"
          >
            {percentage.toFixed(0)}%
          </text>
          <text
            x="100"
            y="115"
            textAnchor="middle"
            fontSize="12"
            fill="rgba(255,255,255,0.7)"
          >
            {used.toLocaleString()} / {total.toLocaleString()}
          </text>
        </svg>
      </div>

      <div className="gauge-stats">
        <div className="stat-row">
          <span className="stat-label">Used:</span>
          <span className="stat-value">{used.toLocaleString()}</span>
        </div>
        <div className="stat-row">
          <span className="stat-label">Remaining:</span>
          <span className="stat-value">{remaining.toLocaleString()}</span>
        </div>
      </div>

      {percentage > 75 && (
        <motion.div
          className="warning-badge"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 200 }}
        >
          ⚠️ High token usage
        </motion.div>
      )}
    </div>
  );
};
