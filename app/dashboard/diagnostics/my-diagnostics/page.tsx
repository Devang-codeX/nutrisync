'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import { FlaskConical, FileText, Sparkles, MapPin, Home, Calendar, Clock } from 'lucide-react';

export default function MyDiagnosticsPage() {
  const router = useRouter();
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [interpreting, setInterpreting] = useState(false);
  const [interpretation, setInterpretation] = useState('');
  const [showInterpretationModal, setShowInterpretationModal] = useState(false);

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      const response = await fetch('/api/diagnostics/bookings');
      const data = await response.json();
      setBookings(data.bookings || []);
    } catch (error) {
      console.error('Error fetching bookings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleInterpret = async (booking: any) => {
    if (!booking.report_text) {
      alert('Report text not available for interpretation');
      return;
    }

    try {
      setInterpreting(true);
      setShowInterpretationModal(true);
      
      const response = await fetch('/api/diagnostics/interpret', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reportText: booking.report_text }),
      });

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let result = '';

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          result += decoder.decode(value);
          setInterpretation(result);
        }
      }
    } catch (error) {
      console.error('Error interpreting report:', error);
    } finally {
      setInterpreting(false);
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

  const scheduled = bookings.filter(b => b.status === 'scheduled');
  const completed = bookings.filter(b => b.status === 'completed');

  if (loading) {
    return <div className="p-8 text-center">Loading...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">My Diagnostics</h1>
        <p className="text-gray-600 mt-1">View your diagnostic test bookings and reports</p>
      </div>

      {/* Scheduled Bookings */}
      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Scheduled</h2>
        {scheduled.length > 0 ? (
          <div className="space-y-4">
            {scheduled.map((booking) => (
              <div key={booking.id} className="bg-white rounded-lg shadow-sm p-6">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-nutrisync-green-100 rounded-lg flex items-center justify-center">
                      <FlaskConical className="w-6 h-6 text-nutrisync-green-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">
                        {booking.diagnostic_tests?.name}
                      </h3>
                      <p className="text-sm text-gray-600">
                        {formatDate(booking.scheduled_at)}
                      </p>
                      {booking.is_home_collection ? (
                        <p className="text-sm text-gray-600 flex items-center gap-1 mt-1">
                          <Home className="w-4 h-4" />
                          Home Collection
                        </p>
                      ) : (
                        <p className="text-sm text-gray-600 flex items-center gap-1 mt-1">
                          <MapPin className="w-4 h-4" />
                          {booking.partner_labs?.name}, {booking.partner_labs?.city}
                        </p>
                      )}
                    </div>
                  </div>
                  <Badge variant="blue">Scheduled</Badge>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-sm p-12 text-center">
            <Calendar className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No scheduled tests</h3>
            <p className="text-gray-600 mb-6">
              Book a diagnostic test to get started.
            </p>
            <Button
              variant="primary"
              onClick={() => router.push('/dashboard/diagnostics')}
            >
              Book Now
            </Button>
          </div>
        )}
      </div>

      {/* Completed Bookings */}
      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Completed</h2>
        {completed.length > 0 ? (
          <div className="space-y-4">
            {completed.map((booking) => (
              <div key={booking.id} className="bg-white rounded-lg shadow-sm p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                      <FileText className="w-6 h-6 text-green-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">
                        {booking.diagnostic_tests?.name}
                      </h3>
                      <p className="text-sm text-gray-600">
                        {formatDate(booking.scheduled_at)}
                      </p>
                    </div>
                  </div>
                  <Badge variant="green">Completed</Badge>
                </div>

                <div className="flex gap-2">
                  {booking.report_url && (
                    <Button
                      variant="outline"
                      onClick={() => window.open(booking.report_url, '_blank')}
                    >
                      <FileText className="w-4 h-4 mr-2" />
                      View Report
                    </Button>
                  )}
                  {booking.report_text && (
                    <Button
                      variant="primary"
                      onClick={() => handleInterpret(booking)}
                    >
                      <Sparkles className="w-4 h-4 mr-2" />
                      Interpret Report
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-sm p-8 text-center text-gray-500">
            No completed tests
          </div>
        )}
      </div>

      {/* Interpretation Modal */}
      {showInterpretationModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[80vh] overflow-hidden">
            <div className="flex items-center justify-between p-4 border-b">
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-nutrisync-green-600" />
                AI Report Interpretation
              </h2>
              <button
                onClick={() => {
                  setShowInterpretationModal(false);
                  setInterpretation('');
                }}
                className="p-2 hover:bg-gray-100 rounded-lg"
              >
                ×
              </button>
            </div>
            <div className="p-6 overflow-y-auto max-h-[60vh]">
              {interpreting ? (
                <div className="text-center py-8">
                  <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-nutrisync-green-600"></div>
                  <p className="mt-4 text-gray-600">Analyzing report...</p>
                </div>
              ) : (
                <div className="prose prose-sm max-w-none">
                  <p className="whitespace-pre-wrap">{interpretation}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
