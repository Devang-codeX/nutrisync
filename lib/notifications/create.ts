import { createClient } from '@/lib/supabase/server';

export interface CreateNotificationParams {
  userId: string;
  type: 'kit' | 'consultation' | 'achievement' | 'alert' | 'general';
  title: string;
  body: string;
  actionUrl?: string;
}

export async function createNotification({
  userId,
  type,
  title,
  body,
  actionUrl,
}: CreateNotificationParams) {
  const supabase = await createClient();

  const { error } = await supabase.from('notifications').insert({
    user_id: userId,
    type,
    title,
    body,
    action_url: actionUrl,
    read: false,
  });

  if (error) {
    console.error('Failed to create notification:', error);
    throw new Error('Failed to create notification');
  }
}
