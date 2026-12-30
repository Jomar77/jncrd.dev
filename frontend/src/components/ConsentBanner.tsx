import { Box, Button, Flex, Text, Link } from '@chakra-ui/react';
import { useLocation } from 'react-router-dom';
import { useConsent } from '@/hooks/useConsent';

export function ConsentBanner() {
  const { hasMadeChoice, acceptConsent, declineConsent } = useConsent();
  const { pathname } = useLocation();

  // For strict GDPR, we must show the banner until a choice is made.
  // /mobile-view only frames the site; the site inside the frame shows its own banner.
  if (hasMadeChoice || pathname === '/mobile-view') return null;

  return (
    <Box position="fixed" bottom={0} left={0} right={0} bg="surface.card" borderTop="1px solid" borderColor="brand.500" p={4} zIndex={1000} boxShadow="0 -4px 10px rgba(0,0,0,0.3)">
      <Flex direction={{ base: 'column', md: 'row' }} justify="space-between" align="center" maxW="container.xl" mx="auto" gap={4}>
        <Text fontSize="sm" color="whiteAlpha.900" textAlign={{ base: 'center', md: 'left' }}>
          The AI assistant asks for your email address and sends your questions to OpenAI. We don't store your questions.
          Select Accept and continue to agree to our <Link href="/compliance" color="brand.300" textDecoration="underline">privacy policy</Link>.
        </Text>
        <Flex gap={3}>
          <Button size="sm" variant="outline" colorScheme="gray" onClick={declineConsent}>
            Decline
          </Button>
          <Button size="sm" colorScheme="brand" onClick={acceptConsent}>
            Accept and continue
          </Button>
        </Flex>
      </Flex>
    </Box>
  );
}
