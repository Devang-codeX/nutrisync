import { Html, Head, Body, Container, Button, Text, Heading } from '@react-email/components';

interface KitShippedEmailProps {
  kitName: string;
  trackingNumber: string;
  estimatedDelivery: string;
  trackingUrl: string;
}

export default function KitShippedEmail({ kitName, trackingNumber, estimatedDelivery, trackingUrl }: KitShippedEmailProps) {
  return (
    <Html>
      <Head />
      <Body style={main}>
        <Container style={container}>
          <Heading style={heading}>Your Wellness Kit is on the Way!</Heading>
          <Text style={text}>
            Your {kitName} has been shipped and is expected to arrive by {estimatedDelivery}.
          </Text>
          <Text style={text}>
            <strong>Tracking Number:</strong> {trackingNumber}
          </Text>
          <Button
            href={trackingUrl}
            style={button}
          >
            Track Package
          </Button>
          <Text style={footerText}>
            Enjoy your wellness journey!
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

const button = {
  backgroundColor: '#10b981',
  color: '#ffffff',
  padding: '12px 24px',
  borderRadius: '8px',
  textDecoration: 'none',
  display: 'inline-block',
  marginBottom: '24px',
};

const footerText = {
  fontSize: '14px',
  color: '#718096',
  marginBottom: '12px',
};
