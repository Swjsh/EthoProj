import React from 'react';

interface SplineMascotProps {
  className?: string;
}

export const SplineMascot: React.FC<SplineMascotProps> = ({ className = '' }) => {
  // Temporary fallback - Spline integration to be completed
  // ES Module import issues need to be resolved with webpack configuration

  return (
    <div className={`spline-fallback ${className}`}>
      <div className="fallback-icon">🤖</div>
    </div>
  );
};
