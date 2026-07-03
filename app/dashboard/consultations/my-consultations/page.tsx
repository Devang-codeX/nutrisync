'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import StatusTimeline, { createConsultationSteps } from '@/components/shared/StatusTimeline';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Avatar from '@/components/ui/Avatar';
import { Video, Calendar, Clock, X } from 'lucide-react';

export default function MyConsultationsPage() {
  const router = useRouter();
  const [consultations, setConsultations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchConsultations();
  }, []);

  const fetchConsultations = async () => {
    try {
      const response = await fetch('/api/consultations/user');
      const data = await response.json();
      setConsultations(data.consultations || []);
    } catch (error) {
      console.error('Error fetching consultations:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (consultationId: string) => {
    if (!confirm('Are you sure you want to cancel this consultation?')) return;
    
    try {
      const response = await fetch(`/api/consultations/${consultationId}/cancel`, {
        method: 'PATCH',
      });
      const data = await response.json();
      
      if (data.success) {
        fetchConsultations();
      } else {
        alert(data.error);
      }
    } catch (error) {
      console.error('Error cancelling consultation:', error);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getTimeUntil = (scheduledAt: string) => {
    const now = new Date();
    const scheduled = new Date(scheduledAt);
    const diff = scheduled.getTime() - now.getTime();
    
    if (diff <= 0) return 'Started';
    
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    
    if (days > 0) return `${days}d ${hours}h`;
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes}m`;
  };

  const canJoin = (scheduledAt: string) => {
    const now = new Date();
    const scheduled = new Date(scheduledAt);
    const diff = scheduled.getTime() - now.getTime();
    const minutesUntil = diff / (1000 * 60);
    return minutesUntil >= 0 && minutesUntil <= 15;
  };

  const upcoming = consultations.filter(c => c.status === 'scheduled');
  const past = consultations.filter(c => c.status !== 'scheduled');

  if (loading) {
    return <div className="p-8 text-center">Loading...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">My Consultations</h1>
        <p className="text-gray-600 mt-1">Manage your nutritionist appointments</p>
      </div>

      {/* Upcoming Consultations */}
      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Upcoming</h2>
        {upcoming.length > 0 ? (
          <div className="space-y-4">
            {upcoming.map((consultation) => (
              <div key={consultation.id} className="bg-white rounded-lg shadow-sm p-6">
                <div className="flex flex-col md:flex-row gap-6">
                  <Avatar
                    src={consultation.nutritionists?.avatar_url}
                    initials={consultation.nutritionists?.name?.split(' ').map((n: string) => n[0]).join('').toUpperCase()}
                    size="lg"
                  />
                  <div className="flex-1 space-y-4">
                    <div>
                      <h3 className="font-semibold text-gray-900">
                        {consultation.nutritionists?.name}
                      </h3>
                      <p className="text-sm text-gray-600">
                        {formatDate(consultation.scheduled_at)}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-nutrisync-green-600" />
                      <span className="text-sm font-medium text-nutrisync-green-600">
                        {getTimeUntil(consultation.scheduled_at)}
                      </span>
                    </div>

                    <StatusTimeline
                      type="consultation"
                      steps={createConsultationSteps(consultation.status, {
                        scheduled: consultation.scheduled_at,
                        completed: consultation.completed_at,
                      })}
                    />

                    <div className="flex gap-2">
                      {canJoin(consultation.scheduled_at) && consultation.video_link && (
                        <Button
                          variant="primary"
                          onClick={() => window.open(consultation.video_link, '_blank')}
                        >
                          <Video className="w-4 h-4 mr-2" />
                          Join Session
                        </Button>
                      )}
                      <Button
                        variant="outline"
                        onClick={() => handleCancel(consultation.id)}
                      >
                        <X className="w-4 h-4 mr-2" />
                        Cancel
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-sm p-12 text-center">
            <Calendar className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No upcoming consultations</h3>
            <p className="text-gray-600 mb-6">
              Book a session with a nutritionist to get started.
            </p>
            <Button
              variant="primary"
              onClick={() => router.push('/dashboard/consultations')}
            >
              Book Now
            </Button>
          </div>
        )}
      </div>

      {/* Past Consultations */}
      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Past</h2>
        {past.length > 0 ? (
          <div className="space-y-4">
            {past.map((consultation) => (
              <div key={consultation.id} className="bg-white rounded-lg shadow-sm p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <Avatar
                      src={consultation.nutritionists?.avatar_url}
                      initials={consultation.nutritionists?.name?.split(' ').map((n: string) => n[0]).join('').toUpperCase()}
                      size="md"
                    />
                    <div>
                      <h3 className="font-semibold text-gray-900">
                        {consultation.nutritionists?.name}
                      </h3>
                      <p className="text-sm text-gray-600">
                        {formatDate(consultation.scheduled_at)}
                      </p>
                    </div>
                  </div>
                  <Badge variant={consultation.status === 'completed' ? 'green' : 'gray'}>
                    {consultation.status}
                  </Badge>
                </div>
                {consultation.status === 'completed' && consultation.notes && (
                  <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                    <p className="text-sm text-gray-700">{consultation.notes}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-sm p-8 text-center text-gray-500">
            No past consultations
          </div>
        )}
      </div>
    </div>
  );
}
