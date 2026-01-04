import React from 'react';
import { motion } from 'framer-motion';

export interface FlowNodeProps {
  icon: string;
  title: string;
  status: 'idle' | 'active' | 'complete' | 'error';
  description?: string;
  progress?: number;
  onClick?: () => void;
  delay?: number;
}

export const FlowNode: React.FC<FlowNodeProps> = ({
  icon,
  title,
  status,
  description,
  progress,
  onClick,
  delay = 0,
}) => {
  const getStatusColor = () => {
    switch (status) {
      case 'active':
        return '#00f7ff'; // Cyan
      case 'complete':
        return '#00ff88'; // Green
      case 'error':
        return '#ef4444'; // Red
      default:
        return '#667eea'; // Purple
    }
  };

  const getBorderColor = () => {
    switch (status) {
      case 'active':
        return 'rgba(0, 247, 255, 0.5)';
      case 'complete':
        return 'rgba(0, 255, 136, 0.5)';
      case 'error':
        return 'rgba(239, 68, 68, 0.5)';
      default:
        return 'rgba(102, 126, 234, 0.3)';
    }
  };

  return (
    <motion.div
      className="flow-node"
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{
        delay,
        duration: 0.5,
        type: 'spring',
        stiffness: 200,
      }}
      onClick={onClick}
      style={{
        border: `2px solid ${getBorderColor()}`,
        boxShadow: status === 'active' ? `0 0 20px ${getStatusColor()}` : 'none',
        cursor: onClick ? 'pointer' : 'default',
      }}
    >
      {/* Pulsing animation for active state */}
      {status === 'active' && (
        <motion.div
          className="node-pulse"
          animate={{
            scale: [1, 1.5, 1],
            opacity: [0.5, 0, 0.5],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          style={{
            position: 'absolute',
            inset: -10,
            borderRadius: 'inherit',
            border: `2px solid ${getStatusColor()}`,
            pointerEvents: 'none',
          }}
        />
      )}

      {/* Icon */}
      <motion.div
        className="node-icon"
        animate={
          status === 'active'
            ? {
                scale: [1, 1.1, 1],
                rotate: [0, 5, -5, 0],
              }
            : {}
        }
        transition={{
          duration: 1.5,
          repeat: status === 'active' ? Infinity : 0,
          ease: 'easeInOut',
        }}
        style={{ fontSize: '2rem' }}
      >
        {icon}
      </motion.div>

      {/* Title */}
      <div
        className="node-title"
        style={{
          color: getStatusColor(),
          fontWeight: 600,
          marginTop: '0.5rem',
        }}
      >
        {title}
      </div>

      {/* Description */}
      {description && (
        <div
          className="node-description"
          style={{
            fontSize: '0.75rem',
            color: 'rgba(255, 255, 255, 0.6)',
            marginTop: '0.25rem',
          }}
        >
          {description}
        </div>
      )}

      {/* Progress bar */}
      {typeof progress === 'number' && (
        <div
          className="node-progress"
          style={{
            width: '100%',
            height: '4px',
            background: 'rgba(255, 255, 255, 0.1)',
            borderRadius: '2px',
            marginTop: '0.5rem',
            overflow: 'hidden',
          }}
        >
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.5 }}
            style={{
              height: '100%',
              background: `linear-gradient(90deg, ${getStatusColor()}, ${getStatusColor()}bb)`,
            }}
          />
        </div>
      )}

      {/* Status badge */}
      <div
        className="node-status-badge"
        style={{
          position: 'absolute',
          top: '0.5rem',
          right: '0.5rem',
          width: '8px',
          height: '8px',
          borderRadius: '50%',
          background: getStatusColor(),
          boxShadow: `0 0 10px ${getStatusColor()}`,
        }}
      >
        {status === 'active' && (
          <motion.div
            animate={{ scale: [1, 1.5, 1], opacity: [1, 0, 1] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            style={{
              position: 'absolute',
              inset: -2,
              borderRadius: '50%',
              background: getStatusColor(),
            }}
          />
        )}
      </div>
    </motion.div>
  );
};
