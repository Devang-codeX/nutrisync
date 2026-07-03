import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  try {
    const supabase = await createClient();
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');

    // Get current user
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    
    if (userError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get user's subscription tier
    const { data: subscription } = await supabase
      .from('employee_subscriptions')
      .select('tier')
      .eq('user_id', user.id)
      .single();

    const userTier = subscription?.tier || 'essential';

    // Fetch kits
    let query = supabase
      .from('wellness_kits')
      .select('*')
      .eq('is_active', true);

    if (category && category !== 'all') {
      query = query.eq('category', category);
    }

    const { data: kits, error } = await query.order('name', { ascending: true });

    if (error) {
      console.error('Kits fetch error:', error);
      return NextResponse.json({ error: 'Failed to fetch kits' }, { status: 500 });
    }

    // Filter by tier eligibility
    const eligibleKits = kits?.filter((kit: any) => {
      if (!kit.tier_eligibility || kit.tier_eligibility.length === 0) return true;
      return kit.tier_eligibility.includes(userTier);
    }) || [];

    return NextResponse.json({ kits: eligibleKits, userTier });

  } catch (error) {
    console.error('Kits catalog API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
