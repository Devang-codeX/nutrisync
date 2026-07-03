'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import BookingCard from '@/components/shared/BookingCard';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Avatar from '@/components/ui/Avatar';
import { Star, Calendar, Video, X } from 'lucide-react';

export default function NutritionistProfilePage() {
  const router = useRouter();
  const params = useParams();
  const nutritionistId = params.nutritionistId as string;
  
  const [nutritionist, setNutritionist] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedSlot, setSelectedSlot] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [booking, setBooking] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  useEffect(() => {
    fetchNutritionist();
  }, [nutritionistId]);

  const fetchNutritionist = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/consultations/nutritionists`);
      const data = await response.json();
      const found = data.nutritionists?.find((n: any) => n.id === nutritionistId);
      setNutritionist(found || null);
    } catch (error) {
      console.error('Error fetching nutritionist:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateTimeSlots = () => {
    const slots = [];
    for (let hour = 10; hour <= 18; hour++) {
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
      
      const response = await fetch('/api/consultations/book', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nutritionistId,
          scheduledAt,
        }),
      });
      const data = await response.json();
      
      if (data.success) {
        router.push('/dashboard/consultations/my-consultations');
      } else {
        alert(data.error);
      }
    } catch (error) {
      console.error('Error booking consultation:', error);
    } finally {
      setBooking(false);
      setShowConfirmModal(false);
    }
  };

  if (loading) {
    return <div className="p-8 text-center">Loading...</div>;
  }

  if (!nutritionist) {
    return <div className="p-8 text-center">Nutritionist not found</div>;
  }

  return (
    <div className="space-y-6">
      <Button variant="outline" onClick={() => router.back()}>
        ← Back
      </Button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Section */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-start gap-6 mb-6">
              <Avatar
                src={nutritionist.avatar_url}
                initials={nutritionist.name?.split(' ').map((n: string) => n[0]).join('').toUpperCase()}
                size="lg"
              />
              <div className="flex-1">
                <h1 className="text-2xl font-bold text-gray-900">{nutritionist.name}</h1>
                <p className="text-gray-600">{nutritionist.credentials}</p>
                <div className="flex items-center gap-2 mt-2">
                  <div className="flex items-center gap-1">
                    <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                    <span className="font-medium">{nutritionist.rating || '4.8'}</span>
                  </div>
                  <span className="text-gray-500">•</span>
                  <span className="text-gray-600">{nutritionist.experience_years || 5}+ years experience</span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 mb-6">
              {nutritionist.specializations?.map((spec: string) => (
                <Badge key={spec} variant="blue">{spec}</Badge>
              ))}
            </div>

            <div>
              <h3 className="font-semibold text-gray-900 mb-2">About</h3>
              <p className="text-gray-600">{nutritionist.bio || 'Certified nutritionist with expertise in personalized wellness plans.'}</p>
            </div>

            <div className="mt-6">
              <h3 className="font-semibold text-gray-900 mb-2">Areas of Expertise</h3>
              <ul className="space-y-2">
                {nutritionist.specializations?.map((spec: string) => (
                  <li key={spec} className="flex items-center gap-2 text-sm text-gray-700">
                    <div className="w-2 h-2 bg-nutrisync-green-400 rounded-full" />
                    {spec}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Booking Section */}
        <div className="lg:col-span-1">
          <BookingCard
            title="Book a Session"
            description="Select a date and time for your consultation"
            dates={generateNext7Days()}
            onSlotSelect={handleSlotSelect}
            selectedDate={selectedDate}
            selectedSlot={selectedSlot}
          />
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
                  <p className="text-sm text-gray-600">Nutritionist</p>
                  <p className="font-medium">{nutritionist.name}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Date</p>
                  <p className="font-medium">{new Date(selectedDate).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Time</p>
                  <p className="font-medium">{selectedTime}</p>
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
