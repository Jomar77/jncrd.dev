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
            Back to Home
          </Button>
          
          <VStack align="start" spacing={3} w="full">
            <Heading as="h1" size="2xl" className="gradient-text" letterSpacing="-0.02em">
              OTP &amp; Anti-Harvesting Compliance
            </Heading>
            <Text color="whiteAlpha.600" fontSize="lg">
              Compliance statement regarding email verification, spam prevention, and data collection.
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
                Anti-Email Harvesting Compliance
              </Heading>
              <Text fontSize="md" lineHeight="1.6" color="whiteAlpha.800">
                This website strictly adheres to anti-email harvesting regulations, including the 
                <strong> New Zealand Unsolicited Electronic Messages Act 2007</strong>, the 
                <strong> US CAN-SPAM Act</strong>, and global privacy standards. 
                We do not use, support, or tolerate email harvesting software, address scrapers, 
                or any automated lists to collect email addresses. Every email address processed 
                by our system is explicitly and voluntarily submitted by the visitor.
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
                Why Do We Collect Email for OTP?
              </Heading>
              <Text fontSize="md" lineHeight="1.6" color="whiteAlpha.800">
                To interact with the AI Chatbot on this website, visitors are requested to perform a 
                one-time OTP (One-Time Password) verification. This serves the following essential security and system purposes:
              </Text>
              <List spacing={3} mt={2} color="whiteAlpha.800">
                <ListItem display="flex" alignItems="start" gap={2}>
                  <ListIcon as={FiCheckCircle} color="brand.400" mt={1} />
                  <Text><strong>Spam &amp; Bot Prevention:</strong> Verification ensures that chatbot requests are made by real human visitors, protecting backend APIs from DDoS attacks and scraping.</Text>
                </ListItem>
                <ListItem display="flex" alignItems="start" gap={2}>
                  <ListIcon as={FiCheckCircle} color="brand.400" mt={1} />
                  <Text><strong>Cost Protection &amp; Rate Limiting:</strong> Managing generative AI API costs requires linking requests to verified visitor profiles so rate-limits can be enforced fairly.</Text>
                </ListItem>
                <ListItem display="flex" alignItems="start" gap={2}>
                  <ListIcon as={FiCheckCircle} color="brand.400" mt={1} />
                  <Text><strong>Meaningful Connections:</strong> Storing the email allows Jomar to reach back out to you if you leave interesting questions or want to discuss potential opportunities.</Text>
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
                NZ Unsolicited Electronic Messages Act 2007 Compliance
              </Heading>
              <Text fontSize="md" lineHeight="1.6" color="whiteAlpha.800">
                Under Section 9 of the Unsolicited Electronic Messages Act 2007, sending commercial electronic messages 
                requires direct consent. We guarantee that:
              </Text>
              <List spacing={3} mt={2} color="whiteAlpha.800">
                <ListItem display="flex" alignItems="start" gap={2}>
                  <ListIcon as={FiCheckCircle} color="brand.400" mt={1} />
                  <Text><strong>No Commercial Spam:</strong> We will never send marketing, commercial, or promotional content to your email. The only automated messages you receive are requested OTP verification codes.</Text>
                </ListItem>
                <ListItem display="flex" alignItems="start" gap={2}>
                  <ListIcon as={FiCheckCircle} color="brand.400" mt={1} />
                  <Text><strong>Clear Identity:</strong> All email communications explicitly identify the sender as Jomar from <Link href="https://jncrd.dev" color="brand.400">jncrd.dev</Link>.</Text>
                </ListItem>
                <ListItem display="flex" alignItems="start" gap={2}>
                  <ListIcon as={FiCheckCircle} color="brand.400" mt={1} />
                  <Text><strong>Opt-Out &amp; Erasure:</strong> You retain complete ownership of your email address. If you wish to have your email and chat transcripts deleted from our database, send an email to <Link href="mailto:hello@jncrd.dev" color="brand.400">hello@jncrd.dev</Link>. We will delete your data within 48 hours.</Text>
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
                Data Protection &amp; Security
              </Heading>
              <Text fontSize="md" lineHeight="1.6" color="whiteAlpha.800">
                We store email addresses securely in an encrypted/restricted database. We do not sell, rent, 
                or share your email addresses with third parties, including advertising networks. If you do not verify 
                your email or initiate chat sessions, no logs are generated or saved.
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
