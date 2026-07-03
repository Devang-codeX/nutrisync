import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  try {
    const supabase = await createClient();
    const { searchParams } = new URL(request.url);
    const specialization = searchParams.get('specialization');

    // Get current user
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    
    if (userError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Fetch nutritionists
    let query = supabase
      .from('nutritionists')
      .select('*')
      .eq('is_active', true);

    if (specialization && specialization !== 'all') {
      query = query.contains('specializations', [specialization]);
    }

    const { data: nutritionists, error } = await query.order('name', { ascending: true });

    if (error) {
      console.error('Nutritionists fetch error:', error);
      return NextResponse.json({ error: 'Failed to fetch nutritionists' }, { status: 500 });
    }

    return NextResponse.json({ nutritionists });

  } catch (error) {
    console.error('Nutritionists API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
