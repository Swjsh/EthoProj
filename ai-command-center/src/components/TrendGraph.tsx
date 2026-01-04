import React, { useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { motion } from 'framer-motion';

interface TrendGraphProps {
  metrics: any;
}

export const TrendGraph: React.FC<TrendGraphProps> = ({ metrics }) => {
  const chartData = useMemo(() => {
    if (!metrics || !metrics.tokenHistory) {
      return [];
    }

    // Get last 7 days of data
    const data = metrics.tokenHistory
      .slice(-50)
      .map((entry: any, index: number) => ({
        index,
        tokens: entry.tokensUsed,
        timestamp: new Date(entry.timestamp).toLocaleDateString(),
      }));

    return data;
  }, [metrics]);

  const trends = metrics?.trends || {
    last7Days: { totalTokens: 0, tasksCompleted: 0, averageEfficiency: 0 },
    last24Hours: { totalTokens: 0, tasksCompleted: 0, averageEfficiency: 0 },
  };

  return (
    <div className="trend-graph-container glass">
      <h3>7-Day Token Trends</h3>

      {chartData.length > 0 ? (
        <>
          <div className="chart-wrapper">
            <ResponsiveContainer width="100%" height={180}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                <XAxis
                  dataKey="timestamp"
                  tick={{ fill: 'rgba(255,255,255,0.6)', fontSize: 10 }}
                  tickLine={{ stroke: 'rgba(255,255,255,0.3)' }}
                />
                <YAxis
                  tick={{ fill: 'rgba(255,255,255,0.6)', fontSize: 10 }}
                  tickLine={{ stroke: 'rgba(255,255,255,0.3)' }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'rgba(0,0,0,0.8)',
                    border: '1px solid rgba(255,255,255,0.2)',
                    borderRadius: '8px',
                    color: 'white',
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="tokens"
                  stroke="#8b5cf6"
                  strokeWidth={3}
                  dot={{ fill: '#8b5cf6', r: 4 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="trend-stats-grid">
            <motion.div
              className="trend-stat-card"
              whileHover={{ scale: 1.05 }}
            >
              <div className="trend-stat-value">
                {trends.last24Hours.totalTokens.toLocaleString()}
              </div>
              <div className="trend-stat-label">24h Tokens</div>
            </motion.div>

            <motion.div
              className="trend-stat-card"
              whileHover={{ scale: 1.05 }}
            >
              <div className="trend-stat-value">
                {trends.last7Days.totalTokens.toLocaleString()}
              </div>
              <div className="trend-stat-label">7d Tokens</div>
            </motion.div>

            <motion.div
              className="trend-stat-card"
              whileHover={{ scale: 1.05 }}
            >
              <div className="trend-stat-value">
                {trends.last7Days.tasksCompleted}
              </div>
              <div className="trend-stat-label">Tasks Done</div>
            </motion.div>

            <motion.div
              className="trend-stat-card"
              whileHover={{ scale: 1.05 }}
            >
              <div className="trend-stat-value">
                {(trends.last7Days.averageEfficiency * 100).toFixed(0)}%
              </div>
              <div className="trend-stat-label">Efficiency</div>
            </motion.div>
          </div>
        </>
      ) : (
        <div className="no-data">
          <p>No trend data available yet</p>
          <p className="hint">Start using the system to see trends</p>
        </div>
      )}
    </div>
  );
};
