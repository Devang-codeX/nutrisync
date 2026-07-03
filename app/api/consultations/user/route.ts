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

    // Fetch user's consultations with nutritionist details
    const { data: consultations, error } = await supabase
      .from('consultations')
      .select(`
        *,
        nutritionists!inner(
          id,
          name,
          avatar_url,
          credentials,
          specializations
        )
      `)
      .eq('user_id', user.id)
      .order('scheduled_at', { ascending: false });

    if (error) {
      console.error('Consultations fetch error:', error);
      return NextResponse.json({ error: 'Failed to fetch consultations' }, { status: 500 });
    }

    return NextResponse.json({ consultations });

  } catch (error) {
    console.error('User consultations API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
