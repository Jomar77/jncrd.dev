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
          <Button as="a" href="/" variant="outline" size="sm" mb={4}>&larr; Back to home</Button>
          <Heading as="h1" size="2xl" className="gradient-text">Privacy and compliance</Heading>
          
          <Text fontSize="lg" fontWeight="bold">Data collection and privacy</Text>
          <Text>
            The AI chatbot on this website asks for your email address.
            We use it to verify you with a one-time password (OTP). Jomar may also use it to contact you about a question you asked or if you want to connect.
          </Text>

          <Text fontSize="lg" fontWeight="bold">Email verification</Text>
          <Text>
            We email you a one-time password to verify your identity and to stop spam and abuse of the AI service.
            We store your email in our database. We do not sell it or share it with advertisers.
            The <Link href="/otp-compliance" color="brand.400" textDecoration="underline">OTP and anti-harvesting compliance policy</Link> covers anti-spam law and email harvesting.
          </Text>

          <Text fontSize="lg" fontWeight="bold">Chat logging and evaluations</Text>
          <Text>
            Our database logs every question you ask the AI chatbot and every answer it gives.
            We use these logs for quality checks and AI evaluations, and Jomar may review them.
            Do not share sensitive or personal information in the chat beyond your email address.
          </Text>

          <Text fontSize="lg" fontWeight="bold">Rate limiting and abuse prevention</Text>
          <Text>
            To share access fairly and keep API costs down, we limit requests per IP address and allow 3 questions per verified user.
          </Text>

          <Text fontSize="sm" color="gray.500" mt={8}>
            Last updated: {new Date().toLocaleDateString()}
          </Text>
        </VStack>
      </Container>
    </Box>
  );
}
