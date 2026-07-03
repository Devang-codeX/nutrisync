import webpush from 'web-push';

// Only set VAPID details if keys are available
if (process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY) {
  webpush.setVapidDetails(
    'mailto:notifications@nutrisync.vercel.app',
    process.env.VAPID_PUBLIC_KEY,
    process.env.VAPID_PRIVATE_KEY
  );
}

interface SendPushParams {
  subscription: {
    endpoint: string;
    keys: {
      p256dh: string;
      auth: string;
    };
  };
  title: string;
  body: string;
  url?: string;
}

export async function sendPushNotification({ subscription, title, body, url = '/' }: SendPushParams) {
  try {
    if (!process.env.VAPID_PUBLIC_KEY || !process.env.VAPID_PRIVATE_KEY) {
      console.warn('VAPID keys not configured, skipping push notification');
      return;
    }

    const payload = JSON.stringify({ title, body, url });

    await webpush.sendNotification(subscription, payload);
  } catch (error) {
    console.error('Failed to send push notification:', error);
    throw new Error('Failed to send push notification');
  }
}
