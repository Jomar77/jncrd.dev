import { Box, Container, Heading, Text, VStack, Link, useColorModeValue, Button } from '@chakra-ui/react';
import Navbar from '@/components/layout/Navbar';

export default function Compliance() {
  const bg = useColorModeValue('white', '#0d0d0d');
  const textColor = useColorModeValue('gray.800', 'whiteAlpha.900');

  return (
    <Box minH="100vh" bg={bg} color={textColor}>
      <Navbar />
      <Container maxW="container.md" pt={32} pb={16}>
        <VStack align="start" spacing={6}>
          <Button as="a" href="/" variant="outline" size="sm" mb={4}>&larr; Back to Home</Button>
          <Heading as="h1" size="2xl" className="gradient-text">Privacy &amp; Compliance</Heading>
          
          <Text fontSize="lg" fontWeight="bold">Data Collection &amp; Privacy</Text>
          <Text>
            To use the AI Chatbot feature on this website, you are required to provide an email address. 
            This email address is collected solely for the purpose of identity verification (via OTP) and to allow Jomar to reach out to you directly if you ask interesting questions or want to connect.
          </Text>

          <Text fontSize="lg" fontWeight="bold">Email Verification (OTP)</Text>
          <Text>
            We use a One-Time Password (OTP) system sent to your email to verify your identity and prevent spam or abuse of the AI service. 
            Your email is securely stored in our database and will not be sold or shared with third-party advertisers.
            For details on our compliance with anti-spam legislation and protection against email harvesting, please read our dedicated <Link href="/otp-compliance" color="brand.400" textDecoration="underline">OTP &amp; Anti-Harvesting Compliance Policy</Link>.
          </Text>

          <Text fontSize="lg" fontWeight="bold">Chat Logging &amp; Evaluations</Text>
          <Text>
            Please note that all questions asked to the AI Chatbot and the AI&apos;s responses are logged in our database. 
            This is done for Quality Assurance, AI Evaluations, and to allow Jomar to review the conversations. 
            Do not share sensitive or personally identifiable information (PII) beyond your email address in the chat.
          </Text>

          <Text fontSize="lg" fontWeight="bold">Rate Limiting &amp; Abuse Prevention</Text>
          <Text>
            To ensure fair usage and manage API costs, we implement strict rate limiting (IP-based) and a maximum question limit (3 questions per verified user).
          </Text>

          <Text fontSize="sm" color="gray.500" mt={8}>
            Last updated: {new Date().toLocaleDateString()}
          </Text>
        </VStack>
      </Container>
    </Box>
  );
}
