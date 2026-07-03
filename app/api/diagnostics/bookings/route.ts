import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  try {
    const supabase = await createClient();

    // Get current user
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    
    if (userError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Fetch user's bookings with test and lab details
    const { data: bookings, error } = await supabase
      .from('diagnostic_bookings')
      .select(`
        *,
        diagnostic_tests!inner(
          id,
          name,
          category,
          price
        ),
        partner_labs!inner(
          id,
          name,
          address,
          city
        )
      `)
      .eq('user_id', user.id)
      .order('scheduled_at', { ascending: false });

    if (error) {
      console.error('Bookings fetch error:', error);
      return NextResponse.json({ error: 'Failed to fetch bookings' }, { status: 500 });
    }

    return NextResponse.json({ bookings });

  } catch (error) {
    console.error('Diagnostics bookings API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
