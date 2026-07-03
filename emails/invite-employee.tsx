import { Html, Head, Body, Container, Button, Text, Heading } from '@react-email/components';

interface InviteEmailProps {
  inviteLink: string;
  companyName: string;
  tier: string;
}

export default function InviteEmail({ inviteLink, companyName, tier }: InviteEmailProps) {
  return (
    <Html>
      <Head />
      <Body style={main}>
        <Container style={container}>
          <Heading style={heading}>You're Invited to NutriSync</Heading>
          <Text style={text}>
            {companyName} has invited you to join their wellness program with {tier} tier benefits.
          </Text>
          <Text style={text}>
            NutriSync helps you track your health, book consultations, and access wellness resources.
          </Text>
          <Button
            href={inviteLink}
            style={button}
          >
            Accept Invitation
          </Button>
          <Text style={footerText}>
            This invitation will expire in 7 days.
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
