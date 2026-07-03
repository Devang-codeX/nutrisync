import resend from './client';
import { render } from '@react-email/components';

interface SendEmailParams {
  to: string;
  subject: string;
  template: React.ReactNode;
}

export async function sendEmail({ to, subject, template }: SendEmailParams) {
  try {
    const emailHtml = await render(template);

    const { data, error } = await resend.emails.send({
      from: 'NutriSync <notifications@nutrisync.vercel.app>',
      to,
      subject,
      html: emailHtml,
    });

    if (error) {
      console.error('Failed to send email:', error);
      throw new Error('Failed to send email');
    }

    return data;
  } catch (error) {
    console.error('Email send error:', error);
    throw error;
  }
}
