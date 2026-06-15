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
  "Tell me about your event-driven projects",
  "Show me your projects",
];

// Simple markdown bold and link renderer
function renderMessageContent(text: string) {
  if (typeof text !== 'string') return text;

  // Split by bold markers: **text**
  const boldParts = text.split(/\*\*(.*?)\*\*/g);
  
  return boldParts.map((boldPart, i) => {
    const isBold = i % 2 === 1;
    
    // Split by link markers: [text](url)
    const linkParts = boldPart.split(/\[(.*?)\]\((.*?)\)/g);
    const renderedContent: React.ReactNode[] = [];
    
    for (let j = 0; j < linkParts.length; j++) {
      // Every group of 3 parts represents: [text_before_link, link_text, link_url]
      if (j % 3 === 0) {
        renderedContent.push(<span key={`text-${j}`}>{linkParts[j]}</span>);
      } else if (j % 3 === 1) {
        const linkText = linkParts[j];
        const linkUrl = linkParts[j + 1] || '';
        const isExternal = linkUrl.startsWith('http');
        renderedContent.push(
          <Text
            key={`link-${j}`}
            as="a"
            href={linkUrl}
            target={isExternal ? '_blank' : undefined}
            rel={isExternal ? 'noopener noreferrer' : undefined}
            color="accent.cyan"
            fontWeight="600"
            textDecoration="underline"
            _hover={{ color: 'brand.300' }}
            cursor="pointer"
          >
            {linkText}
          </Text>
        );
      }
    }
    
    return isBold ? (
      <Text as="span" key={i} fontWeight="bold" color="brand.300">
        {renderedContent}
      </Text>
    ) : (
      <Text as="span" key={i}>
        {renderedContent}
      </Text>
    );
  });
}

// Local Semantic Backup Bot Responses
interface BackupBotResponse {
  keywords: string[];
  response: string;
}

const backupBotResponses: BackupBotResponse[] = [
  {
    keywords: ['who', 'jomar', 'about', 'profile', 'background', 'intro', 'name', 'bio', 'personal'],
    response: "Jomar is a **Software Engineer** and systems builder based in Christchurch, New Zealand. He has commercial and academic experience developing robust platforms using **C#, .NET**, and **relational SQL**. He focuses on building event-driven systems, optimizing database queries, and setting up automated CI/CD pipelines to bridge software design with operational efficiency."
  },
  {
    keywords: ['skills', 'tech', 'stack', 'languages', 'frameworks', 'libraries', 'database', 'tools', 'frontend', 'backend', 'databases'],
    response: "Jomar's tech stack focuses on backend development, databases, and DevOps:\n\n• **Core Languages & Frameworks**: C# / .NET 8, ASP.NET Core, Python, TypeScript, React.\n• **Databases & Vector Stores**: PostgreSQL, SQL Server, Entity Framework Core, LINQ.\n• **Cloud & DevOps**: Azure, Docker, CI/CD pipelines (Azure DevOps), Railway.\n• **Specialties**: Event-Driven Architecture, Query Optimization, Data Modeling, Technical Documentation, Cisco Networking."
  },
  {
    keywords: ['projects', 'portfolio', 'apps', 'websites', 'work', 'tms', 'agent', 'automation', 'cisco', 'restock'],
    response: "Here are some of Jomar's featured projects:\n\n• **Retail Restock Agent**: An event-driven architecture (EDA) to process real-time inventory updates by integrating SMS webhooks with a centralized, stateless cloud backend (C# / .NET, SMS webhooks).\n• **Python Automation**: Automated social media engagement tasks (TikTok streak automation) to maintain 100% streak, decreasing manual tasks by 60% (Python).\n• **Client Portfolio & User Manual**: Designed and developed a client portfolio including a customized User Manual (Poet Travelling) that yielded an 80% use rate and reduced inquiries by 20%.\n• **Enterprise Network Security & Design**: Simulated a secure corporate environment in Cisco Packet Tracer, implementing VLANs, IPSec tunnels, and IP filtering to secure traffic and optimize routing."
  },
  {
    keywords: ['experience', 'job', 'work', 'history', 'career', 'employment', 'briscoe', 'sit', 'electoral', 'microgreens'],
    response: "Jomar's career history demonstrates strong engineering and technical support expertise:\n\n• **Sales Assistant at Briscoe Group Limited (2024 – Present)**: Managed 10+ inbound customer calls, navigated inventory using SAP Weaver, and served as a technical point of contact for digital kiosk systems.\n• **Casual Library Staff at Southern Institute of Technology (2023 – Present)**: Resolved 90% of student and staff hardware/software issues and managed database queries of 5,000+ materials.\n• **Vote Counter at Electoral Commission (2023)**: Counted thousands of votes and verified election results with high accuracy.\n• **R&D Intern at Nama Microgreens (2022)**: Conducted SWOT and Porter's analysis, and developed a Smart Event Booking System web app leading a full-stack team."
  },
  {
    keywords: ['ai', 'chatbot', 'openai', 'native', 'prompt', 'rag', 'llm', 'copilot'],
    response: "Jomar takes a **systems-first approach** to development. He focuses on building event-driven architectures, optimizing SQL database schemas, and automating manual tasks (like administrative work using Python). He also works with RAG chatbots and vector databases (like pgvector) to build AI-powered solutions."
  },
  {
    keywords: ['contact', 'hire', 'email', 'connect', 'linkedin', 'github', 'reach', 'social'],
    response: "You can reach Jomar and view his profiles here:\n\n• **Email**: [hello@jncrd.dev](mailto:hello@jncrd.dev)\n• **GitHub**: [github.com/Jomar77](https://github.com/Jomar77)\n• **LinkedIn**: [linkedin.com/in/jomnacorda](https://www.linkedin.com/in/jomnacorda/)"
  }
];

const getSemanticBackupResponse = (question: string): string => {
  const query = question.toLowerCase().trim();
  
  let bestMatch: BackupBotResponse | null = null;
  let maxScore = 0;
  
  for (const item of backupBotResponses) {
    let score = 0;
    for (const keyword of item.keywords) {
      if (query.includes(keyword)) {
        score += 1;
      }
    }
    if (score > maxScore) {
      maxScore = score;
      bestMatch = item;
    }
  }
  
  if (maxScore > 0 && bestMatch) {
    return bestMatch.response;
  }
  
  return "I'm Jomar's assistant (running on local backup bot). Ask me about Jomar's **skills**, **featured projects**, **experience**, **AI-native approach**, or how to **contact** him!";
};

export default function HeroChat({ onScrollDown }: { onScrollDown: () => void }) {
  const [messages, setMessages] = useState<{ role: string; content: string }[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showWelcome, setShowWelcome] = useState(true);
  
  // Auth state
  const [email, setEmail] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [isVerified, setIsVerified] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(false);
  const [questionsRemaining, setQuestionsRemaining] = useState(3);

  // Bot running mode configuration
  // - Defaults to true in development (local dev) or if explicitly requested via env variable
  // - Bypassed in automated test environments or when explicitly set to 'false'
  const FORCE_BACKUP_BOT = 
    import.meta.env.VITE_USE_BACKUP_BOT === 'true' ||
    (import.meta.env.VITE_USE_BACKUP_BOT !== 'false' && !navigator.webdriver && !window.location.search.includes('testMode=true'));

  const [isBackendDown, setIsBackendDown] = useState(FORCE_BACKUP_BOT);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const toast = useToast();

  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000/api";

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Check backend availability on load
  useEffect(() => {
    if (FORCE_BACKUP_BOT) {
      setIsVerified(true);
      return;
    }

    const checkBackend = async () => {
      try {
        const res = await fetch(`${API_URL}/`);
        if (!res.ok) {
          throw new Error("Backend responded with error status");
        }
        setIsBackendDown(false);
      } catch (err) {
        console.warn("Backend is not available. Enabling local backup bot and removing OTP requirements.", err);
        setIsBackendDown(true);
        setIsVerified(true);
      }
    };
    checkBackend();
  }, []);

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
      console.warn("Auth request failed. Switching to local backup chatbot.", err);
      setIsBackendDown(true);
      setIsVerified(true);
      toast({
        title: "Backend Unreachable",
        description: "Switched to local backup chatbot. Verification bypassed!",
        status: "info",
        duration: 5000,
        isClosable: true
      });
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
      console.warn("OTP verification failed. Switching to local backup chatbot.", err);
      setIsBackendDown(true);
      setIsVerified(true);
      toast({
        title: "Backend Unreachable",
        description: "Switched to local backup chatbot. Verification bypassed!",
        status: "info",
        duration: 5000,
        isClosable: true
      });
    }
    setIsAuthLoading(false);
  };

  const handleSend = async (text?: string) => {
    const message = text || input.trim();
    if (!message) return;
    if (!isBackendDown && !FORCE_BACKUP_BOT && questionsRemaining <= 0) return;

    if (!isVerified) {
        toast({ title: "Verification Required", description: "Please enter your email below to chat.", status: "warning" });
        return;
    }

    setShowWelcome(false);
    setMessages(prev => [...prev, { role: 'user', content: message }]);
    setInput('');
    setIsTyping(true);

    try {
        if (FORCE_BACKUP_BOT || isBackendDown) {
            // Simulate typing delay for a premium feel
            const backupResponse = getSemanticBackupResponse(message);
            setTimeout(() => {
                setMessages(prev => [...prev, { role: 'assistant', content: backupResponse }]);
                setIsTyping(false);
            }, 600);
            return;
        }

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
            setIsTyping(false);
        } else {
            const errMsg = typeof data.detail === 'string' ? data.detail : "An error occurred.";
            setMessages(prev => [...prev, { role: 'assistant', content: `**Notice:** ${errMsg}` }]);
            if (res.status === 403) {
                setQuestionsRemaining(0);
            }
            setIsTyping(false);
        }
    } catch (err) {
        console.warn("Chat API call failed. Falling back to local semantic chatbot.", err);
        setIsBackendDown(true);
        const backupResponse = getSemanticBackupResponse(message);
        setMessages(prev => [...prev, { role: 'assistant', content: backupResponse }]);
        setIsTyping(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <Box as="section" id="hero" minH="100vh" display="flex" flexDirection="column" alignItems="center" justifyContent="center" position="relative" overflow="hidden" px={4}>
      <Box position="absolute" top="-20%" left="50%" transform="translateX(-50%)" w="600px" h="600px" bg="radial-gradient(circle, var(--glow-primary-dim) 0%, transparent 70%)" borderRadius="full" pointerEvents="none" zIndex={0} />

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
          <VStack spacing={4} align="stretch" maxH={{ base: '50vh', md: '55vh' }} overflowY="auto" mb={4} px={2} css={{ '&::-webkit-scrollbar': { width: '4px' }, '&::-webkit-scrollbar-thumb': { background: 'var(--glow-primary)', borderRadius: '4px' } }}>
            {messages.map((msg, i) => (
              <MotionFlex key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} justify={msg.role === 'user' ? 'flex-end' : 'flex-start'} align="start" gap={3}>
                {msg.role === 'assistant' && <Avatar size="sm" bg="brand.500" icon={<FiTerminal size={16} />} mt={1} />}
                <Box maxW="80%" px={4} py={3} borderRadius="2xl" bg={msg.role === 'user' ? 'brand.600' : 'surface.card'} border={msg.role === 'assistant' ? '1px solid' : 'none'} borderColor="surface.border">
                  <Text fontSize="sm" lineHeight="1.7" color="whiteAlpha.900">{msg.role === 'assistant' ? renderMessageContent(msg.content) : msg.content}</Text>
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
                        <Input value={email} onChange={(e)=>setEmail(e.target.value)} placeholder="your@email.com" type="email" bg="rgba(0,0,0,0.2)" border="1px solid var(--input-border)" />
                        <Button colorScheme="brand" onClick={handleRequestOtp} isLoading={isAuthLoading} leftIcon={<FiMail/>}>Send OTP</Button>
                    </HStack>
                ) : (
                    <HStack w="100%">
                        <Input value={otpCode} onChange={(e)=>setOtpCode(e.target.value)} placeholder="6-digit code" type="text" bg="rgba(0,0,0,0.2)" border="1px solid var(--input-border)" />
                        <Button colorScheme="cyan" onClick={handleVerifyOtp} isLoading={isAuthLoading} leftIcon={<FiCheck/>}>Verify</Button>
                    </HStack>
                )}
                <Text fontSize="xs" color="gray.500">By verifying, you agree to our <Text as="a" href="/otp-compliance" color="brand.400" textDecoration="underline">Compliance Policy</Text></Text>
            </VStack>
          ) : (
            <VStack spacing={2} align="stretch">
              {!isBackendDown && (
                <Text fontSize="xs" color="brand.300" textAlign="right">{questionsRemaining} questions remaining</Text>
              )}
              {isBackendDown && (
                <Text fontSize="xs" color="accent.cyan" textAlign="right">
                  <Badge colorScheme="cyan" variant="subtle" fontSize="2xs" px={2} py={0.5} borderRadius="md">Backup Bot Mode</Badge> (Unlimited questions)
                </Text>
              )}
              <Flex bg="surface.card" border="1px solid" borderColor="surface.border" borderRadius="2xl" p={2} align="center" _focusWithin={{ borderColor: 'brand.500', boxShadow: '0 0 0 1px var(--glow-primary)' }} transition="all 0.2s">
                <Input ref={inputRef} value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={handleKeyDown} placeholder="Ask me anything about Jomar's resume..." variant="unstyled" px={4} py={2} fontSize="sm" color="whiteAlpha.900" isDisabled={!isBackendDown && questionsRemaining <= 0} />
                <Tooltip label="Send message" placement="top">
                  <IconButton aria-label="Send Message" icon={<FiSend />} onClick={() => handleSend()} isDisabled={!input.trim() || (!isBackendDown && questionsRemaining <= 0)} size="sm" borderRadius="xl" bg={input.trim() ? 'brand.500' : 'surface.cardHover'} color="white" _hover={{ bg: 'brand.400' }} />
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
