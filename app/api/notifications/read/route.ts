import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';
import { z } from 'zod';

const readSchema = z.object({
  notificationId: z.string().uuid().optional(),
});

export async function PATCH(request: Request) {
  try {
    const supabase = await createClient();
    const body = await request.json();

    // Validate input
    const validatedData = readSchema.parse(body);

    // Get current user
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    
    if (userError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    let error;

    if (validatedData.notificationId) {
      // Mark single notification as read
      ({ error } = await supabase
        .from('notifications')
        .update({ read: true })
        .eq('id', validatedData.notificationId)
        .eq('user_id', user.id));
    } else {
      // Mark all notifications as read
      ({ error } = await supabase
        .from('notifications')
        .update({ read: true })
        .eq('user_id', user.id)
        .eq('read', false));
    }

    if (error) {
      console.error('Mark as read error:', error);
      return NextResponse.json({ error: 'Failed to mark as read' }, { status: 500 });
    }

    return NextResponse.json({ success: true });

  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.issues },
        { status: 400 }
      );
    }

    console.error('Mark as read API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
