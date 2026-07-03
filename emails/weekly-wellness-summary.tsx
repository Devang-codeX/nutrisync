import { Html, Head, Body, Container, Text, Heading } from '@react-email/components';

interface WeeklySummaryEmailProps {
  stepsAvg: number;
  sleepAvg: number;
  streak: number;
  upcomingEvents: number;
}

export default function WeeklySummaryEmail({ stepsAvg, sleepAvg, streak, upcomingEvents }: WeeklySummaryEmailProps) {
  return (
    <Html>
      <Head />
      <Body style={main}>
        <Container style={container}>
          <Heading style={heading}>Your Weekly Wellness Summary</Heading>
          <Text style={text}>
            Here's how you did this week:
          </Text>
          <Text style={text}>
            <strong>Average Steps:</strong> {stepsAvg.toLocaleString()}<br />
            <strong>Average Sleep:</strong> {sleepAvg} hours<br />
            <strong>Current Streak:</strong> {streak} days<br />
            <strong>Upcoming Events:</strong> {upcomingEvents}
          </Text>
          <Text style={footerText}>
            Keep up the great work! Check your dashboard for more details.
          </Text>
        </Container>
      </Body>
    </Html>
  );
}

const main = {
  backgroundColor: '#f6f9fc',
  fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Ubuntu, sans-serif',
};

const container = {
  backgroundColor: '#ffffff',
  margin: '0 auto',
  padding: '20px 0 48px',
  marginBottom: '64px',
};

const heading = {
  fontSize: '24px',
  fontWeight: 'bold',
  marginBottom: '24px',
  color: '#1a202c',
};

const text = {
  fontSize: '16px',
  lineHeight: '26px',
  marginBottom: '24px',
  color: '#4a5568',
};

const footerText = {
  fontSize: '14px',
  color: '#718096',
  marginBottom: '12px',
};
