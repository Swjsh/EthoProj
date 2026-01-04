import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { DecisionConsensus, AgentVote } from './DecisionConsensus';

export interface CouncilAgent {
  id: string;
  name: string;
  icon: string;
  color: string;
  personality: string;
}

export interface CouncilMessage {
  agentId: string;
  message: string;
  timestamp: number;
}

export interface OwlexCouncilViewerProps {
  isActive?: boolean;
  autoStart?: boolean;
  onDecisionMade?: (decision: string) => void;
}

const defaultAgents: CouncilAgent[] = [
  {
    id: 'sonnet',
    name: 'Claude Sonnet',
    icon: '🎯',
    color: '#667eea',
    personality: 'Precise & Efficient',
  },
  {
    id: 'opus',
    name: 'Claude Opus',
    icon: '🧠',
    color: '#00f7ff',
    personality: 'Deep Thinker',
  },
  {
    id: 'gemini',
    name: 'Gemini Pro',
    icon: '💎',
    color: '#00ff88',
    personality: 'Creative & Fast',
  },
  {
    id: 'gpt4',
    name: 'GPT-4',
    icon: '⚡',
    color: '#f59e0b',
    personality: 'Versatile',
  },
];

const sampleDeliberation: CouncilMessage[] = [
  {
    agentId: 'sonnet',
    message: 'I recommend using TypeScript strict mode for better type safety.',
    timestamp: 0,
  },
  {
    agentId: 'gemini',
    message: 'Agreed! We should also add error boundaries to catch runtime issues.',
    timestamp: 1000,
  },
  {
    agentId: 'opus',
    message: 'Good points. I suggest implementing a caching layer to optimize performance.',
    timestamp: 2000,
  },
  {
    agentId: 'gpt4',
    message: 'All excellent suggestions. Let\'s use TestSprite MCP for comprehensive testing.',
    timestamp: 3000,
  },
];

export const OwlexCouncilViewer: React.FC<OwlexCouncilViewerProps> = ({
  isActive = false,
  autoStart = false,
  onDecisionMade,
}) => {
  const [deliberationStage, setDeliberationStage] = useState<'idle' | 'discussing' | 'voting' | 'decided'>('idle');
  const [messages, setMessages] = useState<CouncilMessage[]>([]);
  const [votes, setVotes] = useState<AgentVote[]>([]);
  const [currentMessageIndex, setCurrentMessageIndex] = useState(0);

  useEffect(() => {
    if (autoStart && isActive) {
      startDeliberation();
    }
  }, [autoStart, isActive]);

  useEffect(() => {
    if (deliberationStage !== 'discussing') return;

    if (currentMessageIndex >= sampleDeliberation.length) {
      // Move to voting stage
      setTimeout(() => {
        setDeliberationStage('voting');
        initiateVoting();
      }, 1000);
      return;
    }

    const message = sampleDeliberation[currentMessageIndex];
    const timer = setTimeout(() => {
      setMessages((prev) => [...prev, message]);
      setCurrentMessageIndex((prev) => prev + 1);
    }, message.timestamp);

    return () => clearTimeout(timer);
  }, [deliberationStage, currentMessageIndex]);

  const startDeliberation = () => {
    setDeliberationStage('discussing');
    setMessages([]);
    setVotes([]);
    setCurrentMessageIndex(0);
  };

  const initiateVoting = () => {
    // Simulate sequential voting
    const initialVotes: AgentVote[] = defaultAgents.map((agent) => ({
      name: agent.name,
      vote: 'pending' as const,
      confidence: 0,
    }));
    setVotes(initialVotes);

    // Each agent votes with a delay
    defaultAgents.forEach((agent, index) => {
      setTimeout(() => {
        const confidence = 75 + Math.floor(Math.random() * 20); // 75-95% confidence
        setVotes((prev) =>
          prev.map((v) =>
            v.name === agent.name
              ? {
                  ...v,
                  vote: 'yes' as const,
                  confidence,
                  reasoning: getVoteReasoning(agent.id),
                }
              : v
          )
        );
      }, (index + 1) * 1000);
    });
  };

  const getVoteReasoning = (agentId: string): string => {
    const reasons: Record<string, string> = {
      sonnet: 'Type safety will prevent 80% of runtime errors',
      opus: 'Caching reduces API calls by 60%',
      gemini: 'Error boundaries improve user experience',
      gpt4: 'TestSprite ensures code quality',
    };
    return reasons[agentId] || 'Good approach overall';
  };

  const handleDecisionComplete = () => {
    setDeliberationStage('decided');
    if (onDecisionMade) {
      onDecisionMade('Use TypeScript strict mode + TestSprite MCP + Error Boundaries + Caching');
    }
  };

  const handleReset = () => {
    setDeliberationStage('idle');
    setMessages([]);
    setVotes([]);
    setCurrentMessageIndex(0);
  };

  const getAgentInfo = (agentId: string) => {
    return defaultAgents.find((a) => a.id === agentId);
  };

  return (
    <div className="owlex-council-viewer">
      {/* Header */}
      <div className="council-header" style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <motion.div
              animate={{
                rotate: deliberationStage === 'discussing' ? 360 : 0,
              }}
              transition={{
                duration: 3,
                repeat: deliberationStage === 'discussing' ? Infinity : 0,
                ease: 'linear',
              }}
              style={{ fontSize: '3rem' }}
            >
              🦉
            </motion.div>
            <div>
              <h2 style={{ color: '#667eea', margin: 0 }}>Owlex Council Chamber</h2>
              <div style={{ fontSize: '0.875rem', color: 'rgba(255, 255, 255, 0.6)', marginTop: '0.25rem' }}>
                Multi-Agent Deliberation System
              </div>
            </div>
          </div>

          {/* Controls */}
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            {deliberationStage === 'idle' && (
              <motion.button
                onClick={startDeliberation}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                style={{
                  padding: '0.75rem 1.5rem',
                  background: 'linear-gradient(135deg, #667eea, #764ba2)',
                  border: 'none',
                  borderRadius: '8px',
                  color: 'white',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                🎬 Start Deliberation
              </motion.button>
            )}
            {deliberationStage !== 'idle' && (
              <motion.button
                onClick={handleReset}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                style={{
                  padding: '0.75rem 1.5rem',
                  background: 'rgba(255, 255, 255, 0.1)',
                  border: '1px solid rgba(255, 255, 255, 0.2)',
                  borderRadius: '8px',
                  color: 'white',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                🔄 Reset
              </motion.button>
            )}
          </div>
        </div>
      </div>

      {/* Council Agents */}
      <div
        className="council-agents"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '1rem',
          marginBottom: '2rem',
        }}
      >
        {defaultAgents.map((agent, index) => (
          <motion.div
            key={agent.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            style={{
              padding: '1rem',
              background: 'rgba(255, 255, 255, 0.05)',
              borderRadius: '12px',
              border: `2px solid ${agent.color}33`,
              textAlign: 'center',
            }}
          >
            <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>{agent.icon}</div>
            <div style={{ fontWeight: 600, color: agent.color, marginBottom: '0.25rem' }}>{agent.name}</div>
            <div style={{ fontSize: '0.75rem', color: 'rgba(255, 255, 255, 0.5)' }}>{agent.personality}</div>
          </motion.div>
        ))}
      </div>

      {/* Deliberation Area */}
      <AnimatePresence mode="wait">
        {deliberationStage === 'discussing' && (
          <motion.div
            key="discussion"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="deliberation-discussion"
            style={{
              padding: '1.5rem',
              background: 'rgba(102, 126, 234, 0.1)',
              borderRadius: '12px',
              border: '2px solid rgba(102, 126, 234, 0.3)',
              marginBottom: '2rem',
              minHeight: '300px',
            }}
          >
            <h3 style={{ color: '#667eea', marginBottom: '1rem' }}>💬 Live Discussion</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <AnimatePresence>
                {messages.map((msg, index) => {
                  const agent = getAgentInfo(msg.agentId);
                  if (!agent) return null;

                  return (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, x: -20, scale: 0.9 }}
                      animate={{ opacity: 1, x: 0, scale: 1 }}
                      transition={{ type: 'spring', stiffness: 200 }}
                      style={{
                        display: 'flex',
                        gap: '0.75rem',
                        padding: '1rem',
                        background: 'rgba(255, 255, 255, 0.05)',
                        borderRadius: '8px',
                        borderLeft: `4px solid ${agent.color}`,
                      }}
                    >
                      <div style={{ fontSize: '1.5rem' }}>{agent.icon}</div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 600, color: agent.color, marginBottom: '0.25rem' }}>
                          {agent.name}
                        </div>
                        <div style={{ fontSize: '0.875rem', lineHeight: '1.5' }}>{msg.message}</div>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>

              {currentMessageIndex < sampleDeliberation.length && (
                <motion.div
                  animate={{ opacity: [0.5, 1, 0.5] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                  style={{
                    padding: '1rem',
                    textAlign: 'center',
                    color: 'rgba(255, 255, 255, 0.5)',
                    fontSize: '0.875rem',
                  }}
                >
                  Agents are deliberating...
                </motion.div>
              )}
            </div>
          </motion.div>
        )}

        {deliberationStage === 'voting' && (
          <motion.div
            key="voting"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="deliberation-voting"
            style={{
              padding: '1.5rem',
              background: 'rgba(0, 255, 136, 0.1)',
              borderRadius: '12px',
              border: '2px solid rgba(0, 255, 136, 0.3)',
              marginBottom: '2rem',
            }}
          >
            <DecisionConsensus
              agents={votes}
              consensusThreshold={75}
              onComplete={handleDecisionComplete}
            />
          </motion.div>
        )}

        {deliberationStage === 'decided' && (
          <motion.div
            key="decided"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: 'spring', stiffness: 200 }}
            className="deliberation-decision"
            style={{
              padding: '2rem',
              background: 'linear-gradient(135deg, rgba(0, 255, 136, 0.2), rgba(0, 247, 255, 0.2))',
              borderRadius: '12px',
              border: '2px solid #00ff88',
              textAlign: 'center',
            }}
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1, rotate: [0, -10, 10, 0] }}
              transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
              style={{ fontSize: '4rem', marginBottom: '1rem' }}
            >
              ⚖️
            </motion.div>
            <h2 style={{ color: '#00ff88', marginBottom: '1rem' }}>Decision Reached!</h2>
            <div
              style={{
                fontSize: '1.125rem',
                lineHeight: '1.6',
                padding: '1rem',
                background: 'rgba(0, 0, 0, 0.2)',
                borderRadius: '8px',
              }}
            >
              Implement TypeScript strict mode with TestSprite MCP testing, error boundaries, and caching layer
            </div>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              style={{
                marginTop: '1.5rem',
                fontSize: '0.875rem',
                color: 'rgba(255, 255, 255, 0.7)',
              }}
            >
              ✓ Unanimous consensus achieved with 87% average confidence
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Transcript */}
      {messages.length > 0 && deliberationStage !== 'idle' && (
        <div
          className="council-transcript"
          style={{
            padding: '1rem',
            background: 'rgba(255, 255, 255, 0.03)',
            borderRadius: '8px',
            border: '1px solid rgba(255, 255, 255, 0.1)',
          }}
        >
          <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'rgba(255, 255, 255, 0.5)', marginBottom: '0.5rem' }}>
            📜 TRANSCRIPT
          </div>
          <div style={{ fontSize: '0.75rem', color: 'rgba(255, 255, 255, 0.6)', lineHeight: '1.6' }}>
            {messages.map((msg, i) => {
              const agent = getAgentInfo(msg.agentId);
              return (
                <div key={i} style={{ marginBottom: '0.25rem' }}>
                  <span style={{ color: agent?.color, fontWeight: 600 }}>{agent?.name}:</span> {msg.message}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
