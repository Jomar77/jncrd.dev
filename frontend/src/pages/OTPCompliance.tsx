import { Box, Container, Heading, Text, VStack, Link, useColorModeValue, Button, List, ListItem, ListIcon } from '@chakra-ui/react';
import { FiArrowLeft, FiCheckCircle, FiShield, FiMail, FiCpu, FiAlertCircle } from 'react-icons/fi';
import Navbar from '@/components/layout/Navbar';

export default function OTPCompliance() {
  const bg = useColorModeValue('white', '#0d0d0d');
  const textColor = useColorModeValue('gray.800', 'whiteAlpha.900');
  const borderColor = useColorModeValue('gray.200', 'whiteAlpha.100');
  const cardBg = useColorModeValue('gray.50', 'rgba(255, 255, 255, 0.02)');

  return (
    <Box minH="100vh" bg={bg} color={textColor}>
      <Navbar />
      <Container maxW="container.md" pt={32} pb={16}>
        <VStack align="start" spacing={8}>
          <Button 
            as="a" 
            href="/" 
            leftIcon={<FiArrowLeft />} 
            variant="outline" 
            size="sm" 
            borderColor={borderColor}
            _hover={{ bg: 'whiteAlpha.100' }}
          >
            Back to home
          </Button>
          
          <VStack align="start" spacing={3} w="full">
            <Heading as="h1" size="2xl" className="gradient-text" letterSpacing="-0.02em">
              OTP and anti-harvesting compliance
            </Heading>
            <Text color="whiteAlpha.600" fontSize="lg">
              How this website verifies email, prevents spam and collects data.
            </Text>
          </VStack>

          <Box 
            p={6} 
            borderRadius="2xl" 
            border="1px solid" 
            borderColor={borderColor} 
            bg={cardBg}
            w="full"
          >
            <VStack align="start" spacing={4}>
              <Heading as="h2" size="md" display="flex" alignItems="center" gap={2}>
                <Box color="brand.400"><FiShield /></Box>
                Anti-harvesting compliance
              </Heading>
              <Text fontSize="md" lineHeight="1.6" color="whiteAlpha.800">
                This website follows anti-harvesting law, including the
                <strong> New Zealand Unsolicited Electronic Messages Act 2007</strong> and the
                <strong> US CAN-SPAM Act</strong>.
                We do not use email harvesting software, address scrapers
                or automated lists to collect email addresses. Every email address in our system
                was entered by a visitor on this site.
              </Text>
            </VStack>
          </Box>

          <Box 
            p={6} 
            borderRadius="2xl" 
            border="1px solid" 
            borderColor={borderColor} 
            bg={cardBg}
            w="full"
          >
            <VStack align="start" spacing={4}>
              <Heading as="h2" size="md" display="flex" alignItems="center" gap={2}>
                <Box color="brand.400"><FiCpu /></Box>
                Why we ask for your email
              </Heading>
              <Text fontSize="md" lineHeight="1.6" color="whiteAlpha.800">
                To use the AI chatbot on this website, you verify a one-time password (OTP) that we email to you.
                Verification does three things:
              </Text>
              <List spacing={3} mt={2} color="whiteAlpha.800">
                <ListItem display="flex" alignItems="start" gap={2}>
                  <ListIcon as={FiCheckCircle} color="brand.400" mt={1} />
                  <Text><strong>Spam and bot prevention.</strong> Only verified visitors can send chatbot requests, which protects the backend API from DDoS attacks and scraping.</Text>
                </ListItem>
                <ListItem display="flex" alignItems="start" gap={2}>
                  <ListIcon as={FiCheckCircle} color="brand.400" mt={1} />
                  <Text><strong>Cost control and rate limiting.</strong> Each request links to a verified email, so we can apply rate limits per visitor and keep AI API costs down.</Text>
                </ListItem>
                <ListItem display="flex" alignItems="start" gap={2}>
                  <ListIcon as={FiCheckCircle} color="brand.400" mt={1} />
                  <Text><strong>Follow-up.</strong> Jomar can email you about a question you asked or an opportunity you want to discuss.</Text>
                </ListItem>
              </List>
            </VStack>
          </Box>

          <Box 
            p={6} 
            borderRadius="2xl" 
            border="1px solid" 
            borderColor={borderColor} 
            bg={cardBg}
            w="full"
          >
            <VStack align="start" spacing={4}>
              <Heading as="h2" size="md" display="flex" alignItems="center" gap={2}>
                <Box color="brand.400"><FiMail /></Box>
                NZ Unsolicited Electronic Messages Act 2007
              </Heading>
              <Text fontSize="md" lineHeight="1.6" color="whiteAlpha.800">
                Section 9 of the Unsolicited Electronic Messages Act 2007 requires consent before anyone sends
                a commercial electronic message. We commit to the following:
              </Text>
              <List spacing={3} mt={2} color="whiteAlpha.800">
                <ListItem display="flex" alignItems="start" gap={2}>
                  <ListIcon as={FiCheckCircle} color="brand.400" mt={1} />
                  <Text><strong>No commercial email.</strong> We never send marketing or promotional email. The only automated email you get is the OTP code you request.</Text>
                </ListItem>
                <ListItem display="flex" alignItems="start" gap={2}>
                  <ListIcon as={FiCheckCircle} color="brand.400" mt={1} />
                  <Text><strong>Clear sender.</strong> Every email we send names the sender as Jomar from <Link href="https://jncrd.dev" color="brand.400">jncrd.dev</Link>.</Text>
                </ListItem>
                <ListItem display="flex" alignItems="start" gap={2}>
                  <ListIcon as={FiCheckCircle} color="brand.400" mt={1} />
                  <Text><strong>Opt-out and deletion.</strong> You keep full ownership of your email address. To have your email address and chat transcripts deleted from our database, email <Link href="mailto:hello@jncrd.dev" color="brand.400">hello@jncrd.dev</Link>. We will delete your data within 48 hours.</Text>
                </ListItem>
              </List>
            </VStack>
          </Box>

          <Box 
            p={6} 
            borderRadius="2xl" 
            border="1px solid" 
            borderColor={borderColor} 
            bg={cardBg}
            w="full"
          >
            <VStack align="start" spacing={4}>
              <Heading as="h2" size="md" display="flex" alignItems="center" gap={2}>
                <Box color="brand.400"><FiAlertCircle /></Box>
                Data protection and security
              </Heading>
              <Text fontSize="md" lineHeight="1.6" color="whiteAlpha.800">
                We store email addresses in a database with restricted access. We do not sell, rent
                or share them with third parties, including advertising networks. If you do not verify
                your email or start a chat, we save no logs.
              </Text>
            </VStack>
          </Box>

          <Text fontSize="xs" color="gray.500" mt={4}>
            Last updated: {new Date().toLocaleDateString()}
          </Text>
        </VStack>
      </Container>
    </Box>
  );
}
