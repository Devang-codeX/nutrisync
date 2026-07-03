'use client';

import React from 'react';

interface BadgeProps {
  variant?: 'green' | 'blue' | 'orange' | 'gray' | 'red';
  size?: 'sm' | 'md';
  children: React.ReactNode;
  className?: string;
}

const Badge: React.FC<BadgeProps> = ({
  variant = 'gray',
  size = 'md',
  children,
  className = '',
}) => {
  const baseStyles = 'inline-flex items-center font-medium rounded-full';
  
  const variantStyles = {
    green: 'bg-nutrisync-green-100 text-nutrisync-green-800',
    blue: 'bg-wellness-blue-100 text-wellness-blue-800',
    orange: 'bg-energy-orange-100 text-energy-orange-800',
    gray: 'bg-gray-100 text-gray-800',
    red: 'bg-red-100 text-red-800',
  };
  
  const sizeStyles = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-3 py-1 text-sm',
  };
  
  return (
    <span className={`${baseStyles} ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}>
      {children}
    </span>
  );
};

export default Badge;
