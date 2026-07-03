'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';

const HEALTH_GOALS = [
  'Lose Weight',
  'Build Fitness',
  'Reduce Stress',
  'Better Sleep',
  'Improve Nutrition',
  'Boost Immunity',
];

const DIETARY_PREFERENCES = [
  'Vegetarian',
  'Vegan',
  'Gluten-free',
  'Dairy-free',
  'No restrictions',
  'Jain',
];

export default function OnboardingPage() {
  const router = useRouter();
  const supabase = createClient();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Step 1: Basic profile
  const [fullName, setFullName] = useState('');
  const [department, setDepartment] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [gender, setGender] = useState('');

  // Step 2: Health info
  const [heightCm, setHeightCm] = useState('');
  const [weightKg, setWeightKg] = useState('');
  const [medicalConditions, setMedicalConditions] = useState<string[]>([]);

  // Step 3: Goals
  const [healthGoals, setHealthGoals] = useState<string[]>([]);

  // Step 4: Dietary preferences
  const [dietaryPreferences, setDietaryPreferences] = useState<string[]>([]);

  const toggleSelection = (item: string, selected: string[], setSelected: (items: string[]) => void) => {
    if (selected.includes(item)) {
      setSelected(selected.filter((i) => i !== item));
    } else {
      setSelected([...selected, item]);
    }
  };

  const handleNext = async () => {
    setError('');
    
    // Validation
    if (step === 1) {
      if (!fullName || !department || !dateOfBirth || !gender) {
        setError('Please fill in all fields');
        return;
      }
    }

    if (step === 2) {
      if (!heightCm || !weightKg) {
        setError('Please fill in all fields');
        return;
      }
    }

    if (step === 3 && healthGoals.length === 0) {
      setError('Please select at least one health goal');
      return;
    }

    if (step === 4 && dietaryPreferences.length === 0) {
      setError('Please select at least one dietary preference');
      return;
    }

    // Save current step data
    await saveStepData();
    
    if (step < 5) {
      setStep(step + 1);
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const saveStepData = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const updateData: any = {};

      if (step === 1) {
        updateData.full_name = fullName;
        updateData.department = department;
      }

      if (step === 1 || step === 2) {
        const profileData: any = {};
        if (dateOfBirth) profileData.date_of_birth = dateOfBirth;
        if (gender) profileData.gender = gender;
        if (heightCm) profileData.height_cm = parseInt(heightCm);
        if (weightKg) profileData.weight_kg = parseFloat(weightKg);
        if (medicalConditions.length > 0) profileData.medical_conditions = medicalConditions;

        if (Object.keys(profileData).length > 0) {
          await supabase.from('employee_profiles').upsert({
            user_id: user.id,
            ...profileData,
          });
        }
      }

      if (step === 3) {
        await supabase.from('employee_profiles').update({
          health_goals: healthGoals,
        }).eq('user_id', user.id);
      }

      if (step === 4) {
        await supabase.from('employee_profiles').update({
          dietary_preferences: dietaryPreferences,
        }).eq('user_id', user.id);
      }

      if (Object.keys(updateData).length > 0) {
        await supabase.from('users').update(updateData).eq('id', user.id);
      }
    } catch (err) {
      console.error('Error saving step data:', err);
    }
  };

  const handleComplete = async () => {
    setLoading(true);
    setError('');

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Mark onboarding as complete
      await supabase.from('users').update({
        onboarding_completed: true,
      }).eq('id', user.id);

      router.push('/dashboard');
    } catch (err) {
      setError('Failed to complete onboarding');
      setLoading(false);
    }
  };

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold text-gray-900">Basic Profile</h2>
            <Input
              label="Full Name"
              placeholder="John Doe"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
            <Input
              label="Department"
              placeholder="Engineering"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
            />
            <Input
              type="date"
              label="Date of Birth"
              value={dateOfBirth}
              onChange={(e) => setDateOfBirth(e.target.value)}
            />
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Gender</label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-nutrisync-green-400"
              >
                <option value="">Select gender</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
                <option value="prefer_not_to_say">Prefer not to say</option>
              </select>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold text-gray-900">Health Information</h2>
            <Input
              type="number"
              label="Height (cm)"
              placeholder="175"
              value={heightCm}
              onChange={(e) => setHeightCm(e.target.value)}
            />
            <Input
              type="number"
              label="Weight (kg)"
              placeholder="70"
              value={weightKg}
              onChange={(e) => setWeightKg(e.target.value)}
            />
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Medical Conditions (optional)
              </label>
              <Input
                placeholder="Diabetes, Hypertension, etc."
                value={medicalConditions.join(', ')}
                onChange={(e) => setMedicalConditions(
                  e.target.value.split(',').map(s => s.trim()).filter(Boolean)
                )}
                helperText="Separate multiple conditions with commas"
              />
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold text-gray-900">Health Goals</h2>
            <p className="text-gray-600">Select all that apply</p>
            <div className="grid grid-cols-2 gap-3">
              {HEALTH_GOALS.map((goal) => (
                <button
                  key={goal}
                  type="button"
                  onClick={() => toggleSelection(goal, healthGoals, setHealthGoals)}
                  className={`p-4 rounded-lg border-2 transition-colors ${
                    healthGoals.includes(goal)
                      ? 'border-nutrisync-green-400 bg-nutrisync-green-50 text-nutrisync-green-700'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  {goal}
                </button>
              ))}
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold text-gray-900">Dietary Preferences</h2>
            <p className="text-gray-600">Select all that apply</p>
            <div className="grid grid-cols-2 gap-3">
              {DIETARY_PREFERENCES.map((pref) => (
                <button
                  key={pref}
                  type="button"
                  onClick={() => toggleSelection(pref, dietaryPreferences, setDietaryPreferences)}
                  className={`p-4 rounded-lg border-2 transition-colors ${
                    dietaryPreferences.includes(pref)
                      ? 'border-nutrisync-green-400 bg-nutrisync-green-50 text-nutrisync-green-700'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  {pref}
                </button>
              ))}
            </div>
          </div>
        );

      case 5:
        return (
          <div className="text-center py-8">
            <div className="w-24 h-24 bg-nutrisync-green-400 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg className="w-12 h-12 text-nutrisync-green-900" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">You're All Set!</h2>
            <p className="text-gray-600 mb-6">
              Your profile has been completed. Welcome to NutriSync!
            </p>
            <Button
              onClick={handleComplete}
              variant="primary"
              size="lg"
              loading={loading}
            >
              Go to Dashboard
            </Button>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-nutrisync-green-50 py-8 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-8">
          {/* Progress bar */}
          <div className="mb-8">
            <div className="flex justify-between mb-2">
              <span className="text-sm font-medium text-gray-600">Step {step} of 5</span>
              <span className="text-sm font-medium text-nutrisync-green-600">{step * 20}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-nutrisync-green-400 h-2 rounded-full transition-all duration-300"
                style={{ width: `${step * 20}%` }}
              />
            </div>
          </div>

          {error && (
            <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
              {error}
            </div>
          )}

          {renderStep()}

          {step < 5 && (
            <div className="flex justify-between mt-8">
              <Button
                onClick={handleBack}
                variant="outline"
                disabled={step === 1}
              >
                Back
              </Button>
              <Button onClick={handleNext} variant="primary">
                {step === 4 ? 'Complete' : 'Next'}
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
