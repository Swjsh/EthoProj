import React from 'react';
import { motion } from 'framer-motion';

export interface AgentVote {
  name: string;
  vote: 'yes' | 'no' | 'pending';
  confidence: number; // 0-100
  reasoning?: string;
}

export interface DecisionConsensusProps {
  agents: AgentVote[];
  consensusThreshold?: number;
  onComplete?: () => void;
}

export const DecisionConsensus: React.FC<DecisionConsensusProps> = ({
  agents,
  consensusThreshold = 75,
  onComplete,
}) => {
  const calculateConsensus = () => {
    const yesVotes = agents.filter((a) => a.vote === 'yes');
    const totalVoted = agents.filter((a) => a.vote !== 'pending');

    if (totalVoted.length === 0) return 0;

    const avgConfidence =
      yesVotes.reduce((sum, a) => sum + a.confidence, 0) / yesVotes.length || 0;

    return Math.round((yesVotes.length / totalVoted.length) * avgConfidence);
  };

  const consensus = calculateConsensus();
  const isDecisionMade = consensus >= consensusThreshold;

  React.useEffect(() => {
    if (isDecisionMade && onComplete) {
      const timer = setTimeout(onComplete, 1500);
      return () => clearTimeout(timer);
    }
  }, [isDecisionMade, onComplete]);

  const getVoteColor = (vote: 'yes' | 'no' | 'pending') => {
    switch (vote) {
      case 'yes':
        return '#00ff88'; // Green
      case 'no':
        return '#ef4444'; // Red
      default:
        return '#667eea'; // Purple
    }
  };

  return (
    <div className="decision-consensus">
      {/* Consensus Meter */}
      <div className="consensus-header">
        <h3 style={{ color: '#00f7ff', marginBottom: '1rem' }}>Decision Consensus</h3>
        <div className="consensus-meter">
          <div
            className="consensus-label"
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              marginBottom: '0.5rem',
              fontSize: '0.875rem',
            }}
          >
            <span>Consensus</span>
            <motion.span
              key={consensus}
              initial={{ scale: 1.5, color: '#00f7ff' }}
              animate={{ scale: 1, color: isDecisionMade ? '#00ff88' : '#ffffff' }}
              transition={{ type: 'spring', stiffness: 300 }}
              style={{ fontWeight: 'bold' }}
            >
              {consensus}%
            </motion.span>
          </div>

          {/* Progress bar container */}
          <div
            style={{
              width: '100%',
              height: '24px',
              background: 'rgba(255, 255, 255, 0.1)',
              borderRadius: '12px',
              overflow: 'hidden',
              position: 'relative',
            }}
          >
            {/* Threshold marker */}
            <div
              style={{
                position: 'absolute',
                left: `${consensusThreshold}%`,
                top: 0,
                bottom: 0,
                width: '2px',
                background: 'rgba(255, 255, 255, 0.5)',
                zIndex: 2,
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  top: '-20px',
                  left: '50%',
                  transform: 'translateX(-50%)',
                  fontSize: '0.625rem',
                  color: 'rgba(255, 255, 255, 0.7)',
                  whiteSpace: 'nowrap',
                }}
              >
                Required: {consensusThreshold}%
              </div>
            </div>

            {/* Animated fill */}
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${consensus}%` }}
              transition={{
                type: 'spring',
                stiffness: 100,
                damping: 20,
              }}
              style={{
                height: '100%',
                background: isDecisionMade
                  ? 'linear-gradient(90deg, #00ff88, #00ffcc)'
                  : 'linear-gradient(90deg, #667eea, #00f7ff)',
                boxShadow: isDecisionMade ? '0 0 20px #00ff88' : '0 0 20px #00f7ff',
              }}
            />
          </div>

          {/* Decision status */}
          {isDecisionMade && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              style={{
                marginTop: '0.5rem',
                padding: '0.5rem 1rem',
                background: 'rgba(0, 255, 136, 0.2)',
                borderRadius: '8px',
                border: '1px solid #00ff88',
                textAlign: 'center',
                color: '#00ff88',
                fontWeight: 'bold',
              }}
            >
              ✓ Consensus Reached!
            </motion.div>
          )}
        </div>
      </div>

      {/* Agent Votes */}
      <div className="agents-list" style={{ marginTop: '1.5rem' }}>
        <h4 style={{ color: 'rgba(255, 255, 255, 0.7)', marginBottom: '1rem', fontSize: '0.875rem' }}>
          Agent Votes
        </h4>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {agents.map((agent, index) => (
            <motion.div
              key={agent.name}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              style={{
                padding: '0.75rem',
                background: 'rgba(255, 255, 255, 0.05)',
                borderRadius: '8px',
                border: `1px solid ${getVoteColor(agent.vote)}33`,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  {/* Vote indicator */}
                  <motion.div
                    animate={
                      agent.vote === 'pending'
                        ? { scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }
                        : {}
                    }
                    transition={{
                      duration: 1.5,
                      repeat: agent.vote === 'pending' ? Infinity : 0,
                    }}
                    style={{
                      width: '12px',
                      height: '12px',
                      borderRadius: '50%',
                      background: getVoteColor(agent.vote),
                      boxShadow: `0 0 10px ${getVoteColor(agent.vote)}`,
                    }}
                  />
                  <span style={{ fontWeight: 500 }}>{agent.name}</span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  {agent.vote !== 'pending' && (
                    <>
                      <span style={{ fontSize: '0.75rem', color: 'rgba(255, 255, 255, 0.6)' }}>
                        {agent.confidence}% confident
                      </span>
                      <span style={{ color: getVoteColor(agent.vote), fontSize: '1.25rem' }}>
                        {agent.vote === 'yes' ? '✓' : '✗'}
                      </span>
                    </>
                  )}
                  {agent.vote === 'pending' && (
                    <span style={{ fontSize: '0.75rem', color: 'rgba(255, 255, 255, 0.4)' }}>
                      Deliberating...
                    </span>
                  )}
                </div>
              </div>

              {/* Confidence bar */}
              {agent.vote !== 'pending' && (
                <div
                  style={{
                    marginTop: '0.5rem',
                    width: '100%',
                    height: '4px',
                    background: 'rgba(255, 255, 255, 0.1)',
                    borderRadius: '2px',
                    overflow: 'hidden',
                  }}
                >
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${agent.confidence}%` }}
                    transition={{ duration: 0.5, delay: index * 0.1 + 0.2 }}
                    style={{
                      height: '100%',
                      background: getVoteColor(agent.vote),
                    }}
                  />
                </div>
              )}

              {/* Reasoning */}
              {agent.reasoning && (
                <div
                  style={{
                    marginTop: '0.5rem',
                    fontSize: '0.75rem',
                    color: 'rgba(255, 255, 255, 0.5)',
                    fontStyle: 'italic',
                  }}
                >
                  "{agent.reasoning}"
                </div>
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};
