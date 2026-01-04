import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface CodeQualityDashboardProps {
  codebaseStats: any;
}

export const CodeQualityDashboard: React.FC<CodeQualityDashboardProps> = ({ codebaseStats }) => {
  const languageData = useMemo(() => {
    if (!codebaseStats || !codebaseStats.linesByLanguage) {
      return [];
    }

    return Object.entries(codebaseStats.linesByLanguage).map(([language, lines]) => ({
      language,
      lines: lines as number,
    }));
  }, [codebaseStats]);

  const complexityData = useMemo(() => {
    if (!codebaseStats || !codebaseStats.complexity || !codebaseStats.complexity.files) {
      return [];
    }

    return codebaseStats.complexity.files
      .sort((a: any, b: any) => b.complexity - a.complexity)
      .slice(0, 10);
  }, [codebaseStats]);

  const getComplexityColor = (complexity: number) => {
    if (complexity < 10) return '#10b981'; // Low
    if (complexity < 20) return '#f59e0b'; // Medium
    return '#ef4444'; // High
  };

  if (!codebaseStats) {
    return (
      <div className="quality-dashboard glass">
        <h3>Code Quality Dashboard</h3>
        <p>No code quality data available</p>
      </div>
    );
  }

  return (
    <div className="quality-dashboard glass">
      <h3>Code Quality Dashboard</h3>

      <div className="quality-overview">
        <motion.div
          className="quality-card"
          whileHover={{ scale: 1.05 }}
        >
          <div className="quality-icon">📁</div>
          <div className="quality-value">{codebaseStats.totalFiles}</div>
          <div className="quality-label">Total Files</div>
        </motion.div>

        <motion.div
          className="quality-card"
          whileHover={{ scale: 1.05 }}
        >
          <div className="quality-icon">📝</div>
          <div className="quality-value">
            {codebaseStats.totalLines?.toLocaleString()}
          </div>
          <div className="quality-label">Lines of Code</div>
        </motion.div>

        <motion.div
          className="quality-card"
          whileHover={{ scale: 1.05 }}
        >
          <div className="quality-icon">🎯</div>
          <div className="quality-value">
            {codebaseStats.complexity?.average?.toFixed(1)}
          </div>
          <div className="quality-label">Avg Complexity</div>
        </motion.div>

        <motion.div
          className="quality-card"
          whileHover={{ scale: 1.05 }}
        >
          <div className="quality-icon">⚠️</div>
          <div className="quality-value">{codebaseStats.complexity?.max}</div>
          <div className="quality-label">Max Complexity</div>
        </motion.div>
      </div>

      {languageData.length > 0 && (
        <div className="chart-section">
          <h4>Lines by Language</h4>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={languageData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
              <XAxis
                dataKey="language"
                tick={{ fill: 'rgba(255,255,255,0.6)', fontSize: 10 }}
              />
              <YAxis tick={{ fill: 'rgba(255,255,255,0.6)', fontSize: 10 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'rgba(0,0,0,0.8)',
                  border: '1px solid rgba(255,255,255,0.2)',
                  borderRadius: '8px',
                  color: 'white',
                }}
              />
              <Bar dataKey="lines" fill="#8b5cf6" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {complexityData.length > 0 && (
        <div className="complexity-section">
          <h4>Most Complex Files</h4>
          <div className="complexity-list">
            {complexityData.map((file: any, index: number) => (
              <motion.div
                key={index}
                className="complexity-item"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <div className="file-path">{file.path}</div>
                <div className="complexity-badge" style={{
                  backgroundColor: getComplexityColor(file.complexity),
                  color: 'white',
                  padding: '4px 8px',
                  borderRadius: '4px',
                  fontSize: '12px',
                  fontWeight: 'bold'
                }}>
                  {file.complexity}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {codebaseStats.lastAnalyzed && (
        <div className="last-analyzed">
          <span>Last analyzed: {new Date(codebaseStats.lastAnalyzed).toLocaleString()}</span>
        </div>
      )}
    </div>
  );
};
