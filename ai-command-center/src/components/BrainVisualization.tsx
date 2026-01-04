import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

export interface BrainStatus {
  activeProcess: string;
  processProgress: number;
  owlexStatus: {
    isActive: boolean;
    currentRound: number;
    totalRounds: number;
    consensus: number;
  };
  testSpriteStatus: {
    isActive: boolean;
    testsComplete: number;
    testsTotal: number;
    bugsFound: number;
    bugsFixed: number;
  };
  context7Status: {
    isActive: boolean;
    currentQuery: string;
    relevance: number;
  };
  tokenEfficiency: {
    currentModel: string;
    tokensSaved: number;
    currentQueryTokens: number;
  };
}

export interface BrainVisualizationProps {
  status?: BrainStatus;
  compact?: boolean;
}

const defaultStatus: BrainStatus = {
  activeProcess: 'Idle - Waiting for commands',
  processProgress: 0,
  owlexStatus: {
    isActive: false,
    currentRound: 0,
    totalRounds: 3,
    consensus: 0,
  },
  testSpriteStatus: {
    isActive: false,
    testsComplete: 0,
    testsTotal: 0,
    bugsFound: 0,
    bugsFixed: 0,
  },
  context7Status: {
    isActive: false,
    currentQuery: '',
    relevance: 0,
  },
  tokenEfficiency: {
    currentModel: 'Haiku',
    tokensSaved: 0,
    currentQueryTokens: 0,
  },
};

export const BrainVisualization: React.FC<BrainVisualizationProps> = ({
  status = defaultStatus,
  compact = false,
}) => {
  const [neuralPattern, setNeuralPattern] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setNeuralPattern((prev) => (prev + 1) % 360);
    }, 50);
    return () => clearInterval(interval);
  }, []);

  const isAnyActive =
    status.owlexStatus.isActive ||
    status.testSpriteStatus.isActive ||
    status.context7Status.isActive;

  return (
    <div className="brain-visualization" style={{ position: 'relative' }}>
      {/* Animated Neural Background */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: `radial-gradient(circle at ${50 + Math.sin(neuralPattern * 0.01) * 20}% ${50 + Math.cos(neuralPattern * 0.01) * 20}%, rgba(102, 126, 234, 0.1), transparent 70%)`,
          pointerEvents: 'none',
          opacity: isAnyActive ? 1 : 0.3,
          transition: 'opacity 0.5s',
        }}
      />

      <div className="brain-content" style={{ position: 'relative', zIndex: 1 }}>
        {/* Header */}
        <div className="brain-header" style={{ marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <motion.div
              animate={isAnyActive ? { rotate: 360 } : {}}
              transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
              style={{ fontSize: '2rem' }}
            >
              🧠
            </motion.div>
            <div>
              <h3 style={{ color: '#00f7ff', margin: 0, fontSize: compact ? '1rem' : '1.25rem' }}>
                AI BRAIN - LIVE STATUS
              </h3>
              <div style={{ fontSize: '0.75rem', color: 'rgba(255, 255, 255, 0.6)', marginTop: '0.25rem' }}>
                Real-time thinking process
              </div>
            </div>
          </div>
        </div>

        {/* Active Process */}
        <motion.div
          className="brain-section"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          style={{
            padding: '1rem',
            background: 'rgba(0, 247, 255, 0.1)',
            borderRadius: '8px',
            border: '1px solid rgba(0, 247, 255, 0.3)',
            marginBottom: '1rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
            <span style={{ fontSize: '1.25rem' }}>⚡</span>
            <span style={{ fontWeight: 600, color: '#00f7ff' }}>Active Process:</span>
          </div>
          <div style={{ fontSize: '0.875rem', marginBottom: '0.5rem' }}>{status.activeProcess}</div>

          {/* Progress bar */}
          <div
            style={{
              width: '100%',
              height: '8px',
              background: 'rgba(255, 255, 255, 0.1)',
              borderRadius: '4px',
              overflow: 'hidden',
            }}
          >
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${status.processProgress}%` }}
              transition={{ duration: 0.3 }}
              style={{
                height: '100%',
                background: 'linear-gradient(90deg, #667eea, #00f7ff)',
                boxShadow: '0 0 10px #00f7ff',
              }}
            />
          </div>
          <div style={{ fontSize: '0.75rem', color: 'rgba(255, 255, 255, 0.6)', marginTop: '0.25rem', textAlign: 'right' }}>
            {status.processProgress}% complete
          </div>
        </motion.div>

        {/* Owlex Council Status */}
        <motion.div
          className="brain-section"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          style={{
            padding: '1rem',
            background: status.owlexStatus.isActive
              ? 'rgba(102, 126, 234, 0.1)'
              : 'rgba(255, 255, 255, 0.05)',
            borderRadius: '8px',
            border: `1px solid ${status.owlexStatus.isActive ? 'rgba(102, 126, 234, 0.5)' : 'rgba(255, 255, 255, 0.1)'}`,
            marginBottom: '1rem',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <motion.span
                animate={status.owlexStatus.isActive ? { scale: [1, 1.2, 1] } : {}}
                transition={{ duration: 1, repeat: Infinity }}
                style={{ fontSize: '1.25rem' }}
              >
                🦉
              </motion.span>
              <span style={{ fontWeight: 600, color: '#667eea' }}>Owlex Council:</span>
            </div>
            <div
              style={{
                width: '8px',
                height: '8px',
                borderRadius: '50%',
                background: status.owlexStatus.isActive ? '#00ff88' : '#667eea',
                boxShadow: status.owlexStatus.isActive ? '0 0 10px #00ff88' : 'none',
              }}
            />
          </div>

          {status.owlexStatus.isActive ? (
            <>
              <div style={{ fontSize: '0.875rem', marginTop: '0.5rem' }}>
                ● Deliberating Round {status.owlexStatus.currentRound}/{status.owlexStatus.totalRounds}
              </div>
              <div style={{ fontSize: '0.875rem', marginTop: '0.25rem' }}>
                Consensus:{' '}
                <span style={{ color: status.owlexStatus.consensus >= 75 ? '#00ff88' : '#f59e0b', fontWeight: 600 }}>
                  {status.owlexStatus.consensus}%
                </span>
                {status.owlexStatus.consensus >= 75 && ' ✓'}
              </div>
            </>
          ) : (
            <div style={{ fontSize: '0.875rem', marginTop: '0.5rem', color: 'rgba(255, 255, 255, 0.5)' }}>
              Ready - Awaiting deliberation
            </div>
          )}
        </motion.div>

        {/* TestSprite Status */}
        <motion.div
          className="brain-section"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          style={{
            padding: '1rem',
            background: status.testSpriteStatus.isActive
              ? 'rgba(0, 255, 136, 0.1)'
              : 'rgba(255, 255, 255, 0.05)',
            borderRadius: '8px',
            border: `1px solid ${status.testSpriteStatus.isActive ? 'rgba(0, 255, 136, 0.5)' : 'rgba(255, 255, 255, 0.1)'}`,
            marginBottom: '1rem',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <motion.span
                animate={status.testSpriteStatus.isActive ? { rotate: [0, 10, -10, 0] } : {}}
                transition={{ duration: 0.5, repeat: Infinity }}
                style={{ fontSize: '1.25rem' }}
              >
                🧪
              </motion.span>
              <span style={{ fontWeight: 600, color: '#00ff88' }}>TestSprite MCP:</span>
            </div>
            <div
              style={{
                width: '8px',
                height: '8px',
                borderRadius: '50%',
                background: status.testSpriteStatus.isActive ? '#00ff88' : '#667eea',
                boxShadow: status.testSpriteStatus.isActive ? '0 0 10px #00ff88' : 'none',
              }}
            />
          </div>

          {status.testSpriteStatus.testsTotal > 0 ? (
            <>
              <div style={{ fontSize: '0.875rem', marginTop: '0.5rem' }}>
                ✓ {status.testSpriteStatus.testsComplete}/{status.testSpriteStatus.testsTotal} tests passing
              </div>
              {status.testSpriteStatus.bugsFixed > 0 && (
                <div style={{ fontSize: '0.875rem', marginTop: '0.25rem', color: '#00ff88' }}>
                  🔧 Auto-fixed {status.testSpriteStatus.bugsFixed} bugs
                </div>
              )}
            </>
          ) : (
            <div style={{ fontSize: '0.875rem', marginTop: '0.5rem', color: 'rgba(255, 255, 255, 0.5)' }}>
              Ready - No active tests
            </div>
          )}
        </motion.div>

        {/* Context7 Status */}
        <motion.div
          className="brain-section"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          style={{
            padding: '1rem',
            background: status.context7Status.isActive
              ? 'rgba(245, 158, 11, 0.1)'
              : 'rgba(255, 255, 255, 0.05)',
            borderRadius: '8px',
            border: `1px solid ${status.context7Status.isActive ? 'rgba(245, 158, 11, 0.5)' : 'rgba(255, 255, 255, 0.1)'}`,
            marginBottom: '1rem',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <motion.span
                animate={status.context7Status.isActive ? { y: [0, -5, 0] } : {}}
                transition={{ duration: 1, repeat: Infinity }}
                style={{ fontSize: '1.25rem' }}
              >
                📚
              </motion.span>
              <span style={{ fontWeight: 600, color: '#f59e0b' }}>Context7 Storm:</span>
            </div>
            <div
              style={{
                width: '8px',
                height: '8px',
                borderRadius: '50%',
                background: status.context7Status.isActive ? '#f59e0b' : '#667eea',
                boxShadow: status.context7Status.isActive ? '0 0 10px #f59e0b' : 'none',
              }}
            />
          </div>

          {status.context7Status.isActive ? (
            <>
              <div style={{ fontSize: '0.875rem', marginTop: '0.5rem' }}>
                ● {status.context7Status.currentQuery}
              </div>
              <div style={{ fontSize: '0.875rem', marginTop: '0.25rem' }}>
                Relevance:{' '}
                <span style={{ color: status.context7Status.relevance >= 90 ? '#00ff88' : '#f59e0b', fontWeight: 600 }}>
                  {status.context7Status.relevance}%
                </span>
              </div>
            </>
          ) : (
            <div style={{ fontSize: '0.875rem', marginTop: '0.5rem', color: 'rgba(255, 255, 255, 0.5)' }}>
              Ready - No active queries
            </div>
          )}
        </motion.div>

        {/* Token Efficiency */}
        <motion.div
          className="brain-section"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          style={{
            padding: '1rem',
            background: 'rgba(255, 255, 255, 0.05)',
            borderRadius: '8px',
            border: '1px solid rgba(255, 255, 255, 0.1)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '1.25rem' }}>💰</span>
            <span style={{ fontWeight: 600, color: '#00f7ff' }}>Token Efficiency:</span>
          </div>

          <div style={{ fontSize: '0.875rem' }}>
            Model: <span style={{ color: '#667eea', fontWeight: 600 }}>{status.tokenEfficiency.currentModel}</span> (cost-opt)
          </div>
          {status.tokenEfficiency.tokensSaved > 0 && (
            <div style={{ fontSize: '0.875rem', marginTop: '0.25rem', color: '#00ff88' }}>
              Saved: ${status.tokenEfficiency.tokensSaved.toFixed(2)} vs Opus
            </div>
          )}
          {status.tokenEfficiency.currentQueryTokens > 0 && (
            <div style={{ fontSize: '0.875rem', marginTop: '0.25rem' }}>
              This query: {status.tokenEfficiency.currentQueryTokens.toLocaleString()} tokens
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};
