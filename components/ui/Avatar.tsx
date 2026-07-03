'use client';

import React from 'react';

interface AvatarProps {
  src?: string;
  alt?: string;
  initials?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const Avatar: React.FC<AvatarProps> = ({
  src,
  alt = '',
  initials,
  size = 'md',
  className = '',
}) => {
  const sizeStyles = {
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-14 h-14 text-base',
  };
  
  if (src) {
    return (
      <img
        src={src}
        alt={alt}
        className={`${sizeStyles[size]} rounded-full object-cover ${className}`}
      />
    );
  }
  
  return (
    <div
      className={`${sizeStyles[size]} rounded-full bg-nutrisync-green-100 text-nutrisync-green-700 flex items-center justify-center font-semibold ${className}`}
    >
      {initials || '?'}
    </div>
  );
};

export default Avatar;
