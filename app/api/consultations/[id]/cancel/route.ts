import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = await createClient();
    const { id: consultationId } = await params;

    // Get current user
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    
    if (userError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Verify consultation belongs to user
    const { data: consultation } = await supabase
      .from('consultations')
      .select('user_id, status, scheduled_at')
      .eq('id', consultationId)
      .single();

    if (!consultation || consultation.user_id !== user.id) {
      return NextResponse.json({ error: 'Consultation not found' }, { status: 404 });
    }

    // Check if consultation can be cancelled (must be at least 24 hours before)
    const scheduledDate = new Date(consultation.scheduled_at);
    const now = new Date();
    const hoursUntil = (scheduledDate.getTime() - now.getTime()) / (1000 * 60 * 60);

    if (hoursUntil < 24) {
      return NextResponse.json(
        { error: 'Can only cancel consultations at least 24 hours in advance' },
        { status: 400 }
      );
    }

    // Update status to cancelled
    const { error } = await supabase
      .from('consultations')
      .update({ status: 'cancelled' })
      .eq('id', consultationId);

    if (error) {
      console.error('Consultation cancel error:', error);
      return NextResponse.json({ error: 'Failed to cancel consultation' }, { status: 500 });
    }

    return NextResponse.json({ success: true });

  } catch (error) {
    console.error('Cancel consultation API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
