'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/hooks/useAuth';
import MetricCard from '@/components/ui/MetricCard';
import SkeletonLoader from '@/components/ui/SkeletonLoader';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import {
  Users,
  TrendingUp,
  Activity,
  DollarSign,
  Info,
  Upload,
  Trophy,
  FileText,
  Bell,
  Search,
  ChevronRight,
} from 'lucide-react';

export default function HRDashboardPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<any>(null);
  const [timeRange, setTimeRange] = useState('30');
  const [searchQuery, setSearchQuery] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [tierFilter, setTierFilter] = useState('');

  useEffect(() => {
    if (!authLoading && user) {
      fetchDashboardData();
    }
  }, [authLoading, user, timeRange]);

  const fetchDashboardData = async () => {
    try {
      const response = await fetch(`/api/hr/dashboard-summary?companyId=${user?.user_metadata?.company_id}`);
      const result = await response.json();
      setData(result);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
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
        <SkeletonLoader shape="card" height="300px" />
        <SkeletonLoader shape="card" height="300px" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <SkeletonLoader shape="card" height="250px" />
          <SkeletonLoader shape="card" height="250px" />
        </div>
      </div>
    );
  }

  const kpis = data?.kpis || {};
  const engagementTrends = data?.engagementTrends || [];
  const moduleParticipation = data?.moduleParticipation || {};
  const wellnessHeatmap = data?.wellnessHeatmap || [];
  const roi = data?.roi || {};

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">HR Analytics Dashboard</h1>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => router.push('/hr/reports/generate')}>
            <FileText className="w-4 h-4 mr-2" />
            Generate Report
          </Button>
        </div>
      </div>

      {/* Section 1: KPI Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          label="Active Employees"
          value={kpis.totalEmployees}
          trend="up"
          trendValue="+5% vs last month"
          icon={Users}
          color="green"
        />
        <MetricCard
          label="Monthly Active Users"
          value={kpis.mau}
          trend="up"
          trendValue="+12% vs last month"
          icon={Activity}
          color="blue"
        />
        <MetricCard
          label="Program Participation"
          value={`${kpis.participationRate}%`}
          trend="up"
          trendValue="+8% vs last month"
          icon={TrendingUp}
          color="orange"
        />
        <MetricCard
          label="Avg Wellness Score"
          value={kpis.avgWellnessScore}
          unit="/100"
          trend="up"
          trendValue="+3% vs last month"
          icon={Activity}
          color="green"
        />
      </div>

      {/* Section 2: Engagement Trends */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Engagement Trends</h2>
          <div className="flex gap-2">
            {['30', '90', '365'].map((range) => (
              <button
                key={range}
                onClick={() => setTimeRange(range)}
                className={`px-3 py-1 rounded-lg text-sm ${
                  timeRange === range
                    ? 'bg-nutrisync-green-400 text-nutrisync-green-900'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {range === '365' ? '1 year' : `${range} days`}
              </button>
            ))}
          </div>
        </div>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={engagementTrends}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis
              dataKey="date"
              tickFormatter={(value) => formatDate(value)}
            />
            <YAxis />
            <Tooltip
              labelFormatter={(value) => formatDate(value)}
            />
            <Legend />
            <Line
              type="monotone"
              dataKey="dau"
              stroke="#34D399"
              name="Daily Active Users"
              strokeWidth={2}
            />
          </LineChart>
        </ResponsiveContainer>
        <p className="text-xs text-gray-500 mt-2">Based on anonymized aggregate data from your employees</p>
      </div>

      {/* Section 3: Module Participation */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Module Participation</h2>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={[
            { name: 'AI Coach', thisMonth: moduleParticipation.aiCoach?.thisMonth, lastMonth: moduleParticipation.aiCoach?.lastMonth },
            { name: 'Consultations', thisMonth: moduleParticipation.consultations?.thisMonth, lastMonth: moduleParticipation.consultations?.lastMonth },
            { name: 'Kits', thisMonth: moduleParticipation.kits?.thisMonth, lastMonth: moduleParticipation.kits?.lastMonth },
            { name: 'Diagnostics', thisMonth: moduleParticipation.diagnostics?.thisMonth, lastMonth: moduleParticipation.diagnostics?.lastMonth },
          ]}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="thisMonth" fill="#34D399" name="This Month" />
            <Bar dataKey="lastMonth" fill="#9CA3AF" name="Last Month" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Section 4: Wellness Heatmap */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Average Stress by Day</h2>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={wellnessHeatmap}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="day" />
              <YAxis domain={[0, 10]} />
              <Tooltip />
              <Bar dataKey="stress" fill="#FBBF24" name="Stress Level (1-10)" />
            </BarChart>
          </ResponsiveContainer>
          <p className="text-xs text-gray-500 mt-2">Based on anonymized aggregate data from your employees</p>
        </div>

        {/* Section 5: ROI Estimate */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">ROI Estimate</h2>
            <div className="relative group">
              <Info className="w-5 h-5 text-gray-400 cursor-help" />
              <div className="absolute right-0 top-6 w-64 bg-gray-900 text-white text-xs p-3 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity z-10">
                <p className="font-semibold mb-1">Methodology:</p>
                <p>• Engaged employees = users with ≥3 habit logs this month</p>
                <p>• Healthcare saving = engaged × ₹2,400/month</p>
                <p>• Absenteeism reduction = engagement rate × 15% × 8 hours</p>
              </div>
            </div>
          </div>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg">
              <div>
                <p className="text-sm text-gray-600">Estimated Healthcare Savings</p>
                <p className="text-2xl font-bold text-green-700">₹{roi.healthcareSaving?.toLocaleString()}</p>
              </div>
              <DollarSign className="w-8 h-8 text-green-600" />
            </div>
            <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
              <div>
                <p className="text-sm text-gray-600">Absenteeism Hours Saved</p>
                <p className="text-2xl font-bold text-blue-700">{roi.absenteeismHours} hrs</p>
              </div>
              <Activity className="w-8 h-8 text-blue-600" />
            </div>
            <div className="text-sm text-gray-500">
              <p>Engaged employees: {roi.engagedEmployees}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Section 6: Employee Table */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Employees</h2>
          <div className="flex flex-col md:flex-row gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search by name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-nutrisync-green-400"
              />
            </div>
            <select
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-nutrisync-green-400"
            >
              <option value="">All Departments</option>
              <option value="Engineering">Engineering</option>
              <option value="Sales">Sales</option>
              <option value="Marketing">Marketing</option>
              <option value="HR">HR</option>
            </select>
            <select
              value={tierFilter}
              onChange={(e) => setTierFilter(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-nutrisync-green-400"
            >
              <option value="">All Tiers</option>
              <option value="essential">Essential</option>
              <option value="personalized">Personalized</option>
              <option value="executive">Executive</option>
            </select>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Name</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Department</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Tier</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Last Active</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Status</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-600"></th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td colSpan={6} className="py-8 text-center text-gray-500">
                  Employee table will be populated from /api/hr/employees
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Section 7: Quick Actions */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Button
            variant="outline"
            onClick={() => router.push('/hr/employees/import')}
          >
            <Upload className="w-4 h-4 mr-2" />
            Import Employees (CSV)
          </Button>
          <Button
            variant="outline"
            onClick={() => router.push('/hr/challenges/create')}
          >
            <Trophy className="w-4 h-4 mr-2" />
            Create Challenge
          </Button>
          <Button
            variant="outline"
            onClick={() => router.push('/hr/reports/generate')}
          >
            <FileText className="w-4 h-4 mr-2" />
            Generate Report
          </Button>
          <Button
            variant="outline"
            onClick={() => router.push('/hr/notifications/create')}
          >
            <Bell className="w-4 h-4 mr-2" />
            Send Announcement
          </Button>
        </div>
      </div>
    </div>
  );
}
