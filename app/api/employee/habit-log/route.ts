import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';
import { z } from 'zod';

const habitLogSchema = z.object({
  log_date: z.string().optional(),
  steps: z.number().int().min(0).optional(),
  calories_in: z.number().int().min(0).optional(),
  calories_out: z.number().int().min(0).optional(),
  sleep_hours: z.number().min(0).max(24).optional(),
  stress_level: z.number().int().min(1).max(10).optional(),
  water_ml: z.number().int().min(0).optional(),
  notes: z.string().optional(),
});

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const body = await request.json();

    // Validate input
    const validatedData = habitLogSchema.parse(body);

    // Get current user
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    
    if (userError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = user.id;
    const logDate = validatedData.log_date || new Date().toISOString().split('T')[0];

    // Upsert habit log
    const { data, error } = await supabase
      .from('habit_logs')
      .upsert({
        user_id: userId,
        log_date: logDate,
        steps: validatedData.steps,
        calories_in: validatedData.calories_in,
        calories_out: validatedData.calories_out,
        sleep_hours: validatedData.sleep_hours,
        stress_level: validatedData.stress_level,
        water_ml: validatedData.water_ml,
        notes: validatedData.notes,
      }, {
        onConflict: 'user_id,log_date',
      })
      .select()
      .single();

    if (error) {
      console.error('Habit log error:', error);
      return NextResponse.json(
        { error: 'Failed to save habit log' },
        { status: 500 }
      );
    }

    // Award points for logging (5 points per day)
    await supabase.from('gamification_events').insert({
      user_id: userId,
      event_type: 'habit_log',
      points: 5,
      reference_id: data.id,
    });

    return NextResponse.json({
      success: true,
      data,
    });

  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.issues },
        { status: 400 }
      );
    }

    console.error('Habit log API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
