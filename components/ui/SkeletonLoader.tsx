'use client';

import React from 'react';

interface SkeletonLoaderProps {
  shape?: 'line' | 'circle' | 'card' | 'metric-card';
  width?: string;
  height?: string;
  className?: string;
}

const SkeletonLoader: React.FC<SkeletonLoaderProps> = ({
  shape = 'line',
  width = '100%',
  height = '1rem',
  className = '',
}) => {
  const baseStyles = 'animate-pulse bg-gray-200 rounded';
  
  const shapeStyles = {
    line: 'rounded',
    circle: 'rounded-full',
    card: 'rounded-lg',
    'metric-card': 'rounded-lg',
  };
  
  const defaultDimensions = {
    line: { width, height },
    circle: { width: width || '2rem', height: height || '2rem' },
    card: { width: '100%', height: '12rem' },
    'metric-card': { width: '100%', height: '8rem' },
  };
  
  const dimensions = defaultDimensions[shape];
  
  return (
    <div
      className={`${baseStyles} ${shapeStyles[shape]} ${className}`}
      style={{ width: dimensions.width, height: dimensions.height }}
    />
  );
};

export default SkeletonLoader;
