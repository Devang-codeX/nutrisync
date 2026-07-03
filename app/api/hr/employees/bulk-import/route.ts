import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';
import { z } from 'zod';

const bulkImportSchema = z.object({
  employees: z.array(z.object({
    email: z.string().email(),
    name: z.string().min(1),
    tier: z.enum(['essential', 'personalized', 'executive']),
    department: z.string().min(1),
  })),
});

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const body = await request.json();

    // Validate input
    const validatedData = bulkImportSchema.parse(body);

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

    // Get active subscription for the company
    const { data: subscription } = await supabase
      .from('subscriptions')
      .select('id, employee_count')
      .eq('company_id', companyId)
      .eq('status', 'active')
      .single();

    if (!subscription) {
      return NextResponse.json({ error: 'No active subscription found' }, { status: 400 });
    }

    // Check current employee count
    const { count: currentCount } = await supabase
      .from('employee_subscriptions')
      .select('*', { count: 'exact', head: true })
      .eq('subscription_id', subscription.id);

    const newEmployeesCount = validatedData.employees.length;
    const totalCount = (currentCount || 0) + newEmployeesCount;

    if (totalCount > subscription.employee_count) {
      return NextResponse.json(
        { error: `Employee limit exceeded. Current: ${currentCount}, Adding: ${newEmployeesCount}, Limit: ${subscription.employee_count}` },
        { status: 400 }
      );
    }

    // Create invites for each employee
    const results = [];
    const errors = [];

    for (const employee of validatedData.employees) {
      try {
        // Check if email already exists in invites
        const { data: existingInvite } = await supabase
          .from('invites')
          .select('id')
          .eq('email', employee.email)
          .eq('company_id', companyId)
          .eq('used', false)
          .single();

        if (existingInvite) {
          errors.push({ email: employee.email, error: 'Invite already exists' });
          continue;
        }

        // Generate invite token
        const token = crypto.randomUUID();
        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + 7);

        // Create invite record
        const { data: invite, error: inviteError } = await supabase
          .from('invites')
          .insert({
            email: employee.email,
            name: employee.name,
            company_id: companyId,
            subscription_id: subscription.id,
            tier: employee.tier,
            department: employee.department,
            token,
            expires_at: expiresAt.toISOString(),
            created_by: user.id,
          })
          .select()
          .single();

        if (inviteError) {
          errors.push({ email: employee.email, error: inviteError.message });
          continue;
        }

        results.push({
          email: employee.email,
          name: employee.name,
          tier: employee.tier,
          inviteLink: `${process.env.NEXT_PUBLIC_APP_URL}/invite/${token}`,
        });
      } catch (err) {
        errors.push({ email: employee.email, error: 'Failed to create invite' });
      }
    }

    return NextResponse.json({
      success: true,
      imported: results.length,
      failed: errors.length,
      results,
      errors,
    });

  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.issues },
        { status: 400 }
      );
    }

    console.error('Bulk import API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
