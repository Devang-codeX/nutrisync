'use client';

import { useState } from 'react';
import { Calendar, Clock, ChevronRight } from 'lucide-react';

interface TimeSlot {
  id: string;
  time: string;
  available: boolean;
}

interface DateSlot {
  date: string;
  displayDate: string;
  dayName: string;
  slots: TimeSlot[];
}

interface BookingCardProps {
  title: string;
  description?: string;
  dates: DateSlot[];
  onSlotSelect: (date: string, slotId: string, time: string) => void;
  selectedDate?: string;
  selectedSlot?: string;
}

export default function BookingCard({
  title,
  description,
  dates,
  onSlotSelect,
  selectedDate,
  selectedSlot,
}: BookingCardProps) {
  const [activeDate, setActiveDate] = useState(dates[0]?.date || '');

  const activeDateData = dates.find((d) => d.date === activeDate);

  return (
    <div className="bg-white rounded-lg shadow-sm p-6">
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
        {description && (
          <p className="text-sm text-gray-600 mt-1">{description}</p>
        )}
      </div>

      {/* Date Selection */}
      <div className="mb-4">
        <div className="flex gap-2 overflow-x-auto pb-2">
          {dates.map((date) => (
            <button
              key={date.date}
              onClick={() => setActiveDate(date.date)}
              className={`flex-shrink-0 px-4 py-3 rounded-lg border transition-colors ${
                activeDate === date.date
                  ? 'border-nutrisync-green-400 bg-nutrisync-green-50 text-nutrisync-green-900'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className="text-xs text-gray-500">{date.dayName}</div>
              <div className="text-sm font-medium">{date.displayDate}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Time Slots */}
      {activeDateData && (
        <div>
          <div className="flex items-center gap-2 mb-3">
            <Clock className="w-4 h-4 text-gray-400" />
            <span className="text-sm font-medium text-gray-700">Available Time Slots</span>
          </div>
          
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {activeDateData.slots.map((slot) => (
              <button
                key={slot.id}
                onClick={() => slot.available && onSlotSelect(activeDate, slot.id, slot.time)}
                disabled={!slot.available}
                className={`flex items-center justify-between px-3 py-2 rounded-lg border transition-colors ${
                  selectedDate === activeDate && selectedSlot === slot.id
                    ? 'border-nutrisync-green-400 bg-nutrisync-green-400 text-nutrisync-green-900'
                    : slot.available
                    ? 'border-gray-200 hover:border-nutrisync-green-400 hover:bg-nutrisync-green-50'
                    : 'border-gray-100 bg-gray-50 text-gray-400 cursor-not-allowed'
                }`}
              >
                <span className="text-sm">{slot.time}</span>
                {slot.available && (
                  <ChevronRight className="w-4 h-4" />
                )}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
