import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';
import { z } from 'zod';

const inviteSchema = z.object({
  email: z.string().email('Invalid email address'),
  name: z.string().min(1, 'Name is required'),
  tier: z.enum(['essential', 'personalized', 'executive']),
  department: z.string().min(1, 'Department is required'),
});

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const body = await request.json();

    // Validate input
    const validatedData = inviteSchema.parse(body);

    // Get current user
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    
    if (userError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Verify user is HR
    const userRole = user.user_metadata.role;
    if (userRole !== 'hr') {
      return NextResponse.json(
        { error: 'Only HR users can invite employees' },
        { status: 403 }
      );
    }

    // Get HR's company_id
    const { data: hrData, error: hrError } = await supabase
      .from('users')
      .select('company_id')
      .eq('id', user.id)
      .single();

    if (hrError || !hrData) {
      return NextResponse.json(
        { error: 'Failed to verify HR company' },
        { status: 400 }
      );
    }

    const companyId = hrData.company_id;
    if (!companyId) {
      return NextResponse.json(
        { error: 'HR user is not associated with a company' },
        { status: 400 }
      );
    }

    // Get active subscription for the company
    const { data: subscription, error: subError } = await supabase
      .from('subscriptions')
      .select('id, employee_count')
      .eq('company_id', companyId)
      .eq('status', 'active')
      .single();

    if (subError || !subscription) {
      return NextResponse.json(
        { error: 'No active subscription found for company' },
        { status: 400 }
      );
    }

    // Check if employee limit is reached
    const { count, error: countError } = await supabase
      .from('employee_subscriptions')
      .select('*', { count: 'exact', head: true })
      .eq('subscription_id', subscription.id);

    if (countError) {
      return NextResponse.json(
        { error: 'Failed to check employee count' },
        { status: 500 }
      );
    }

    if (count && count >= subscription.employee_count) {
      return NextResponse.json(
        { error: 'Employee limit reached for current subscription' },
        { status: 400 }
      );
    }

    // Check if email already exists in invites
    const { data: existingInvite } = await supabase
      .from('invites')
      .select('id')
      .eq('email', validatedData.email)
      .eq('company_id', companyId)
      .eq('used', false)
      .single();

    if (existingInvite) {
      return NextResponse.json(
        { error: 'An invite for this email already exists' },
        { status: 400 }
      );
    }

    // Generate invite token
    const token = crypto.randomUUID();
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7); // Expires in 7 days

    // Create invite record
    const { data: invite, error: inviteError } = await supabase
      .from('invites')
      .insert({
        email: validatedData.email,
        name: validatedData.name,
        company_id: companyId,
        subscription_id: subscription.id,
        tier: validatedData.tier,
        department: validatedData.department,
        token,
        expires_at: expiresAt.toISOString(),
        created_by: user.id,
      })
      .select()
      .single();

    if (inviteError) {
      return NextResponse.json(
        { error: 'Failed to create invite' },
        { status: 500 }
      );
    }

    // TODO: Send email via Resend
    // For now, return the invite link
    const inviteLink = `${process.env.NEXT_PUBLIC_APP_URL}/invite/${token}`;

    return NextResponse.json({
      success: true,
      invite: {
        id: invite.id,
        email: invite.email,
        name: invite.name,
        tier: invite.tier,
        department: invite.department,
        inviteLink,
        expiresAt: invite.expires_at,
      },
    });

  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.issues },
        { status: 400 }
      );
    }

    console.error('Invite employee error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
