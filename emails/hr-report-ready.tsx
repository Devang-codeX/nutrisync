import { Html, Head, Body, Container, Button, Text, Heading } from '@react-email/components';

interface HRReportEmailProps {
  reportType: string;
  downloadLink: string;
  generatedDate: string;
}

export default function HRReportEmail({ reportType, downloadLink, generatedDate }: HRReportEmailProps) {
  return (
    <Html>
      <Head />
      <Body style={main}>
        <Container style={container}>
          <Heading style={heading}>HR Report Ready</Heading>
          <Text style={text}>
            Your {reportType} report has been generated on {generatedDate}.
          </Text>
          <Button
            href={downloadLink}
            style={button}
          >
            Download Report
          </Button>
          <Text style={footerText}>
            Reports are available for 30 days.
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
