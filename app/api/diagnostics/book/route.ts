import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';
import { z } from 'zod';

const bookSchema = z.object({
  testId: z.string().uuid(),
  labId: z.string().uuid().optional(),
  scheduledAt: z.string(),
  isHomeCollection: z.boolean().optional(),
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

    // Get test details
    const { data: test } = await supabase
      .from('diagnostic_tests')
      .select('name, price')
      .eq('id', validatedData.testId)
      .single();

    if (!test) {
      return NextResponse.json({ error: 'Test not found' }, { status: 404 });
    }

    // Create booking
    const { data: booking, error } = await supabase
      .from('diagnostic_bookings')
      .insert({
        user_id: userId,
        test_id: validatedData.testId,
        lab_id: validatedData.labId || null,
        scheduled_at: validatedData.scheduledAt,
        is_home_collection: validatedData.isHomeCollection || false,
        status: 'scheduled',
      })
      .select()
      .single();

    if (error) {
      console.error('Diagnostic booking error:', error);
      return NextResponse.json({ error: 'Failed to create booking' }, { status: 500 });
    }

    // TODO: Send SMS/email confirmation

    return NextResponse.json({
      success: true,
      booking,
    });

  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.issues },
        { status: 400 }
      );
    }

    console.error('Book diagnostic API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
