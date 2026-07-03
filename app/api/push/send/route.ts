import { createClient } from '@/lib/supabase/server';
import { sendPushNotification } from '@/lib/push/service';
import { NextResponse } from 'next/server';
import { z } from 'zod';

const sendSchema = z.object({
  userId: z.string().uuid(),
  title: z.string(),
  body: z.string(),
  url: z.string().optional(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const validatedData = sendSchema.parse(body);

    const supabase = await createClient();

    // Get user's push subscriptions
    const { data: subscriptions, error } = await supabase
      .from('push_subscriptions')
      .select('*')
      .eq('user_id', validatedData.userId);

    if (error) {
      console.error('Failed to fetch subscriptions:', error);
      return NextResponse.json({ error: 'Failed to fetch subscriptions' }, { status: 500 });
    }

    if (!subscriptions || subscriptions.length === 0) {
      return NextResponse.json({ success: true, message: 'No subscriptions found' });
    }

    // Send push notification to all subscriptions
    const results = await Promise.allSettled(
      subscriptions.map((sub) =>
        sendPushNotification({
          subscription: {
            endpoint: sub.endpoint,
            keys: sub.keys,
          },
          title: validatedData.title,
          body: validatedData.body,
          url: validatedData.url,
        })
      )
    );

    // Remove failed subscriptions
    const failedIndices = results
      .map((result, index) => (result.status === 'rejected' ? index : -1))
      .filter((index) => index !== -1);

    if (failedIndices.length > 0) {
      await supabase
        .from('push_subscriptions')
        .delete()
        .in(
          'id',
          failedIndices.map((index) => subscriptions[index].id)
        );
    }

    return NextResponse.json({
      success: true,
      sent: results.filter((r) => r.status === 'fulfilled').length,
      failed: failedIndices.length,
    });

  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.issues },
        { status: 400 }
      );
    }

    console.error('Push send API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
