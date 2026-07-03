'use client';

import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

const Input: React.FC<InputProps> = ({
  label,
  error,
  helperText,
  className = '',
  type = 'text',
  ...props
}) => {
  const baseStyles = 'w-full px-4 py-2 border rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-offset-1';
  
  const stateStyles = error
    ? 'border-red-500 focus:ring-red-500 text-red-900'
    : 'border-gray-300 focus:ring-nutrisync-green-400 focus:border-nutrisync-green-400';
  
  const disabledStyles = props.disabled ? 'bg-gray-100 cursor-not-allowed' : 'bg-white';
  
  return (
    <div className="w-full">
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-1">
          {label}
        </label>
      )}
      <input
        type={type}
        className={`${baseStyles} ${stateStyles} ${disabledStyles} ${className}`}
        {...props}
      />
      {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
      {helperText && !error && <p className="mt-1 text-sm text-gray-500">{helperText}</p>}
    </div>
  );
};

export default Input;
