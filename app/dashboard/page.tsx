'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/hooks/useAuth';
import MetricCard from '@/components/ui/MetricCard';
import SkeletonLoader from '@/components/ui/SkeletonLoader';
import EmptyState from '@/components/ui/EmptyState';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import HabitLogModal from '@/components/modals/HabitLogModal';
import { Activity, Flame, Calendar, Package, Trophy, MessageSquare, TrendingUp, TrendingDown, Minus, ChevronRight } from 'lucide-react';

export default function DashboardPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<any>(null);
  const [showHabitModal, setShowHabitModal] = useState(false);
  const [aiQuery, setAiQuery] = useState('');

  useEffect(() => {
    if (!authLoading && user) {
      fetchDashboardData();
    }
  }, [authLoading, user]);

  const fetchDashboardData = async () => {
    try {
      const response = await fetch('/api/employee/dashboard');
      const result = await response.json();
      setData(result);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleHabitLogSave = async (logData: any) => {
    try {
      await fetch('/api/employee/habit-log', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(logData),
      });
      await fetchDashboardData();
    } catch (error) {
      console.error('Error saving habit log:', error);
    }
  };

  const handleAIQuery = (e: React.FormEvent) => {
    e.preventDefault();
    if (aiQuery.trim()) {
      router.push(`/dashboard/coach?q=${encodeURIComponent(aiQuery)}`);
    }
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const getSleepColor = (hours: number) => {
    if (hours >= 7) return 'green';
    if (hours >= 5) return 'orange';
    return 'red';
  };

  const getStressColor = (level: number) => {
    if (level <= 3) return 'green';
    if (level <= 7) return 'orange';
    return 'red';
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  if (authLoading || loading) {
    return (
      <div className="space-y-6">
        <SkeletonLoader shape="line" width="300px" height="40px" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <SkeletonLoader key={i} shape="metric-card" />
          ))}
        </div>
        <SkeletonLoader shape="card" height="200px" />
        <SkeletonLoader shape="card" height="200px" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <SkeletonLoader shape="card" height="200px" />
          <SkeletonLoader shape="card" height="200px" />
        </div>
      </div>
    );
  }

  const profile = data?.profile;
  const todayLog = data?.todayLog;
  const yesterdayLog = data?.yesterdayLog;
  const upcomingEvents = data?.upcomingEvents || [];
  const lastAIMessage = data?.lastAIMessage;
  const activeKitOrder = data?.activeKitOrder;
  const recentBadges = data?.recentBadges || [];
  const totalPointsThisMonth = data?.totalPointsThisMonth || 0;
  const streak = data?.streak || 0;
  const subscriptionTier = profile?.employee_subscriptions?.[0]?.tier || 'essential';

  return (
    <div className="space-y-6">
      {/* Section 1: Welcome Banner */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {getGreeting()}, {profile?.full_name || 'User'} 👋
            </h1>
            <p className="text-gray-600 mt-1">
              {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
            </p>
          </div>
          <div className="flex items-center gap-3">
            {streak > 0 && (
              <div className="flex items-center gap-2 bg-orange-50 px-4 py-2 rounded-lg">
                <Flame className="w-5 h-5 text-orange-500" />
                <span className="font-semibold text-orange-700">{streak} day streak</span>
              </div>
            )}
            <Badge variant={subscriptionTier === 'executive' ? 'orange' : subscriptionTier === 'personalized' ? 'blue' : 'green'}>
              {subscriptionTier.charAt(0).toUpperCase() + subscriptionTier.slice(1)}
            </Badge>
          </div>
        </div>
      </div>

      {/* Section 2: Health Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          label="Steps"
          value={todayLog?.steps || 0}
          unit="steps"
          trend={yesterdayLog?.steps ? (todayLog?.steps || 0) > yesterdayLog.steps ? 'up' : (todayLog?.steps || 0) < yesterdayLog.steps ? 'down' : 'neutral' : 'neutral'}
          trendValue={yesterdayLog?.steps ? `${Math.abs((todayLog?.steps || 0) - yesterdayLog.steps)} vs yesterday` : 'Goal: 10,000'}
          icon={Activity}
          color="green"
        />
        <MetricCard
          label="Calories"
          value={todayLog?.calories_in || 0}
          unit="kcal"
          trend="neutral"
          trendValue="Target: 2,000"
          icon={TrendingUp}
          color="blue"
        />
        <MetricCard
          label="Sleep"
          value={todayLog?.sleep_hours || 0}
          unit="hours"
          trend="neutral"
          trendValue={todayLog?.sleep_hours >= 7 ? 'Good!' : todayLog?.sleep_hours >= 5 ? 'Average' : 'Low'}
          icon={Activity}
          color={getSleepColor(todayLog?.sleep_hours || 0) as any}
        />
        <MetricCard
          label="Stress"
          value={todayLog?.stress_level || 5}
          unit="/10"
          trend="neutral"
          trendValue={todayLog?.stress_level <= 3 ? 'Low' : todayLog?.stress_level <= 7 ? 'Moderate' : 'High'}
          icon={Activity}
          color={getStressColor(todayLog?.stress_level || 5) as any}
        />
      </div>

      <Button
        onClick={() => setShowHabitModal(true)}
        variant="outline"
        className="w-full md:w-auto"
      >
        Log Today's Data
      </Button>

      {/* Section 3: Upcoming Activities */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Upcoming Activities</h2>
          {upcomingEvents.length > 0 && (
            <button className="text-nutrisync-green-600 hover:text-nutrisync-green-700 text-sm font-medium">
              View all
            </button>
          )}
        </div>
        {upcomingEvents.length > 0 ? (
          <div className="space-y-3">
            {upcomingEvents.map((event: any, index: number) => (
              <div key={index} className="flex items-center gap-4 p-3 rounded-lg hover:bg-gray-50 transition-colors">
                <div className="w-10 h-10 rounded-full bg-nutrisync-green-100 flex items-center justify-center">
                  {event.type === 'consultation' && <Calendar className="w-5 h-5 text-nutrisync-green-600" />}
                  {event.type === 'kit' && <Package className="w-5 h-5 text-nutrisync-green-600" />}
                  {event.type === 'challenge' && <Trophy className="w-5 h-5 text-nutrisync-green-600" />}
                </div>
                <div className="flex-1">
                  <p className="font-medium text-gray-900">{event.title}</p>
                  <p className="text-sm text-gray-500">{formatDate(event.date)}</p>
                </div>
                <ChevronRight className="w-5 h-5 text-gray-400" />
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={Calendar}
            title="No upcoming activities"
            description="You don't have any scheduled consultations, kit deliveries, or challenges coming up."
          />
        )}
      </div>

      {/* Section 4: AI Coach Widget */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">AI Wellness Coach</h2>
        {lastAIMessage ? (
          <div className="bg-nutrisync-green-50 rounded-lg p-4 mb-4">
            <p className="text-gray-700">{lastAIMessage.content}</p>
            <p className="text-xs text-gray-500 mt-2">
              {new Date(lastAIMessage.created_at).toLocaleDateString()}
            </p>
          </div>
        ) : (
          <p className="text-gray-600 mb-4">Start a conversation with your AI wellness coach for personalized advice.</p>
        )}
        
        <form onSubmit={handleAIQuery} className="flex gap-2">
          <input
            type="text"
            placeholder="Ask AI Coach..."
            value={aiQuery}
            onChange={(e) => setAiQuery(e.target.value)}
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-nutrisync-green-400"
          />
          <Button type="submit" variant="primary">
            <MessageSquare className="w-4 h-4" />
          </Button>
        </form>

        <div className="flex flex-wrap gap-2 mt-4">
          {['Plan my meals', "I'm stressed", 'Review my week'].map((suggestion) => (
            <button
              key={suggestion}
              onClick={() => setAiQuery(suggestion)}
              className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 rounded-full text-sm text-gray-700 transition-colors"
            >
              {suggestion}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Section 5: Wellness Kit Status */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Wellness Kit</h2>
          {activeKitOrder ? (
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <Package className="w-8 h-8 text-nutrisync-green-600" />
                <div>
                  <p className="font-medium text-gray-900">{activeKitOrder.wellness_kits?.[0]?.name}</p>
                  <Badge variant="green" size="sm">{activeKitOrder.status}</Badge>
                </div>
              </div>
              {activeKitOrder.tracking_number && (
                <a
                  href="#"
                  className="text-nutrisync-green-600 hover:text-nutrisync-green-700 text-sm"
                >
                  Track package →
                </a>
              )}
            </div>
          ) : (
            <EmptyState
              icon={Package}
              title="No active kit order"
              description="Select your monthly wellness kit to get started."
              actionLabel="Select Kit →"
              onAction={() => router.push('/dashboard/kits')}
            />
          )}
        </div>

        {/* Section 6: Recent Achievements */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Recent Achievements</h2>
            <button
              onClick={() => router.push('/dashboard/achievements')}
              className="text-nutrisync-green-600 hover:text-nutrisync-green-700 text-sm font-medium"
            >
              View all
            </button>
          </div>
          {recentBadges.length > 0 ? (
            <div className="space-y-3">
              {recentBadges.map((badge: any) => (
                <div key={badge.badges.id} className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-energy-orange-100 flex items-center justify-center">
                    <Trophy className="w-5 h-5 text-energy-orange-600" />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">{badge.badges.name}</p>
                    <p className="text-xs text-gray-500">{formatDate(badge.earned_at)}</p>
                  </div>
                  <Badge variant="orange" size="sm">+{badge.badges.points_value} pts</Badge>
                </div>
              ))}
              <div className="pt-3 border-t">
                <p className="text-sm text-gray-600">
                  Total this month: <span className="font-semibold text-gray-900">{totalPointsThisMonth} points</span>
                </p>
              </div>
            </div>
          ) : (
            <EmptyState
              icon={Trophy}
              title="No badges yet"
              description="Complete activities to earn badges and points."
            />
          )}
        </div>
      </div>

      {/* Habit Log Modal */}
      <HabitLogModal
        isOpen={showHabitModal}
        onClose={() => setShowHabitModal(false)}
        onSave={handleHabitLogSave}
        existingData={todayLog}
      />
    </div>
  );
}
