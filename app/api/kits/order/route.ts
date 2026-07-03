import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';
import { z } from 'zod';

const orderSchema = z.object({
  kitId: z.string().uuid(),
});

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const body = await request.json();

    // Validate input
    const validatedData = orderSchema.parse(body);

    // Get current user
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    
    if (userError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = user.id;

    // Check if user has already ordered this month
    const firstOfMonth = new Date();
    firstOfMonth.setDate(1);
    
    const { data: existingOrder } = await supabase
      .from('kit_orders')
      .select('id')
      .eq('user_id', userId)
      .gte('ordered_at', firstOfMonth.toISOString())
      .single();

    if (existingOrder) {
      return NextResponse.json(
        { error: 'You have already ordered a kit this month' },
        { status: 400 }
      );
    }

    // Get kit details
    const { data: kit } = await supabase
      .from('wellness_kits')
      .select('*')
      .eq('id', validatedData.kitId)
      .single();

    if (!kit) {
      return NextResponse.json({ error: 'Kit not found' }, { status: 404 });
    }

    // Check tier eligibility
    const { data: subscription } = await supabase
      .from('employee_subscriptions')
      .select('tier')
      .eq('user_id', userId)
      .single();

    const userTier = subscription?.tier || 'essential';
    
    if (kit.tier_eligibility && kit.tier_eligibility.length > 0 && !kit.tier_eligibility.includes(userTier)) {
      return NextResponse.json(
        { error: `This kit requires ${kit.tier_eligibility.join(' or ')} tier` },
        { status: 403 }
      );
    }

    // Create order
    const { data: order, error } = await supabase
      .from('kit_orders')
      .insert({
        user_id: userId,
        kit_id: validatedData.kitId,
        status: 'ordered',
      })
      .select()
      .single();

    if (error) {
      console.error('Order creation error:', error);
      return NextResponse.json({ error: 'Failed to create order' }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      order,
    });

  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.issues },
        { status: 400 }
      );
    }

    console.error('Order API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
