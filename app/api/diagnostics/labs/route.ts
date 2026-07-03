import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  try {
    const supabase = await createClient();
    const { searchParams } = new URL(request.url);
    const city = searchParams.get('city');

    // Get current user
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    
    if (userError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Fetch labs
    let query = supabase
      .from('partner_labs')
      .select('*')
      .eq('is_active', true);

    if (city) {
      query = query.ilike('city', `%${city}%`);
    }

    const { data: labs, error } = await query.order('name', { ascending: true });

    if (error) {
      console.error('Labs fetch error:', error);
      return NextResponse.json({ error: 'Failed to fetch labs' }, { status: 500 });
    }

    return NextResponse.json({ labs });

  } catch (error) {
    console.error('Diagnostics labs API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
