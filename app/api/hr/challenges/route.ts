import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';
import { z } from 'zod';

const challengeSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  start_date: z.string(),
  end_date: z.string(),
  type: z.string().optional(),
  goal_metric: z.string().optional(),
});

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const body = await request.json();

    // Validate input
    const validatedData = challengeSchema.parse(body);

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

    // Get HR's company_id
    const { data: hrData } = await supabase
      .from('users')
      .select('company_id')
      .eq('id', user.id)
      .single();

    if (!hrData?.company_id) {
      return NextResponse.json({ error: 'Company not found' }, { status: 400 });
    }

    const companyId = hrData.company_id;

    // Create challenge
    const { data: challenge, error } = await supabase
      .from('wellness_challenges')
      .insert({
        company_id: companyId,
        name: validatedData.name,
        description: validatedData.description,
        start_date: validatedData.start_date,
        end_date: validatedData.end_date,
        type: validatedData.type,
        goal_metric: validatedData.goal_metric,
        created_by: user.id,
      })
      .select()
      .single();

    if (error) {
      console.error('Challenge creation error:', error);
      return NextResponse.json({ error: 'Failed to create challenge' }, { status: 500 });
    }

    // TODO: Send notifications to all company employees about new challenge
    // This would use the notify-all endpoint logic

    return NextResponse.json({
      success: true,
      challenge,
    });

  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.issues },
        { status: 400 }
      );
    }

    console.error('Challenge API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
