'use client';

import { useState } from 'react';
import { X } from 'lucide-react';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';

interface HabitLogModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: any) => Promise<void>;
  existingData?: any;
}

export default function HabitLogModal({
  isOpen,
  onClose,
  onSave,
  existingData,
}: HabitLogModalProps) {
  const [loading, setLoading] = useState(false);
  const [steps, setSteps] = useState(existingData?.steps?.toString() || '');
  const [caloriesIn, setCaloriesIn] = useState(existingData?.calories_in?.toString() || '');
  const [caloriesOut, setCaloriesOut] = useState(existingData?.calories_out?.toString() || '');
  const [sleepHours, setSleepHours] = useState(existingData?.sleep_hours?.toString() || '');
  const [stressLevel, setStressLevel] = useState(existingData?.stress_level?.toString() || '');
  const [waterMl, setWaterMl] = useState(existingData?.water_ml?.toString() || '');
  const [notes, setNotes] = useState(existingData?.notes || '');

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await onSave({
        steps: steps ? parseInt(steps) : null,
        calories_in: caloriesIn ? parseInt(caloriesIn) : null,
        calories_out: caloriesOut ? parseInt(caloriesOut) : null,
        sleep_hours: sleepHours ? parseFloat(sleepHours) : null,
        stress_level: stressLevel ? parseInt(stressLevel) : null,
        water_ml: waterMl ? parseInt(waterMl) : null,
        notes: notes || null,
      });
      onClose();
    } catch (error) {
      console.error('Error saving habit log:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-4 border-b">
          <h2 className="text-lg font-semibold">Log Today's Data</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          <Input
            type="number"
            label="Steps"
            placeholder="10000"
            value={steps}
            onChange={(e) => setSteps(e.target.value)}
            helperText="Goal: 10,000 steps"
          />

          <Input
            type="number"
            label="Calories In (kcal)"
            placeholder="2000"
            value={caloriesIn}
            onChange={(e) => setCaloriesIn(e.target.value)}
          />

          <Input
            type="number"
            label="Calories Burned (kcal)"
            placeholder="500"
            value={caloriesOut}
            onChange={(e) => setCaloriesOut(e.target.value)}
          />

          <Input
            type="number"
            label="Sleep Hours"
            placeholder="7"
            step="0.1"
            value={sleepHours}
            onChange={(e) => setSleepHours(e.target.value)}
            helperText="Recommended: 7-9 hours"
          />

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Stress Level (1-10)
            </label>
            <div className="flex items-center space-x-2">
              <input
                type="range"
                min="1"
                max="10"
                value={stressLevel || 5}
                onChange={(e) => setStressLevel(e.target.value)}
                className="flex-1"
              />
              <span className="w-8 text-center font-medium">{stressLevel || 5}</span>
            </div>
            <p className="text-xs text-gray-500 mt-1">1 = Low stress, 10 = High stress</p>
          </div>

          <Input
            type="number"
            label="Water Intake (ml)"
            placeholder="2000"
            value={waterMl}
            onChange={(e) => setWaterMl(e.target.value)}
            helperText="Recommended: 2000-2500 ml"
          />

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Notes (optional)
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="How are you feeling today?"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-nutrisync-green-400 min-h-[80px]"
            />
          </div>

          <div className="flex space-x-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              loading={loading}
              className="flex-1"
            >
              Save
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
