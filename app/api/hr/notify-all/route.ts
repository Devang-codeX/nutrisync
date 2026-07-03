import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';
import { z } from 'zod';

const notifyAllSchema = z.object({
  title: z.string().min(1),
  body: z.string().min(1),
  action_url: z.string().optional(),
});

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const body = await request.json();

    // Validate input
    const validatedData = notifyAllSchema.parse(body);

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

    // Get all employees in the company
    const { data: employees } = await supabase
      .from('users')
      .select('id')
      .eq('company_id', companyId)
      .eq('role', 'employee');

    if (!employees || employees.length === 0) {
      return NextResponse.json({ error: 'No employees found' }, { status: 400 });
    }

    // Create notifications for all employees
    const notifications = employees.map((emp: any) => ({
      user_id: emp.id,
      type: 'announcement',
      title: validatedData.title,
      body: validatedData.body,
      action_url: validatedData.action_url,
    }));

    const { error } = await supabase
      .from('notifications')
      .insert(notifications);

    if (error) {
      console.error('Notification creation error:', error);
      return NextResponse.json({ error: 'Failed to create notifications' }, { status: 500 });
    }

    // TODO: Send email notifications via Resend
    // This would require integrating with Resend API

    return NextResponse.json({
      success: true,
      notified: employees.length,
    });

  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.issues },
        { status: 400 }
      );
    }

    console.error('Notify all API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
