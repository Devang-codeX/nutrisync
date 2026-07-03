'use client';

import { Check, Package, Truck, Home, Calendar, Video } from 'lucide-react';

interface StatusStep {
  label: string;
  icon: React.ReactNode;
  completed: boolean;
  current?: boolean;
  date?: string;
}

interface StatusTimelineProps {
  type: 'order' | 'consultation';
  steps: StatusStep[];
}

export default function StatusTimeline({ type, steps }: StatusTimelineProps) {
  return (
    <div className="flex items-start gap-2">
      {steps.map((step, index) => (
        <div key={index} className="flex-1 flex flex-col items-center">
          {/* Icon Circle */}
          <div
            className={`w-10 h-10 rounded-full flex items-center justify-center ${
              step.completed
                ? 'bg-nutrisync-green-400 text-nutrisync-green-900'
                : step.current
                ? 'bg-nutrisync-green-100 text-nutrisync-green-600 border-2 border-nutrisync-green-400'
                : 'bg-gray-100 text-gray-400'
            }`}
          >
            {step.completed ? (
              <Check className="w-5 h-5" />
            ) : (
              step.icon
            )}
          </div>

          {/* Label */}
          <div className="mt-2 text-center">
            <p
              className={`text-xs font-medium ${
                step.completed || step.current
                  ? 'text-gray-900'
                  : 'text-gray-400'
              }`}
            >
              {step.label}
            </p>
            {step.date && (
              <p className="text-xs text-gray-500 mt-1">{step.date}</p>
            )}
          </div>

          {/* Connector Line */}
          {index < steps.length - 1 && (
            <div
              className={`h-0.5 w-full mt-4 ${
                step.completed ? 'bg-nutrisync-green-400' : 'bg-gray-200'
              }`}
            />
          )}
        </div>
      ))}
    </div>
  );
}

// Helper functions to create steps
export function createOrderSteps(status: string, dates?: { [key: string]: string }): StatusStep[] {
  const steps: StatusStep[] = [
    {
      label: 'Ordered',
      icon: <Package className="w-4 h-4" />,
      completed: true,
      date: dates?.ordered,
    },
    {
      label: 'Packed',
      icon: <Package className="w-4 h-4" />,
      completed: status === 'packed' || status === 'shipped' || status === 'delivered',
      current: status === 'packed',
      date: dates?.packed,
    },
    {
      label: 'Shipped',
      icon: <Truck className="w-4 h-4" />,
      completed: status === 'shipped' || status === 'delivered',
      current: status === 'shipped',
      date: dates?.shipped,
    },
    {
      label: 'Delivered',
      icon: <Home className="w-4 h-4" />,
      completed: status === 'delivered',
      current: status === 'delivered',
      date: dates?.delivered,
    },
  ];

  return steps;
}

export function createConsultationSteps(status: string, dates?: { [key: string]: string }): StatusStep[] {
  const steps: StatusStep[] = [
    {
      label: 'Scheduled',
      icon: <Calendar className="w-4 h-4" />,
      completed: true,
      date: dates?.scheduled,
    },
    {
      label: 'Completed',
      icon: <Video className="w-4 h-4" />,
      completed: status === 'completed',
      current: status === 'completed',
      date: dates?.completed,
    },
  ];

  return steps;
}
