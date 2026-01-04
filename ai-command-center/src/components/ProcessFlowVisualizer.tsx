import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FlowNode } from './FlowNode';

export interface WorkflowStep {
  id: string;
  icon: string;
  title: string;
  description: string;
  duration: number; // milliseconds
  substeps?: string[];
}

export interface ProcessFlowVisualizerProps {
  isActive?: boolean;
  autoPlay?: boolean;
  onComplete?: () => void;
}

const defaultWorkflow: WorkflowStep[] = [
  {
    id: 'input',
    icon: '👤',
    title: 'Power User Command',
    description: 'User enters command',
    duration: 1000,
  },
  {
    id: 'parse',
    icon: '📖',
    title: 'Command Parser',
    description: 'Reading and parsing input',
    duration: 800,
  },
  {
    id: 'brain',
    icon: '🧠',
    title: 'Brain Orchestrator',
    description: 'Activating AI brain',
    duration: 1200,
  },
  {
    id: 'council',
    icon: '🦉',
    title: 'Owlex Council',
    description: 'Council deliberation',
    duration: 3000,
    substeps: [
      'Sonnet: "Use TypeScript strict mode"',
      'Gemini: "Add error boundaries"',
      'Opus: "Implement caching layer"',
      'Voting... Consensus: 87%',
    ],
  },
  {
    id: 'decision',
    icon: '✅',
    title: 'Decision Made',
    description: 'Use MCP TestSprite',
    duration: 1000,
  },
  {
    id: 'testsprite',
    icon: '🧪',
    title: 'TestSprite MCP',
    description: 'Running tests',
    duration: 4000,
    substeps: [
      'Bootstrapping tests...',
      'Running 47 test cases...',
      '✅ 45 passed',
      '🐛 2 bugs found → Auto-fixing...',
    ],
  },
  {
    id: 'designer',
    icon: '👁️',
    title: 'UI Designer',
    description: 'Visual review',
    duration: 2000,
    substeps: ['Visual regression check', 'Accessibility audit', '✅ Looks great!'],
  },
  {
    id: 'backend',
    icon: '📦',
    title: 'Backend Engine',
    description: 'Optimizing render path',
    duration: 2500,
    substeps: [
      'Read architecture docs',
      'Optimized render path',
      'Used Context7 for best practices',
    ],
  },
  {
    id: 'complete',
    icon: '🎉',
    title: 'Project Delivered',
    description: 'Success!',
    duration: 2000,
  },
];

export const ProcessFlowVisualizer: React.FC<ProcessFlowVisualizerProps> = ({
  isActive = false,
  autoPlay = false,
  onComplete,
}) => {
  const [currentStep, setCurrentStep] = useState(-1);
  const [stepProgress, setStepProgress] = useState(0);
  const [substepIndex, setSubstepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(autoPlay);
  const [expandedStep, setExpandedStep] = useState<string | null>(null);

  useEffect(() => {
    if (!isPlaying || !isActive) return;

    if (currentStep === -1) {
      // Start the workflow
      setCurrentStep(0);
      setStepProgress(0);
      setSubstepIndex(0);
      return;
    }

    if (currentStep >= defaultWorkflow.length) {
      // Workflow complete
      setIsPlaying(false);
      if (onComplete) onComplete();
      return;
    }

    const step = defaultWorkflow[currentStep];
    const progressInterval = 50; // Update every 50ms
    const totalIntervals = step.duration / progressInterval;
    let intervals = 0;

    const timer = setInterval(() => {
      intervals++;
      const progress = (intervals / totalIntervals) * 100;
      setStepProgress(Math.min(progress, 100));

      // Update substep if applicable
      if (step.substeps) {
        const substepProgress = Math.floor((intervals / totalIntervals) * step.substeps.length);
        setSubstepIndex(Math.min(substepProgress, step.substeps.length - 1));
      }

      if (intervals >= totalIntervals) {
        clearInterval(timer);
        setTimeout(() => {
          setCurrentStep((prev) => prev + 1);
          setStepProgress(0);
          setSubstepIndex(0);
        }, 300);
      }
    }, progressInterval);

    return () => clearInterval(timer);
  }, [isPlaying, currentStep, isActive, onComplete]);

  const handlePlayPause = () => {
    setIsPlaying(!isPlaying);
  };

  const handleReset = () => {
    setCurrentStep(-1);
    setStepProgress(0);
    setSubstepIndex(0);
    setIsPlaying(false);
  };

  const handleStepClick = (stepId: string) => {
    setExpandedStep(expandedStep === stepId ? null : stepId);
  };

  const getStepStatus = (index: number) => {
    if (index < currentStep) return 'complete';
    if (index === currentStep) return 'active';
    if (!isPlaying && index === currentStep + 1) return 'idle';
    return 'idle';
  };

  return (
    <div className="process-flow-visualizer">
      {/* Controls */}
      <div className="flow-controls" style={{ marginBottom: '2rem', display: 'flex', gap: '1rem', justifyContent: 'center' }}>
        <motion.button
          className="flow-btn"
          onClick={handlePlayPause}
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
          {isPlaying ? '⏸️ Pause' : '▶️ Play'}
        </motion.button>
        <motion.button
          className="flow-btn"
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
      </div>

      {/* Workflow Steps */}
      <div className="workflow-container" style={{ position: 'relative' }}>
        <div
          className="workflow-steps"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '2rem',
            position: 'relative',
          }}
        >
          {defaultWorkflow.map((step, index) => (
            <div key={step.id} style={{ position: 'relative' }}>
              <FlowNode
                icon={step.icon}
                title={step.title}
                description={step.description}
                status={getStepStatus(index)}
                progress={index === currentStep ? stepProgress : undefined}
                onClick={() => handleStepClick(step.id)}
                delay={index * 0.1}
              />

              {/* Substeps expansion */}
              <AnimatePresence>
                {expandedStep === step.id && step.substeps && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    style={{
                      marginTop: '0.5rem',
                      padding: '1rem',
                      background: 'rgba(255, 255, 255, 0.05)',
                      borderRadius: '8px',
                      border: '1px solid rgba(102, 126, 234, 0.3)',
                    }}
                  >
                    <div style={{ fontSize: '0.75rem', fontWeight: 600, marginBottom: '0.5rem', color: '#00f7ff' }}>
                      Substeps:
                    </div>
                    {step.substeps.map((substep, subIndex) => (
                      <motion.div
                        key={subIndex}
                        initial={{ opacity: 0.3 }}
                        animate={{
                          opacity: index === currentStep && subIndex <= substepIndex ? 1 : 0.3,
                        }}
                        style={{
                          padding: '0.5rem',
                          marginBottom: '0.25rem',
                          fontSize: '0.75rem',
                          color: index === currentStep && subIndex === substepIndex ? '#00ff88' : 'rgba(255, 255, 255, 0.7)',
                        }}
                      >
                        {index === currentStep && subIndex === substepIndex && '▸ '}
                        {substep}
                      </motion.div>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Arrow connector */}
              {index < defaultWorkflow.length - 1 && (
                <motion.div
                  className="flow-arrow"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: index < currentStep ? 1 : 0.3 }}
                  style={{
                    position: 'absolute',
                    top: '50%',
                    right: '-2rem',
                    transform: 'translateY(-50%)',
                    fontSize: '1.5rem',
                    color: index < currentStep ? '#00ff88' : '#667eea',
                    zIndex: 0,
                  }}
                >
                  →
                </motion.div>
              )}
            </div>
          ))}
        </div>

        {/* Progress indicator */}
        {currentStep >= 0 && currentStep < defaultWorkflow.length && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            style={{
              marginTop: '2rem',
              padding: '1rem',
              background: 'rgba(0, 247, 255, 0.1)',
              borderRadius: '8px',
              border: '1px solid rgba(0, 247, 255, 0.3)',
              textAlign: 'center',
            }}
          >
            <div style={{ fontSize: '0.875rem', color: '#00f7ff', marginBottom: '0.5rem' }}>
              Current Step: {defaultWorkflow[currentStep].title}
            </div>
            {defaultWorkflow[currentStep].substeps && (
              <div style={{ fontSize: '0.75rem', color: 'rgba(255, 255, 255, 0.7)' }}>
                {defaultWorkflow[currentStep].substeps[substepIndex]}
              </div>
            )}
          </motion.div>
        )}

        {/* Completion message */}
        {currentStep >= defaultWorkflow.length && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: 'spring', stiffness: 200 }}
            style={{
              marginTop: '2rem',
              padding: '2rem',
              background: 'linear-gradient(135deg, rgba(0, 255, 136, 0.2), rgba(0, 247, 255, 0.2))',
              borderRadius: '12px',
              border: '2px solid #00ff88',
              textAlign: 'center',
            }}
          >
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🎉</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#00ff88', marginBottom: '0.5rem' }}>
              Workflow Complete!
            </div>
            <div style={{ fontSize: '0.875rem', color: 'rgba(255, 255, 255, 0.7)' }}>
              All steps executed successfully
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};
