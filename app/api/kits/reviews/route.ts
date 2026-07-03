import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';
import { z } from 'zod';

const reviewSchema = z.object({
  kit_id: z.string().uuid(),
  rating: z.number().int().min(1).max(5),
  review_text: z.string().min(1).max(500),
});

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const body = await request.json();

    // Validate input
    const validatedData = reviewSchema.parse(body);

    // Get current user
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    
    if (userError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user has ordered this kit
    const { data: order } = await supabase
      .from('kit_orders')
      .select('id, status')
      .eq('user_id', user.id)
      .eq('kit_id', validatedData.kit_id)
      .single();

    if (!order || order.status !== 'delivered') {
      return NextResponse.json(
        { error: 'You can only review kits that have been delivered' },
        { status: 400 }
      );
    }

    // Check if user already reviewed this kit
    const { data: existingReview } = await supabase
      .from('kit_reviews')
      .select('id')
      .eq('user_id', user.id)
      .eq('kit_id', validatedData.kit_id)
      .single();

    if (existingReview) {
      return NextResponse.json(
        { error: 'You have already reviewed this kit' },
        { status: 400 }
      );
    }

    // Create review
    const { data: review, error } = await supabase
      .from('kit_reviews')
      .insert({
        user_id: user.id,
        kit_id: validatedData.kit_id,
        rating: validatedData.rating,
        review_text: validatedData.review_text,
      })
      .select()
      .single();

    if (error) {
      console.error('Review creation error:', error);
      return NextResponse.json({ error: 'Failed to create review' }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      review,
    });

  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.issues },
        { status: 400 }
      );
    }

    console.error('Review API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
