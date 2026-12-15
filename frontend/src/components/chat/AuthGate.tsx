import { VStack, HStack, Input, Button, Text } from '@chakra-ui/react';
import { FiMail, FiCheck } from 'react-icons/fi';

export interface AuthGateProps {
  email: string;
  setEmail: (v: string) => void;
  otpSent: boolean;
  otpCode: string;
  setOtpCode: (v: string) => void;
  isAuthLoading: boolean;
  onRequestOtp: () => void;
  onVerifyOtp: () => void;
}

/**
 * Renders the email/OTP verification form shown before the user can chat.
 */
export function AuthGate({
  email,
  setEmail,
  otpSent,
  otpCode,
  setOtpCode,
  isAuthLoading,
  onRequestOtp,
  onVerifyOtp,
}: AuthGateProps) {
  return (
    <VStack
      bg="surface.card"
      border="1px solid"
      borderColor="surface.border"
      borderRadius="2xl"
      p={6}
      spacing={4}
    >
      <Text fontWeight="bold">Verify your email to ask up to 3 questions</Text>
      <Text fontSize="sm" color="gray.400" textAlign="center">
        I ask for your email so I can reach out if you have interesting questions.
      </Text>

      {!otpSent ? (
        <HStack w="100%">
          <Input
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="your@email.com"
            type="email"
            bg="rgba(0,0,0,0.2)"
            border="1px solid var(--input-border)"
            onKeyDown={(e) => { if (e.key === 'Enter') onRequestOtp(); }}
          />
          <Button
            colorScheme="brand"
            onClick={onRequestOtp}
            isLoading={isAuthLoading}
            leftIcon={<FiMail />}
          >
            Send OTP
          </Button>
        </HStack>
      ) : (
        <HStack w="100%">
          <Input
            value={otpCode}
            onChange={(e) => setOtpCode(e.target.value)}
            placeholder="6-digit code"
            type="text"
            bg="rgba(0,0,0,0.2)"
            border="1px solid var(--input-border)"
            onKeyDown={(e) => { if (e.key === 'Enter') onVerifyOtp(); }}
          />
          <Button
            colorScheme="cyan"
            onClick={onVerifyOtp}
            isLoading={isAuthLoading}
            leftIcon={<FiCheck />}
          >
            Verify
          </Button>
        </HStack>
      )}

      <Text fontSize="xs" color="gray.500">
        By verifying, you agree to our{' '}
        <Text as="a" href="/otp-compliance" color="brand.400" textDecoration="underline">
          compliance policy
        </Text>
      </Text>
    </VStack>
  );
}
