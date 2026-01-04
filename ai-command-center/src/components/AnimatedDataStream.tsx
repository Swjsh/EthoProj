import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export interface Particle {
  id: string;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  color: string;
  duration: number;
}

export interface AnimatedDataStreamProps {
  isActive?: boolean;
  particleCount?: number;
  fromNode?: { x: number; y: number };
  toNode?: { x: number; y: number };
  color?: 'purple' | 'cyan' | 'green' | 'orange' | 'red';
}

export const AnimatedDataStream: React.FC<AnimatedDataStreamProps> = ({
  isActive = true,
  particleCount = 3,
  fromNode = { x: 0, y: 0 },
  toNode = { x: 100, y: 100 },
  color = 'cyan',
}) => {
  const [particles, setParticles] = useState<Particle[]>([]);

  const colorMap = {
    purple: '#667eea',
    cyan: '#00f7ff',
    green: '#00ff88',
    orange: '#f59e0b',
    red: '#ef4444',
  };

  const particleColor = colorMap[color];

  useEffect(() => {
    if (!isActive) {
      setParticles([]);
      return;
    }

    const createParticle = (): Particle => {
      const id = Math.random().toString(36).substr(2, 9);
      const duration = 1.5 + Math.random() * 0.5;

      return {
        id,
        startX: fromNode.x,
        startY: fromNode.y,
        endX: toNode.x,
        endY: toNode.y,
        color: particleColor,
        duration,
      };
    };

    // Initial particles
    const initialParticles = Array.from({ length: particleCount }, createParticle);
    setParticles(initialParticles);

    // Add new particles periodically
    const interval = setInterval(() => {
      setParticles((prev) => {
        // Remove old particles and add new ones
        const filtered = prev.slice(-particleCount + 1);
        return [...filtered, createParticle()];
      });
    }, 500);

    return () => clearInterval(interval);
  }, [isActive, fromNode, toNode, particleCount, particleColor]);

  const generatePath = (particle: Particle) => {
    const dx = particle.endX - particle.startX;
    const dy = particle.endY - particle.startY;

    // Create a smooth bezier curve
    const cx1 = particle.startX + dx * 0.3;
    const cy1 = particle.startY - Math.abs(dy) * 0.5;
    const cx2 = particle.startX + dx * 0.7;
    const cy2 = particle.endY - Math.abs(dy) * 0.5;

    return `M ${particle.startX} ${particle.startY} C ${cx1} ${cy1}, ${cx2} ${cy2}, ${particle.endX} ${particle.endY}`;
  };

  return (
    <svg
      className="animated-data-stream"
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 1,
      }}
    >
      <defs>
        {/* Gradient for particles */}
        <linearGradient id={`particle-gradient-${color}`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={particleColor} stopOpacity="0" />
          <stop offset="50%" stopColor={particleColor} stopOpacity="1" />
          <stop offset="100%" stopColor={particleColor} stopOpacity="0" />
        </linearGradient>

        {/* Glow filter */}
        <filter id={`particle-glow-${color}`}>
          <feGaussianBlur stdDeviation="2" result="coloredBlur" />
          <feMerge>
            <feMergeNode in="coloredBlur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <AnimatePresence>
        {particles.map((particle) => (
          <motion.g key={particle.id}>
            {/* Path trail */}
            <motion.path
              d={generatePath(particle)}
              fill="none"
              stroke={particle.color}
              strokeWidth="2"
              strokeOpacity="0.3"
              strokeDasharray="5,5"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 0.3 }}
              exit={{ opacity: 0 }}
              transition={{ duration: particle.duration, ease: 'linear' }}
            />

            {/* Moving particle */}
            <motion.circle
              r="4"
              fill={`url(#particle-gradient-${color})`}
              filter={`url(#particle-glow-${color})`}
              initial={{
                offsetDistance: '0%',
                scale: 0,
              }}
              animate={{
                offsetDistance: '100%',
                scale: [0, 1, 1, 0],
              }}
              exit={{ opacity: 0 }}
              transition={{
                duration: particle.duration,
                ease: 'linear',
                scale: {
                  times: [0, 0.1, 0.9, 1],
                  duration: particle.duration,
                }
              }}
              style={{
                offsetPath: `path("${generatePath(particle)}")`,
              }}
            />

            {/* Glow effect */}
            <motion.circle
              r="8"
              fill={particle.color}
              fillOpacity="0.2"
              initial={{
                offsetDistance: '0%',
                scale: 0,
              }}
              animate={{
                offsetDistance: '100%',
                scale: [0, 1.5, 1.5, 0],
              }}
              exit={{ opacity: 0 }}
              transition={{
                duration: particle.duration,
                ease: 'linear',
                scale: {
                  times: [0, 0.1, 0.9, 1],
                  duration: particle.duration,
                }
              }}
              style={{
                offsetPath: `path("${generatePath(particle)}")`,
              }}
            />
          </motion.g>
        ))}
      </AnimatePresence>
    </svg>
  );
};
