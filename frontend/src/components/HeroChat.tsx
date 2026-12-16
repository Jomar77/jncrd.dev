import { useState } from 'react';
import {
  Box,
  Flex,
  Input,
  Text,
  VStack,
  HStack,
  IconButton,
  Avatar,
  Container,
  Heading,
  Badge,
  Tooltip,
  Spinner,
} from '@chakra-ui/react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiSend, FiArrowDown, FiTerminal } from 'react-icons/fi';

import { useAuth } from '@/hooks/useAuth';
import { useChat } from '@/hooks/useChat';
import { useConsent } from '@/hooks/useConsent';
import { AuthGate } from '@/components/chat/AuthGate';
import { ChatBubble } from '@/components/chat/ChatBubble';
import { SuggestedPrompts } from '@/components/chat/SuggestedPrompts';
import { getNewZealandSeason, SPRING_QUOTES } from '@/utils/season';
import SeasonalMark from '@/components/SeasonalMark';

const MotionBox = motion(Box);
const MotionFlex = motion(Flex);

const SUGGESTED_PROMPTS = [
  "Who is Jomar?",
  "What are your skills?",
  "Tell me about your event-driven projects",
  "Show me your projects",
];

export default function HeroChat({ onScrollDown }: { onScrollDown: () => void }) {
  const [season] = useState(() => getNewZealandSeason());
  const [quote] = useState(() => SPRING_QUOTES[Math.floor(Math.random() * SPRING_QUOTES.length)]);
  const [isBackupMode, setIsBackupMode] = useState(false);

  const auth = useAuth(() => setIsBackupMode(true));
  const { hasConsented } = useConsent();

  const chat = useChat({
    token: auth.token,
    isVerified: auth.isVerified,
    questionsRemaining: auth.questionsRemaining,
    setQuestionsRemaining: auth.setQuestionsRemaining,
    onBackupMode: () => setIsBackupMode(true),
  });
  const { isBackendBusy } = chat;

  return (
    <Box as="section" id="hero" minH="100vh" display="flex" flexDirection="column" alignItems="center" justifyContent="center" position="relative" overflow="hidden" px={4}>
      {/* Ambient glow */}
      <Box position="absolute" top="-20%" left="50%" transform="translateX(-50%)" w="600px" h="600px" bg="radial-gradient(circle, var(--glow-primary-dim) 0%, transparent 70%)" borderRadius="full" pointerEvents="none" zIndex={0} />

      <Container maxW="container.md" position="relative" zIndex={1}>

        {/* Welcome state */}
        <AnimatePresence>
          {chat.showWelcome && chat.messages.length === 0 && (
            <MotionBox initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.6 }} textAlign="center" mb={8}>
              <HStack justify="center" mb={4}>
                <SeasonalMark season={season} size={132} />
              </HStack>
              <Heading as="h1" fontSize={{ base: '2xl', md: '4xl', lg: '5xl' }} fontWeight="800" mb={3} lineHeight="1.1">
                <Text as="span" className="gradient-text">Hi, I'm Jomar.</Text>
              </Heading>
              <Text fontSize={{ base: 'md', md: 'lg' }} color="whiteAlpha.700" maxW="lg" mx="auto" mb={6} lineHeight="1.6">
                Software engineer in Christchurch, New Zealand. Ask my AI assistant about my experience and projects.
              </Text>
              {season === 'spring' && (
                <Text fontSize="sm" fontStyle="italic" color="whiteAlpha.600" maxW="md" mx="auto" mb={6}>
                  &quot;{quote.text}&quot; <Text as="span" fontStyle="normal">by {quote.author}</Text>
                </Text>
              )}
              {auth.isVerified && (
                <SuggestedPrompts prompts={SUGGESTED_PROMPTS} onSelect={(p) => void chat.handleSend(p)} />
              )}
            </MotionBox>
          )}
        </AnimatePresence>

        {/* Chat messages */}
        {chat.messages.length > 0 && (
          <VStack
            spacing={4}
            align="stretch"
            maxH={{ base: '50vh', md: '55vh' }}
            overflowY="auto"
            mb={4}
            px={2}
            css={{ '&::-webkit-scrollbar': { width: '4px' }, '&::-webkit-scrollbar-thumb': { background: 'var(--glow-primary)', borderRadius: '4px' } }}
          >
            {chat.messages.map((msg, i) => (
              <ChatBubble key={i} index={i} role={msg.role} content={msg.content} />
            ))}

            <AnimatePresence>
              {chat.isTyping && (
                <MotionFlex initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} align="center" gap={3}>
                  <Avatar size="sm" bg="brand.500" icon={<FiTerminal size={16} />} />
                  <HStack spacing={1} px={4} py={3} borderRadius="2xl" bg="surface.card" border="1px solid" borderColor="surface.border">
                    <Spinner size="xs" color="brand.400" />
                  </HStack>
                </MotionFlex>
              )}
            </AnimatePresence>
            <div ref={chat.messagesEndRef} />
          </VStack>
        )}

        {/* Auth gate OR chat input */}
        <MotionBox initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.2 }}>
          {!hasConsented ? (
            <Box p={6} bg="surface.card" borderRadius="2xl" border="1px solid" borderColor="surface.border" textAlign="center">
              <Text color="whiteAlpha.800">Accept the privacy policy to chat with the AI assistant.</Text>
            </Box>
          ) : !auth.isVerified ? (
            <AuthGate
              email={auth.email}
              setEmail={auth.setEmail}
              otpSent={auth.otpSent}
              otpCode={auth.otpCode}
              setOtpCode={auth.setOtpCode}
              isAuthLoading={auth.isAuthLoading}
              onRequestOtp={() => void auth.handleRequestOtp()}
              onVerifyOtp={() => void auth.handleVerifyOtp()}
            />
          ) : (
            <VStack spacing={2} align="stretch">
              {!isBackupMode && (
                <Text fontSize="xs" color="brand.300" textAlign="right">{auth.questionsRemaining} questions remaining</Text>
              )}
              {!isBackupMode && isBackendBusy && (
                <Text fontSize="xs" color="whiteAlpha.700" textAlign="right" role="status">
                  The assistant is busy, try again shortly.
                </Text>
              )}
              {isBackupMode && (
                <Text fontSize="xs" color="accent.cyan" textAlign="right">
                  <Badge colorScheme="cyan" variant="subtle" fontSize="2xs" px={2} py={0.5} borderRadius="md">Backup bot</Badge>{' '}No question limit
                </Text>
              )}
              {/* eslint-disable react-hooks/refs -- useChat() returns inputRef alongside plain
                  state/handlers on the same object; the rule can't distinguish the ref property
                  from the rest across the custom-hook boundary and flags every chat.* access here
                  as if it might be a ref read. None of these are actual ref accesses. */}
              <Flex bg="surface.card" border="1px solid" borderColor="surface.border" borderRadius="2xl" p={2} align="center" _focusWithin={{ borderColor: 'brand.500', boxShadow: '0 0 0 1px var(--glow-primary)' }} transition="all 0.2s">
                <Input
                  ref={chat.inputRef}
                  value={chat.input}
                  onChange={(e) => chat.setInput(e.target.value)}
                  onKeyDown={chat.handleKeyDown}
                  placeholder="Ask me anything about Jomar's resume..."
                  variant="unstyled"
                  px={4}
                  py={2}
                  fontSize="sm"
                  color="whiteAlpha.900"
                  isDisabled={!isBackupMode && auth.questionsRemaining <= 0}
                />
                <Tooltip label="Send message" placement="top">
                  <IconButton
                    aria-label="Send message"
                    icon={<FiSend />}
                    onClick={() => void chat.handleSend()}
                    isDisabled={!chat.input.trim() || (!isBackupMode && auth.questionsRemaining <= 0)}
                    size="sm"
                    borderRadius="xl"
                    bg={chat.input.trim() ? 'brand.500' : 'surface.cardHover'}
                    color="white"
                    _hover={{ bg: 'brand.400' }}
                  />
                </Tooltip>
              </Flex>
              {/* eslint-enable react-hooks/refs */}
            </VStack>
          )}
        </MotionBox>

        {/* Scroll CTA */}
        <MotionBox initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.5 }} textAlign="center" mt={8}>
          <VStack as="button" onClick={onScrollDown} spacing={1} color="whiteAlpha.400" _hover={{ color: 'brand.300' }} transition="all 0.3s" cursor="pointer">
            <Text fontSize="xs" fontWeight="500" letterSpacing="wider" textTransform="uppercase">Scroll down</Text>
            <MotionBox animate={{ y: [0, 6, 0] }} transition={{ duration: 2, repeat: Infinity }}><FiArrowDown size={18} /></MotionBox>
          </VStack>
        </MotionBox>

      </Container>
    </Box>
  );
}
