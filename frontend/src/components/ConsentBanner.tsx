import { Box, Button, Flex, Text, Link } from '@chakra-ui/react';
import { useConsent } from '@/hooks/useConsent';

export function ConsentBanner() {
  const { hasMadeChoice, acceptConsent, declineConsent } = useConsent();

  // For strict GDPR, we must show the banner until a choice is made.
  if (hasMadeChoice) return null;

  return (
    <Box position="fixed" bottom={0} left={0} right={0} bg="surface.card" borderTop="1px solid" borderColor="brand.500" p={4} zIndex={1000} boxShadow="0 -4px 10px rgba(0,0,0,0.3)">
      <Flex direction={{ base: 'column', md: 'row' }} justify="space-between" align="center" maxW="container.xl" mx="auto" gap={4}>
        <Text fontSize="sm" color="whiteAlpha.900" textAlign={{ base: 'center', md: 'left' }}>
          We use cookies and process your email and chat data to provide the AI assistant service. 
          By clicking "Accept", you consent to our <Link href="/compliance" color="brand.300" textDecoration="underline">Privacy Policy</Link>.
        </Text>
        <Flex gap={3}>
          <Button size="sm" variant="outline" colorScheme="gray" onClick={declineConsent}>
            Decline
          </Button>
          <Button size="sm" colorScheme="brand" onClick={acceptConsent}>
            Accept & Continue
          </Button>
        </Flex>
      </Flex>
    </Box>
  );
}
