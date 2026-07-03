'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import BookingCard from '@/components/shared/BookingCard';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import { FlaskConical, Home, MapPin, X } from 'lucide-react';

export default function TestDetailPage() {
  const router = useRouter();
  const params = useParams();
  const testId = params.testId as string;
  
  const [test, setTest] = useState<any>(null);
  const [labs, setLabs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [step, setStep] = useState(1);
  const [selectedLab, setSelectedLab] = useState<any>(null);
  const [isHomeCollection, setIsHomeCollection] = useState(false);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedSlot, setSelectedSlot] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [booking, setBooking] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  useEffect(() => {
    fetchTestDetails();
    fetchLabs();
  }, [testId]);

  const fetchTestDetails = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/diagnostics/tests');
      const data = await response.json();
      const found = data.tests?.find((t: any) => t.id === testId);
      setTest(found || null);
    } catch (error) {
      console.error('Error fetching test details:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchLabs = async () => {
    try {
      const response = await fetch('/api/diagnostics/labs');
      const data = await response.json();
      setLabs(data.labs || []);
    } catch (error) {
      console.error('Error fetching labs:', error);
    }
  };

  const generateTimeSlots = () => {
    const slots = [];
    for (let hour = 8; hour <= 18; hour++) {
      slots.push({
        id: `${hour}:00`,
        time: `${hour}:00`,
        available: true,
      });
    }
    return slots;
  };

  const generateNext7Days = () => {
    const days = [];
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    for (let i = 0; i < 7; i++) {
      const date = new Date();
      date.setDate(date.getDate() + i);
      days.push({
        date: date.toISOString().split('T')[0],
        displayDate: date.getDate().toString(),
        dayName: dayNames[date.getDay()],
        slots: generateTimeSlots(),
      });
    }
    return days;
  };

  const handleLabSelect = (lab: any) => {
    setSelectedLab(lab);
    setStep(2);
  };

  const handleHomeCollection = () => {
    setIsHomeCollection(true);
    setSelectedLab(null);
    setStep(2);
  };

  const handleSlotSelect = (date: string, slotId: string, time: string) => {
    setSelectedDate(date);
    setSelectedSlot(slotId);
    setSelectedTime(time);
    setShowConfirmModal(true);
  };

  const handleConfirmBooking = async () => {
    try {
      setBooking(true);
      const scheduledAt = new Date(`${selectedDate}T${selectedTime}:00`).toISOString();
      
      const response = await fetch('/api/diagnostics/book', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          testId,
          labId: selectedLab?.id || null,
          scheduledAt,
          isHomeCollection,
        }),
      });
      const data = await response.json();
      
      if (data.success) {
        router.push('/dashboard/diagnostics/my-diagnostics');
      } else {
        alert(data.error);
      }
    } catch (error) {
      console.error('Error booking test:', error);
    } finally {
      setBooking(false);
      setShowConfirmModal(false);
    }
  };

  if (loading) {
    return <div className="p-8 text-center">Loading...</div>;
  }

  if (!test) {
    return <div className="p-8 text-center">Test not found</div>;
  }

  return (
    <div className="space-y-6">
      <Button variant="outline" onClick={() => router.back()}>
        ← Back
      </Button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Test Details */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-start justify-between mb-4">
              <Badge variant="blue">{test.category}</Badge>
              <span className="text-2xl font-bold text-nutrisync-green-600">₹{test.price}</span>
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-4">{test.name}</h1>
            <p className="text-gray-600 mb-6">{test.description || 'Comprehensive diagnostic test for health assessment.'}</p>
            
            <div className="bg-gray-50 rounded-lg p-4">
              <h3 className="font-semibold text-gray-900 mb-2">Preparation</h3>
              <p className="text-sm text-gray-600">{test.preparation || 'No special preparation required'}</p>
            </div>
          </div>

          {/* Step 1: Choose Lab or Home Collection */}
          {step === 1 && (
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Choose Collection Method</h2>
              
              <div className="mb-6">
                <button
                  onClick={handleHomeCollection}
                  className="w-full flex items-center gap-4 p-4 border-2 border-nutrisync-green-400 bg-nutrisync-green-50 rounded-lg hover:bg-nutrisync-green-100 transition-colors"
                >
                  <Home className="w-6 h-6 text-nutrisync-green-600" />
                  <div className="text-left">
                    <p className="font-medium text-gray-900">Home Collection</p>
                    <p className="text-sm text-gray-600">Sample collection at your doorstep</p>
                  </div>
                </button>
              </div>

              <div>
                <h3 className="font-medium text-gray-900 mb-3">Or visit a partner lab</h3>
                <div className="space-y-2">
                  {labs.map((lab) => (
                    <button
                      key={lab.id}
                      onClick={() => handleLabSelect(lab)}
                      className="w-full flex items-center gap-4 p-4 border border-gray-200 rounded-lg hover:border-nutrisync-green-400 hover:bg-nutrisync-green-50 transition-colors"
                    >
                      <MapPin className="w-5 h-5 text-gray-400" />
                      <div className="text-left flex-1">
                        <p className="font-medium text-gray-900">{lab.name}</p>
                        <p className="text-sm text-gray-600">{lab.address}, {lab.city}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Choose Date/Time */}
          {step === 2 && (
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-900">Choose Date & Time</h2>
                <Button variant="outline" onClick={() => setStep(1)}>
                  ← Back
                </Button>
              </div>
              
              {isHomeCollection && (
                <div className="mb-4 p-3 bg-nutrisync-green-50 rounded-lg">
                  <p className="text-sm text-nutrisync-green-700">
                    <Home className="w-4 h-4 inline mr-1" />
                    Home collection scheduled
                  </p>
                </div>
              )}

              {selectedLab && (
                <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-700">
                    <MapPin className="w-4 h-4 inline mr-1" />
                    {selectedLab.name}, {selectedLab.city}
                  </p>
                </div>
              )}

              <BookingCard
                title="Select Appointment Time"
                description="Choose a convenient slot for sample collection"
                dates={generateNext7Days()}
                onSlotSelect={handleSlotSelect}
                selectedDate={selectedDate}
                selectedSlot={selectedSlot}
              />
            </div>
          )}
        </div>
      </div>

      {/* Confirmation Modal */}
      {showConfirmModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
            <div className="flex items-center justify-between p-4 border-b">
              <h2 className="text-lg font-semibold">Confirm Booking</h2>
              <button
                onClick={() => setShowConfirmModal(false)}
                className="p-2 hover:bg-gray-100 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-gray-600">Test</p>
                  <p className="font-medium">{test.name}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Collection Method</p>
                  <p className="font-medium">
                    {isHomeCollection ? 'Home Collection' : `${selectedLab?.name}, ${selectedLab?.city}`}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Date</p>
                  <p className="font-medium">{new Date(selectedDate).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Time</p>
                  <p className="font-medium">{selectedTime}</p>
                </div>
                <div className="pt-2 border-t">
                  <p className="text-sm text-gray-600">Total</p>
                  <p className="text-xl font-bold text-nutrisync-green-600">₹{test.price}</p>
                </div>
              </div>
              <div className="flex gap-3 mt-6">
                <Button
                  variant="outline"
                  onClick={() => setShowConfirmModal(false)}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  variant="primary"
                  onClick={handleConfirmBooking}
                  loading={booking}
                  className="flex-1"
                >
                  Confirm
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
