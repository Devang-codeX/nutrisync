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

    // Fetch tests
    let query = supabase
      .from('diagnostic_tests')
      .select('*')
      .eq('is_active', true);

    if (category && category !== 'all') {
      query = query.eq('category', category);
    }

    const { data: tests, error } = await query.order('name', { ascending: true });

    if (error) {
      console.error('Tests fetch error:', error);
      return NextResponse.json({ error: 'Failed to fetch tests' }, { status: 500 });
    }

    return NextResponse.json({ tests });

  } catch (error) {
    console.error('Diagnostics tests API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
