import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  try {
    const supabase = await createClient();
    const { searchParams } = new URL(request.url);
    const companyId = searchParams.get('companyId');
    const search = searchParams.get('search');
    const department = searchParams.get('department');
    const tier = searchParams.get('tier');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = 20;
    const offset = (page - 1) * limit;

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

    // Build query
    let query = supabase
      .from('users')
      .select(`
        id,
        email,
        full_name,
        department,
        avatar_url,
        onboarding_completed,
        created_at,
        employee_subscriptions!inner(
          tier,
          subscriptions!inner(
            start_date,
            end_date
          )
        )
      `)
      .eq('company_id', targetCompanyId)
      .eq('role', 'employee')
      .order('created_at', { ascending: false });

    // Apply filters
    if (search) {
      query = query.ilike('full_name', `%${search}%`);
    }
    if (department) {
      query = query.eq('department', department);
    }
    if (tier) {
      query = query.eq('employee_subscriptions.tier', tier);
    }

    // Get total count for pagination (separate query)
    let countQuery = supabase
      .from('users')
      .select('*', { count: 'exact', head: true })
      .eq('company_id', targetCompanyId)
      .eq('role', 'employee');

    if (search) {
      countQuery = countQuery.ilike('full_name', `%${search}%`);
    }
    if (department) {
      countQuery = countQuery.eq('department', department);
    }
    if (tier) {
      countQuery = countQuery.eq('employee_subscriptions.tier', tier);
    }

    const { count } = await countQuery;

    // Apply pagination
    query = query.range(offset, offset + limit - 1);

    const { data: employees, error } = await query;

    if (error) {
      console.error('Employees query error:', error);
      return NextResponse.json({ error: 'Failed to fetch employees' }, { status: 500 });
    }

    // Get last active date for each employee
    const employeeIds = employees?.map((e: any) => e.id) || [];
    const { data: lastActivities } = await supabase
      .from('habit_logs')
      .select('user_id, created_at')
      .in('user_id', employeeIds.length > 0 ? employeeIds : ['00000000-0000-0000-0000-000000000000'])
      .order('created_at', { ascending: false });

    const lastActiveMap = new Map();
    lastActivities?.forEach((activity: any) => {
      if (!lastActiveMap.has(activity.user_id)) {
        lastActiveMap.set(activity.user_id, activity.created_at);
      }
    });

    const employeesWithLastActive = employees?.map((emp: any) => ({
      ...emp,
      lastActive: lastActiveMap.get(emp.id) || null,
      status: lastActiveMap.has(emp.id) ? 'Active' : 'Inactive',
    })) || [];

    return NextResponse.json({
      employees: employeesWithLastActive,
      pagination: {
        page,
        limit,
        total: count || 0,
        totalPages: Math.ceil((count || 0) / limit),
      },
    });

  } catch (error) {
    console.error('Employees API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
