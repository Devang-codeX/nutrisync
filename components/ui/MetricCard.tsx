'use client';

import React from 'react';
import { LucideIcon, TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface MetricCardProps {
  label: string;
  value: string | number;
  unit?: string;
  trend?: 'up' | 'down' | 'neutral';
  trendValue?: string;
  icon?: LucideIcon;
  color?: 'green' | 'blue' | 'orange';
  className?: string;
}

const MetricCard: React.FC<MetricCardProps> = ({
  label,
  value,
  unit = '',
  trend = 'neutral',
  trendValue,
  icon: Icon,
  color = 'green',
  className = '',
}) => {
  const colorStyles = {
    green: 'bg-nutrisync-green-50 border-nutrisync-green-200',
    blue: 'bg-wellness-blue-50 border-wellness-blue-200',
    orange: 'bg-energy-orange-50 border-energy-orange-200',
  };
  
  const iconColorStyles = {
    green: 'text-nutrisync-green-600',
    blue: 'text-wellness-blue-600',
    orange: 'text-energy-orange-600',
  };
  
  const trendIcon = {
    up: <TrendingUp className="w-4 h-4 text-nutrisync-green-600" />,
    down: <TrendingDown className="w-4 h-4 text-red-600" />,
    neutral: <Minus className="w-4 h-4 text-gray-400" />,
  };
  
  const trendColor = {
    up: 'text-nutrisync-green-600',
    down: 'text-red-600',
    neutral: 'text-gray-400',
  };
  
  return (
    <div className={`p-6 rounded-lg border ${colorStyles[color]} ${className}`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600 mb-1">{label}</p>
          <p className="text-2xl font-bold text-gray-900">
            {value} {unit && <span className="text-lg font-normal text-gray-500">{unit}</span>}
          </p>
          {trendValue && (
            <div className="flex items-center mt-2">
              {trendIcon[trend]}
              <span className={`ml-1 text-sm font-medium ${trendColor[trend]}`}>
                {trendValue}
              </span>
            </div>
          )}
        </div>
        {Icon && <Icon className={`w-8 h-8 ${iconColorStyles[color]}`} />}
      </div>
    </div>
  );
};

export default MetricCard;
