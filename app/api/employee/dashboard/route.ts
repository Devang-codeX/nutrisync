import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const supabase = await createClient();
    
    // Get current user
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    
    if (userError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = user.id;

    // Fetch profile data
    const { data: profile, error: profileError } = await supabase
      .from('users')
      .select(`
        id,
        full_name,
        company_id,
        avatar_url,
        department,
        onboarding_completed,
        employee_subscriptions!inner(
          tier,
          subscriptions!inner(
            start_date,
            end_date
          )
        )
      `)
      .eq('id', userId)
      .single();

    if (profileError) {
      console.error('Profile error:', profileError);
    }

    // Fetch employee profile (health data)
    const { data: employeeProfile, error: empProfileError } = await supabase
      .from('employee_profiles')
      .select('*')
      .eq('user_id', userId)
      .single();

    // Fetch today's habit log
    const today = new Date().toISOString().split('T')[0];
    const { data: todayLog, error: logError } = await supabase
      .from('habit_logs')
      .select('*')
      .eq('user_id', userId)
      .eq('log_date', today)
      .single();

    // Fetch yesterday's log for trend comparison
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split('T')[0];
    
    const { data: yesterdayLog } = await supabase
      .from('habit_logs')
      .select('steps, calories_in, sleep_hours, stress_level')
      .eq('user_id', userId)
      .eq('log_date', yesterdayStr)
      .single();

    // Fetch upcoming events (next 7 days)
    const nextWeek = new Date();
    nextWeek.setDate(nextWeek.getDate() + 7);
    const nextWeekStr = nextWeek.toISOString();

    // Upcoming consultations
    const { data: consultations } = await supabase
      .from('consultations')
      .select(`
        id,
        scheduled_at,
        status,
        nutritionists!inner(
          name,
          avatar_url
        )
      `)
      .eq('user_id', userId)
      .eq('status', 'scheduled')
      .gte('scheduled_at', new Date().toISOString())
      .lte('scheduled_at', nextWeekStr)
      .order('scheduled_at', { ascending: true })
      .limit(3);

    // Shipped kit orders
    const { data: kitOrders } = await supabase
      .from('kit_orders')
      .select(`
        id,
        status,
        tracking_number,
        estimated_delivery,
        ordered_at,
        wellness_kits!inner(
          name,
          image_url
        )
      `)
      .eq('user_id', userId)
      .in('status', ['shipped', 'packed'])
      .order('ordered_at', { ascending: false })
      .limit(2);

    // Active wellness challenges
    const { data: challenges } = await supabase
      .from('challenge_participants')
      .select(`
        current_value,
        wellness_challenges!inner(
          id,
          name,
          end_date,
          type
        )
      `)
      .eq('user_id', userId)
      .gte('wellness_challenges.end_date', new Date().toISOString())
      .lte('wellness_challenges.end_date', nextWeekStr)
      .limit(2);

    // Last AI chat message
    const { data: lastSession } = await supabase
      .from('ai_chat_sessions')
      .select('id')
      .eq('user_id', userId)
      .order('updated_at', { ascending: false })
      .limit(1)
      .single();

    let lastAIMessage = null;
    if (lastSession) {
      const { data: messages } = await supabase
        .from('ai_chat_messages')
        .select('content, role, created_at')
        .eq('session_id', lastSession.id)
        .eq('role', 'assistant')
        .order('created_at', { ascending: false })
        .limit(1)
        .single();
      
      lastAIMessage = messages;
    }

    // Active kit order (most recent)
    const { data: activeKitOrder } = await supabase
      .from('kit_orders')
      .select(`
        id,
        status,
        tracking_number,
        estimated_delivery,
        ordered_at,
        wellness_kits!inner(
          id,
          name,
          image_url,
          tier_eligibility
        )
      `)
      .eq('user_id', userId)
      .in('status', ['ordered', 'packed', 'shipped'])
      .order('ordered_at', { ascending: false })
      .limit(1)
      .single();

    // Recent badges (last 3)
    const { data: recentBadges } = await supabase
      .from('user_badges')
      .select(`
        earned_at,
        badges!inner(
          id,
          name,
          description,
          icon_url,
          points_value
        )
      `)
      .eq('user_id', userId)
      .order('earned_at', { ascending: false })
      .limit(3);

    // Total points this month
    const firstOfMonth = new Date();
    firstOfMonth.setDate(1);
    const firstOfMonthStr = firstOfMonth.toISOString();

    const { data: gamificationEvents } = await supabase
      .from('gamification_events')
      .select('points')
      .eq('user_id', userId)
      .gte('created_at', firstOfMonthStr);

    const totalPointsThisMonth = gamificationEvents?.reduce((sum, event) => sum + event.points, 0) || 0;

    // Calculate streak (consecutive days with logs)
    const { data: recentLogs } = await supabase
      .from('habit_logs')
      .select('log_date')
      .eq('user_id', userId)
      .order('log_date', { ascending: false })
      .limit(30);

    let streak = 0;
    if (recentLogs && recentLogs.length > 0) {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      for (let i = 0; i < recentLogs.length; i++) {
        const logDate = new Date(recentLogs[i].log_date);
        logDate.setHours(0, 0, 0, 0);
        
        const expectedDate = new Date(today);
        expectedDate.setDate(today.getDate() - i);
        expectedDate.setHours(0, 0, 0, 0);
        
        if (logDate.getTime() === expectedDate.getTime()) {
          streak++;
        } else {
          break;
        }
      }
    }

    // Combine upcoming events
    const upcomingEvents = [
      ...(consultations?.map((c: any) => ({
        type: 'consultation',
        title: 'Consultation with ' + (c.nutritionists?.[0]?.name || c.nutritionists?.name),
        date: c.scheduled_at,
        icon: 'calendar',
        action: '/dashboard/consultations',
      })) || []),
      ...(kitOrders?.map((k: any) => ({
        type: 'kit',
        title: 'Kit: ' + (k.wellness_kits?.[0]?.name || k.wellness_kits?.name),
        date: k.estimated_delivery || k.ordered_at,
        icon: 'package',
        action: '/dashboard/kits',
      })) || []),
      ...(challenges?.map((c: any) => ({
        type: 'challenge',
        title: 'Challenge: ' + (c.wellness_challenges?.[0]?.name || c.wellness_challenges?.name),
        date: c.wellness_challenges?.[0]?.end_date || c.wellness_challenges?.end_date,
        icon: 'trophy',
        action: '/dashboard/achievements',
      })) || []),
    ].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
     .slice(0, 4);

    return NextResponse.json({
      profile: profile || null,
      employeeProfile: employeeProfile || null,
      todayLog: todayLog || null,
      yesterdayLog: yesterdayLog || null,
      upcomingEvents,
      lastAIMessage,
      activeKitOrder: activeKitOrder || null,
      recentBadges: recentBadges || [],
      totalPointsThisMonth,
      streak,
    });

  } catch (error) {
    console.error('Dashboard API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
