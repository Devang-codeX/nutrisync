import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';
import { z } from 'zod';

const bookSchema = z.object({
  nutritionistId: z.string().uuid(),
  scheduledAt: z.string(),
});

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const body = await request.json();

    // Validate input
    const validatedData = bookSchema.parse(body);

    // Get current user
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    
    if (userError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = user.id;

    // Get nutritionist details
    const { data: nutritionist } = await supabase
      .from('nutritionists')
      .select('name, video_link')
      .eq('id', validatedData.nutritionistId)
      .single();

    if (!nutritionist) {
      return NextResponse.json({ error: 'Nutritionist not found' }, { status: 404 });
    }

    // Create consultation
    const { data: consultation, error } = await supabase
      .from('consultations')
      .insert({
        user_id: userId,
        nutritionist_id: validatedData.nutritionistId,
        scheduled_at: validatedData.scheduledAt,
        status: 'scheduled',
        video_link: nutritionist.video_link,
      })
      .select()
      .single();

    if (error) {
      console.error('Consultation booking error:', error);
      return NextResponse.json({ error: 'Failed to book consultation' }, { status: 500 });
    }

    // TODO: Send email confirmation via Resend

    return NextResponse.json({
      success: true,
      consultation,
    });

  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.issues },
        { status: 400 }
      );
    }

    console.error('Book consultation API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
