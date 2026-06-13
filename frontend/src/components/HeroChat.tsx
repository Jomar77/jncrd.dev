import { useState, useRef, useEffect } from 'react';
import {
  Box, Flex, Input, Text, VStack, HStack, IconButton, Avatar, Container, Heading, Badge, Tooltip, Button, Spinner, useToast
} from '@chakra-ui/react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiSend, FiArrowDown, FiTerminal, FiMail, FiLock, FiCheck } from 'react-icons/fi';

const MotionBox = motion(Box);
const MotionFlex = motion(Flex);

const suggestedPrompts = [
  "Who is Jomar?",
  "What are your skills?",
  "Tell me about your AI approach",
  "Show me your projects",
];

// Simple markdown bold renderer
function renderBold(text) {
  const parts = text.split(/\*\*(.*?)\*\*/g);
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <Text as="span" key={i} fontWeight="bold" color="brand.300">
        {part}
      </Text>
    ) : (
      <Text as="span" key={i}>{part}</Text>
    )
  );
}

export default function HeroChat({ onScrollDown }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showWelcome, setShowWelcome] = useState(true);
  
  // Auth state
  const [email, setEmail] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [isVerified, setIsVerified] = useState(false);
  const [token, setToken] = useState(null);
  const [isAuthLoading, setIsAuthLoading] = useState(false);
  const [questionsRemaining, setQuestionsRemaining] = useState(3);
  
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const toast = useToast();

  const API_URL = "http://localhost:8000/api";

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleRequestOtp = async () => {
    if (!email) return;
    setIsAuthLoading(true);
    try {
      const res = await fetch(`${API_URL}/auth/request-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email })
      });
      if (res.ok) {
        setOtpSent(true);
        toast({ title: "OTP Sent!", description: "Check your email.", status: "success", duration: 3000 });
      } else {
        const error = await res.json();
        let errMsg = "Failed to send OTP";
        if (typeof error.detail === 'string') errMsg = error.detail;
        else if (Array.isArray(error.detail)) errMsg = error.detail[0].msg;
        toast({ title: "Error", description: errMsg, status: "error" });
      }
    } catch (err) {
      toast({ title: "Error", description: "Network error", status: "error" });
    }
    setIsAuthLoading(false);
  };

    const handleVerifyOtp = async () => {
    if (!otpCode) return;
    setIsAuthLoading(true);
    try {
      const res = await fetch(`${API_URL}/auth/verify-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp_code: otpCode })
      });
      if (res.ok) {
        const data = await res.json();
        setToken(data.access_token);
        if (data.questions_remaining !== undefined) {
            setQuestionsRemaining(data.questions_remaining);
        }
        setIsVerified(true);
        toast({ title: "Verified!", description: "You can now chat with the AI.", status: "success", duration: 3000 });
      } else {
        const error = await res.json();
        let errMsg = "Invalid OTP";
        if (typeof error.detail === 'string') errMsg = error.detail;
        else if (Array.isArray(error.detail)) errMsg = error.detail[0].msg;
        toast({ title: "Error", description: errMsg, status: "error" });
      }
    } catch (err) {
      toast({ title: "Error", description: "Network error", status: "error" });
    }
    setIsAuthLoading(false);
  };

  const handleSend = async (text) => {
    const message = text || input.trim();
    if (!message || questionsRemaining <= 0) return;

    if (!isVerified) {
        toast({ title: "Verification Required", description: "Please enter your email below to chat.", status: "warning" });
        return;
    }

    setShowWelcome(false);
    setMessages(prev => [...prev, { role: 'user', content: message }]);
    setInput('');
    setIsTyping(true);

    try {
        const res = await fetch(`${API_URL}/chat/ask`, {
            method: "POST",
            headers: { 
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify({ email, question: message })
        });
        
        const data = await res.json();
        
        if (res.ok) {
            setMessages(prev => [...prev, { role: 'assistant', content: data.answer }]);
            setQuestionsRemaining(data.questions_remaining);
        } else {
            // Display backend error message directly
            const errMsg = typeof data.detail === 'string' ? data.detail : "An error occurred.";
            setMessages(prev => [...prev, { role: 'assistant', content: `**Notice:** ${errMsg}` }]);
            if (res.status === 403) {
                setQuestionsRemaining(0);
            }
        }
    } catch (err) {
        // Fallback to keyword matching on network error
        const fallbackResponse = getKeywordResponse(message);
        setMessages(prev => [...prev, { role: 'assistant', content: fallbackResponse }]);
    }

    setIsTyping(false);
  };

  const getKeywordResponse = (msg) => {
    const lower = msg.toLowerCase();
    if (lower.includes('skill') || lower.includes('tech') || lower.includes('stack')) {
      return "Jomar is a full-stack engineer experienced in React, FastAPI, Node.js, and PostgreSQL.";
    } else if (lower.includes('project') || lower.includes('portfolio') || lower.includes('work')) {
      return "He has worked on various AI-native platforms, including an automated job application system.";
    } else if (lower.includes('experience') || lower.includes('job') || lower.includes('work')) {
      return "Jomar has several years of experience building scalable backends and beautiful frontends.";
    }
    return "I'm currently unable to connect to the AI brain. However, Jomar is an excellent engineer!";
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <Box as="section" id="hero" minH="100vh" display="flex" flexDirection="column" alignItems="center" justifyContent="center" position="relative" overflow="hidden" px={4}>
      <Box position="absolute" top="-20%" left="50%" transform="translateX(-50%)" w="600px" h="600px" bg="radial-gradient(circle, rgba(124,58,237,0.15) 0%, transparent 70%)" borderRadius="full" pointerEvents="none" zIndex={0} />

      <Container maxW="container.md" position="relative" zIndex={1}>
        {/* Welcome state */}
        <AnimatePresence>
          {showWelcome && messages.length === 0 && (
            <MotionBox initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.6 }} textAlign="center" mb={8}>
              <HStack justify="center" mb={4}>
                <Box p={3} borderRadius="xl" bg="brand.500" className="glow-purple">
                  <FiTerminal size={28} color="white" />
                </Box>
              </HStack>
              <Heading as="h1" fontSize={{ base: '2xl', md: '4xl', lg: '5xl' }} fontWeight="800" mb={3} lineHeight="1.1">
                <Text as="span" className="gradient-text">Hi, I'm Jomar.</Text>
              </Heading>
              <Text fontSize={{ base: 'md', md: 'lg' }} color="whiteAlpha.700" maxW="lg" mx="auto" mb={6} lineHeight="1.6">
                AI-native Software Engineer crafting robust platforms. Ask my AI assistant anything about my resume!
              </Text>

              {isVerified && (
                  <Flex wrap="wrap" justify="center" gap={2} mb={4}>
                    {suggestedPrompts.map((prompt, i) => (
                      <MotionBox key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 + i * 0.1 }}>
                        <Badge as="button" onClick={() => handleSend(prompt)} px={4} py={2} borderRadius="full" bg="surface.card" color="whiteAlpha.800" border="1px solid" borderColor="surface.border" cursor="pointer" fontSize="sm" _hover={{ bg: 'surface.cardHover', borderColor: 'brand.500', color: 'white', transform: 'translateY(-1px)' }}>
                          {prompt}
                        </Badge>
                      </MotionBox>
                    ))}
                  </Flex>
              )}
            </MotionBox>
          )}
        </AnimatePresence>

        {/* Chat Box */}
        {messages.length > 0 && (
          <VStack spacing={4} align="stretch" maxH={{ base: '50vh', md: '55vh' }} overflowY="auto" mb={4} px={2} css={{ '&::-webkit-scrollbar': { width: '4px' }, '&::-webkit-scrollbar-thumb': { background: 'rgba(124,58,237,0.3)', borderRadius: '4px' } }}>
            {messages.map((msg, i) => (
              <MotionFlex key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} justify={msg.role === 'user' ? 'flex-end' : 'flex-start'} align="start" gap={3}>
                {msg.role === 'assistant' && <Avatar size="sm" bg="brand.500" icon={<FiTerminal size={16} />} mt={1} />}
                <Box maxW="80%" px={4} py={3} borderRadius="2xl" bg={msg.role === 'user' ? 'brand.600' : 'surface.card'} border={msg.role === 'assistant' ? '1px solid' : 'none'} borderColor="surface.border">
                  <Text fontSize="sm" lineHeight="1.7" color="whiteAlpha.900">{msg.role === 'assistant' ? renderBold(msg.content) : msg.content}</Text>
                </Box>
                {msg.role === 'user' && <Avatar size="sm" bg="accent.cyan" name="You" mt={1} />}
              </MotionFlex>
            ))}
            
            <AnimatePresence>
              {isTyping && (
                <MotionFlex initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} align="center" gap={3}>
                  <Avatar size="sm" bg="brand.500" icon={<FiTerminal size={16} />} />
                  <HStack spacing={1} px={4} py={3} borderRadius="2xl" bg="surface.card" border="1px solid" borderColor="surface.border">
                    <Spinner size="xs" color="brand.400" />
                  </HStack>
                </MotionFlex>
              )}
            </AnimatePresence>
            <div ref={messagesEndRef} />
          </VStack>
        )}

        {/* Auth OR Chat Input */}
        <MotionBox initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.2 }}>
          
          {!isVerified ? (
            <VStack bg="surface.card" border="1px solid" borderColor="surface.border" borderRadius="2xl" p={6} spacing={4}>
                <Text fontWeight="bold">Verify to Chat (Max 3 Questions)</Text>
                <Text fontSize="sm" color="gray.400" textAlign="center">I ask for your email so I can reach out if you have interesting questions.</Text>
                {!otpSent ? (
                    <HStack w="100%">
                        <Input value={email} onChange={(e)=>setEmail(e.target.value)} placeholder="your@email.com" type="email" bg="rgba(0,0,0,0.2)" border="1px solid rgba(124,58,237,0.3)" />
                        <Button colorScheme="purple" onClick={handleRequestOtp} isLoading={isAuthLoading} leftIcon={<FiMail/>}>Send OTP</Button>
                    </HStack>
                ) : (
                    <HStack w="100%">
                        <Input value={otpCode} onChange={(e)=>setOtpCode(e.target.value)} placeholder="6-digit code" type="text" bg="rgba(0,0,0,0.2)" border="1px solid rgba(124,58,237,0.3)" />
                        <Button colorScheme="cyan" onClick={handleVerifyOtp} isLoading={isAuthLoading} leftIcon={<FiCheck/>}>Verify</Button>
                    </HStack>
                )}
                <Text fontSize="xs" color="gray.500">By verifying, you agree to our <Text as="a" href="/compliance" color="brand.400" textDecoration="underline">Compliance Policy</Text></Text>
            </VStack>
          ) : (
            <VStack spacing={2} align="stretch">
              <Text fontSize="xs" color="brand.300" textAlign="right">{questionsRemaining} questions remaining</Text>
              <Flex bg="surface.card" border="1px solid" borderColor="surface.border" borderRadius="2xl" p={2} align="center" _focusWithin={{ borderColor: 'brand.500', boxShadow: '0 0 0 1px rgba(124,58,237,0.5)' }} transition="all 0.2s">
                <Input ref={inputRef} value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={handleKeyDown} placeholder="Ask me anything about Jomar's resume..." variant="unstyled" px={4} py={2} fontSize="sm" color="whiteAlpha.900" isDisabled={questionsRemaining <= 0} />
                <Tooltip label="Send message" placement="top">
                  <IconButton icon={<FiSend />} onClick={() => handleSend()} isDisabled={!input.trim() || questionsRemaining <= 0} size="sm" borderRadius="xl" bg={input.trim() ? 'brand.500' : 'surface.cardHover'} color="white" _hover={{ bg: 'brand.400' }} />
                </Tooltip>
              </Flex>
            </VStack>
          )}
        </MotionBox>

        <MotionBox initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.5 }} textAlign="center" mt={8}>
          <VStack as="button" onClick={onScrollDown} spacing={1} color="whiteAlpha.400" _hover={{ color: 'brand.300' }} transition="all 0.3s" cursor="pointer">
            <Text fontSize="xs" fontWeight="500" letterSpacing="wider" textTransform="uppercase">Scroll to explore</Text>
            <MotionBox animate={{ y: [0, 6, 0] }} transition={{ duration: 2, repeat: Infinity }}><FiArrowDown size={18} /></MotionBox>
          </VStack>
        </MotionBox>

      </Container>
    </Box>
  );
}
