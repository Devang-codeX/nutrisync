import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  try {
    const supabase = await createClient();
    const { searchParams } = new URL(request.url);
    const companyId = searchParams.get('companyId');

    // Get current user
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    
    if (userError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Verify user is HR
    const userRole = user.user_metadata.role;
    if (userRole !== 'hr') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Get HR's company_id if not provided
    let targetCompanyId = companyId;
    if (!targetCompanyId) {
      const { data: hrData } = await supabase
        .from('users')
        .select('company_id')
        .eq('id', user.id)
        .single();
      targetCompanyId = hrData?.company_id;
    }

    if (!targetCompanyId) {
      return NextResponse.json({ error: 'Company not found' }, { status: 400 });
    }

    // KPI 1: Total active employees
    const { count: totalEmployees } = await supabase
      .from('users')
      .select('*', { count: 'exact', head: true })
      .eq('company_id', targetCompanyId)
      .eq('role', 'employee')
      .eq('onboarding_completed', true);

    // KPI 2: MAU (users with activity in last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const { data: activeUsers } = await supabase
      .from('habit_logs')
      .select('user_id')
      .gte('created_at', thirtyDaysAgo.toISOString());
    
    const activeUserIds = activeUsers?.map((log: any) => log.user_id) || [];
    
    const { count: mauCount } = await supabase
      .from('users')
      .select('*', { count: 'exact', head: true })
      .eq('company_id', targetCompanyId)
      .eq('role', 'employee')
      .eq('onboarding_completed', true)
      .in('id', activeUserIds.length > 0 ? activeUserIds : ['00000000-0000-0000-0000-000000000000']);

    // KPI 3: Program participation rate
    const firstOfMonth = new Date();
    firstOfMonth.setDate(1);
    
    // Get users with consultations this month
    const { data: consultationUsers } = await supabase
      .from('consultations')
      .select('user_id')
      .gte('created_at', firstOfMonth.toISOString());
    
    // Get users with kit orders this month
    const { data: kitOrderUsers } = await supabase
      .from('kit_orders')
      .select('user_id')
      .gte('ordered_at', firstOfMonth.toISOString());
    
    const participantIds = new Set([
      ...(consultationUsers?.map((c: any) => c.user_id) || []),
      ...(kitOrderUsers?.map((k: any) => k.user_id) || []),
    ]);
    
    const participantsCount = participantIds.size;
    const participationRate = totalEmployees ? Math.round((participantsCount / totalEmployees) * 100) : 0;

    // KPI 4: Avg wellness score (this week)
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    
    const { data: weeklyLogs } = await supabase
      .from('habit_logs')
      .select('steps, sleep_hours, stress_level')
      .gte('created_at', weekAgo.toISOString());

    let avgWellnessScore = 0;
    if (weeklyLogs && weeklyLogs.length > 0) {
      const totalSteps = weeklyLogs.reduce((sum, log) => sum + (log.steps || 0), 0);
      const totalSleep = weeklyLogs.reduce((sum, log) => sum + (log.sleep_hours || 0), 0);
      const totalStress = weeklyLogs.reduce((sum, log) => sum + (log.stress_level || 5), 0);
      
      const avgSteps = totalSteps / weeklyLogs.length;
      const avgSleep = totalSleep / weeklyLogs.length;
      const avgStress = totalStress / weeklyLogs.length;
      
      // Normalize: steps (0-10000), sleep (0-10), stress (inverse 10-1)
      const normalizedSteps = Math.min(avgSteps / 10000, 1) * 100;
      const normalizedSleep = (avgSleep / 10) * 100;
      const normalizedStress = ((10 - avgStress) / 9) * 100;
      
      avgWellnessScore = Math.round((normalizedSteps + normalizedSleep + normalizedStress) / 3);
    }

    // Engagement trends (last 30 days)
    const engagementTrends = [];
    for (let i = 29; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      
      const { count: dauCount } = await supabase
        .from('habit_logs')
        .select('*', { count: 'exact', head: true })
        .eq('log_date', dateStr);
      
      engagementTrends.push({
        date: dateStr,
        dau: dauCount || 0,
      });
    }

    // Module participation (this month vs last month)
    const lastMonthFirst = new Date();
    lastMonthFirst.setMonth(lastMonthFirst.getMonth() - 1);
    lastMonthFirst.setDate(1);
    
    const lastMonthEnd = new Date();
    lastMonthEnd.setDate(0);
    
    // This month consultations
    const { count: thisMonthConsultations } = await supabase
      .from('consultations')
      .select('*', { count: 'exact', head: true })
      .gte('created_at', firstOfMonth.toISOString());
    
    // Last month consultations
    const { count: lastMonthConsultations } = await supabase
      .from('consultations')
      .select('*', { count: 'exact', head: true })
      .gte('created_at', lastMonthFirst.toISOString())
      .lte('created_at', lastMonthEnd.toISOString());

    // This month kit orders
    const { count: thisMonthKits } = await supabase
      .from('kit_orders')
      .select('*', { count: 'exact', head: true })
      .gte('ordered_at', firstOfMonth.toISOString());
    
    // Last month kit orders
    const { count: lastMonthKits } = await supabase
      .from('kit_orders')
      .select('*', { count: 'exact', head: true })
      .gte('ordered_at', lastMonthFirst.toISOString())
      .lte('ordered_at', lastMonthEnd.toISOString());

    // AI sessions (this month vs last month)
    const { count: thisMonthAISessions } = await supabase
      .from('ai_chat_sessions')
      .select('*', { count: 'exact', head: true })
      .gte('created_at', firstOfMonth.toISOString());
    
    const { count: lastMonthAISessions } = await supabase
      .from('ai_chat_sessions')
      .select('*', { count: 'exact', head: true })
      .gte('created_at', lastMonthFirst.toISOString())
      .lte('created_at', lastMonthEnd.toISOString());

    // Diagnostics (this month vs last month)
    const { count: thisMonthDiagnostics } = await supabase
      .from('diagnostic_bookings')
      .select('*', { count: 'exact', head: true })
      .gte('created_at', firstOfMonth.toISOString());
    
    const { count: lastMonthDiagnostics } = await supabase
      .from('diagnostic_bookings')
      .select('*', { count: 'exact', head: true })
      .gte('created_at', lastMonthFirst.toISOString())
      .lte('created_at', lastMonthEnd.toISOString());

    // Wellness heatmap (by day of week)
    const dayOfWeekData = [
      { day: 'Mon', stress: 0, steps: 0 },
      { day: 'Tue', stress: 0, steps: 0 },
      { day: 'Wed', stress: 0, steps: 0 },
      { day: 'Thu', stress: 0, steps: 0 },
      { day: 'Fri', stress: 0, steps: 0 },
      { day: 'Sat', stress: 0, steps: 0 },
      { day: 'Sun', stress: 0, steps: 0 },
    ];
    
    const { data: recentLogs } = await supabase
      .from('habit_logs')
      .select('log_date, steps, stress_level, created_at')
      .gte('created_at', weekAgo.toISOString());

    if (recentLogs) {
      recentLogs.forEach((log: any) => {
        const dayIndex = new Date(log.log_date).getDay();
        const adjustedIndex = dayIndex === 0 ? 6 : dayIndex - 1; // Mon=0, Sun=6
        
        dayOfWeekData[adjustedIndex].stress += log.stress_level || 5;
        dayOfWeekData[adjustedIndex].steps += log.steps || 0;
      });
      
      // Calculate averages
      const counts = [0, 0, 0, 0, 0, 0, 0];
      recentLogs.forEach((log: any) => {
        const dayIndex = new Date(log.log_date).getDay();
        const adjustedIndex = dayIndex === 0 ? 6 : dayIndex - 1;
        counts[adjustedIndex]++;
      });
      
      dayOfWeekData.forEach((data, i) => {
        if (counts[i] > 0) {
          data.stress = Math.round(data.stress / counts[i]);
          data.steps = Math.round(data.steps / counts[i]);
        }
      });
    }

    // ROI estimate
    const { data: monthlyLogs } = await supabase
      .from('habit_logs')
      .select('user_id, created_at')
      .gte('created_at', firstOfMonth.toISOString());
    
    // Count users with 3+ logs this month
    const userLogCounts = new Map<string, number>();
    monthlyLogs?.forEach((log: any) => {
      const count = userLogCounts.get(log.user_id) || 0;
      userLogCounts.set(log.user_id, count + 1);
    });
    
    const engagedEmployees = Array.from(userLogCounts.values()).filter(count => count >= 3).length;
    
    const healthcareSaving = engagedEmployees * 2400;
    const engagementRate = totalEmployees ? engagedEmployees / totalEmployees : 0;
    const absenteeismHours = Math.round(engagementRate * 0.15 * 8 * (totalEmployees || 0));

    return NextResponse.json({
      kpis: {
        totalEmployees: totalEmployees || 0,
        mau: mauCount || 0,
        participationRate,
        avgWellnessScore,
      },
      engagementTrends,
      moduleParticipation: {
        aiCoach: { thisMonth: thisMonthAISessions || 0, lastMonth: lastMonthAISessions || 0 },
        consultations: { thisMonth: thisMonthConsultations || 0, lastMonth: lastMonthConsultations || 0 },
        kits: { thisMonth: thisMonthKits || 0, lastMonth: lastMonthKits || 0 },
        diagnostics: { thisMonth: thisMonthDiagnostics || 0, lastMonth: lastMonthDiagnostics || 0 },
      },
      wellnessHeatmap: dayOfWeekData,
      roi: {
        engagedEmployees: engagedEmployees || 0,
        healthcareSaving,
        absenteeismHours,
      },
    });

  } catch (error) {
    console.error('HR Dashboard API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
