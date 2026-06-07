import { useState, useRef, useEffect } from 'react';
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
  useColorModeValue,
  Badge,
  Tooltip,
} from '@chakra-ui/react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiSend, FiArrowDown, FiTerminal } from 'react-icons/fi';

const MotionBox = motion(Box);
const MotionFlex = motion(Flex);
const MotionText = motion(Text);

// Pre-scripted intelligent responses based on keyword matching
const responses = {
  greetings: {
    keywords: ['hi', 'hello', 'hey', 'sup', 'what\'s up', 'howdy', 'greetings'],
    reply: "Hey there! 👋 I'm Jomar's AI portfolio assistant. I can tell you about his skills, projects, experience, or anything else. What would you like to know?",
  },
  skills: {
    keywords: ['skills', 'tech', 'technology', 'stack', 'languages', 'tools', 'what can you do', 'what do you know'],
    reply: "Jomar is a full-stack engineer who bridges traditional software engineering with AI. His core stack includes **C#/.NET**, **Azure Cloud**, **SQL**, and modern front-end with **React**, **HTML/CSS/JS**. He also integrates AI tools and workflows into every project he builds — from prompt engineering to AI-powered automation. Scroll down to see his full tech stack! 🚀",
  },
  projects: {
    keywords: ['projects', 'work', 'portfolio', 'built', 'made', 'created', 'show me'],
    reply: "Jomar has worked on some exciting projects — from AI-powered business platforms to enterprise transport management systems, e-commerce solutions, and custom CMS integrations. Each one demonstrates his ability to deliver production-grade software. Scroll down to explore them! ⬇️",
  },
  experience: {
    keywords: ['experience', 'career', 'job', 'work history', 'background', 'where'],
    reply: "Jomar has commercial experience as a **Full Stack Developer** building web, mobile, and backend solutions. He's worked with cross-functional teams in agile environments, integrated third-party APIs (OpenAI, Stripe, Adobe), and deployed cloud architectures on **Azure**. He also has academic experience in software engineering. Want to know more? Keep scrolling! 📄",
  },
  ai: {
    keywords: ['ai', 'artificial intelligence', 'machine learning', 'ml', 'gpt', 'openai', 'prompt', 'ai native', 'gemini'],
    reply: "Great question! Jomar is **AI-native** — meaning AI isn't just a tool he uses, it's embedded in how he thinks and builds. From leveraging LLMs for code generation, to building AI-powered platforms for clients, to using AI assistants (like Gemini and Claude) in his daily workflow — he treats AI as a core multiplier for engineering productivity. This portfolio itself was built with AI. 🤖",
  },
  contact: {
    keywords: ['contact', 'email', 'reach', 'hire', 'connect', 'linkedin', 'github'],
    reply: "Want to get in touch? You can reach Jomar via the contact section at the bottom of this page, or connect with him on **LinkedIn** and **GitHub**. He's always open to interesting projects and collaborations! 📬",
  },
  about: {
    keywords: ['about', 'who', 'tell me about', 'yourself', 'jomar', 'introduce'],
    reply: "Jomar is a **Software Engineer** based in New Zealand with commercial and academic experience developing robust platforms. He's passionate about building intuitive user interfaces, designing scalable cloud architectures, and — most importantly — leveraging AI to supercharge every step of the development process. He thrives in agile teams and is dedicated to continuous improvement. 🌟",
  },
  education: {
    keywords: ['education', 'study', 'university', 'degree', 'learn', 'school', 'qualification'],
    reply: "Jomar has a strong academic foundation in software engineering, complemented by continuous self-directed learning in AI, cloud computing, and modern web frameworks. He believes in lifelong learning and regularly upskills through courses, certifications, and hands-on experimentation. 🎓",
  },
  default: {
    reply: "Interesting question! While I'm a pre-trained assistant with knowledge about Jomar's portfolio, I'd suggest scrolling down to explore his projects, skills, and experience in detail. Or try asking about his **skills**, **projects**, **experience**, or **AI** approach! 💡",
  },
};

function getResponse(input) {
  const lower = input.toLowerCase().trim();
  
  for (const [, value] of Object.entries(responses)) {
    if (value.keywords && value.keywords.some(k => lower.includes(k))) {
      return value.reply;
    }
  }
  
  return responses.default.reply;
}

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

const suggestedPrompts = [
  "Who is Jomar?",
  "What are your skills?",
  "Tell me about your AI approach",
  "Show me your projects",
];

export default function HeroChat({ onScrollDown }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showWelcome, setShowWelcome] = useState(true);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = (text) => {
    const message = text || input.trim();
    if (!message) return;

    setShowWelcome(false);
    setMessages(prev => [...prev, { role: 'user', content: message }]);
    setInput('');
    setIsTyping(true);

    // Simulate AI response delay
    setTimeout(() => {
      const reply = getResponse(message);
      setMessages(prev => [...prev, { role: 'assistant', content: reply }]);
      setIsTyping(false);
    }, 800 + Math.random() * 1200);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <Box
      as="section"
      id="hero"
      minH="100vh"
      display="flex"
      flexDirection="column"
      alignItems="center"
      justifyContent="center"
      position="relative"
      overflow="hidden"
      px={4}
    >
      {/* Ambient glow */}
      <Box
        position="absolute"
        top="-20%"
        left="50%"
        transform="translateX(-50%)"
        w="600px"
        h="600px"
        bg="radial-gradient(circle, rgba(124,58,237,0.15) 0%, transparent 70%)"
        borderRadius="full"
        pointerEvents="none"
        zIndex={0}
      />

      <Container maxW="container.md" position="relative" zIndex={1}>
        {/* Welcome state */}
        <AnimatePresence>
          {showWelcome && messages.length === 0 && (
            <MotionBox
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.6 }}
              textAlign="center"
              mb={8}
            >
              <HStack justify="center" mb={4}>
                <Box
                  p={3}
                  borderRadius="xl"
                  bg="brand.500"
                  className="glow-purple"
                >
                  <FiTerminal size={28} color="white" />
                </Box>
              </HStack>
              <Heading
                as="h1"
                fontSize={{ base: '2xl', md: '4xl', lg: '5xl' }}
                fontWeight="800"
                mb={3}
                lineHeight="1.1"
              >
                <Text as="span" className="gradient-text">
                  Hi, I'm Jomar.
                </Text>
              </Heading>
              <Text
                fontSize={{ base: 'md', md: 'lg' }}
                color="whiteAlpha.700"
                maxW="lg"
                mx="auto"
                mb={6}
                lineHeight="1.6"
              >
                AI-native Software Engineer crafting robust platforms with 
                C#/.NET, Azure, and modern web technologies. Ask me anything 
                or scroll to explore.
              </Text>

              {/* Suggested prompts */}
              <Flex wrap="wrap" justify="center" gap={2} mb={4}>
                {suggestedPrompts.map((prompt, i) => (
                  <MotionBox
                    key={i}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 + i * 0.1 }}
                  >
                    <Badge
                      as="button"
                      onClick={() => handleSend(prompt)}
                      px={4}
                      py={2}
                      borderRadius="full"
                      bg="surface.card"
                      color="whiteAlpha.800"
                      border="1px solid"
                      borderColor="surface.border"
                      cursor="pointer"
                      fontSize="sm"
                      fontWeight="500"
                      _hover={{
                        bg: 'surface.cardHover',
                        borderColor: 'brand.500',
                        color: 'white',
                        transform: 'translateY(-1px)',
                      }}
                      transition="all 0.2s"
                    >
                      {prompt}
                    </Badge>
                  </MotionBox>
                ))}
              </Flex>
            </MotionBox>
          )}
        </AnimatePresence>

        {/* Chat messages */}
        {messages.length > 0 && (
          <VStack
            spacing={4}
            align="stretch"
            maxH={{ base: '50vh', md: '55vh' }}
            overflowY="auto"
            mb={4}
            px={2}
            css={{
              '&::-webkit-scrollbar': { width: '4px' },
              '&::-webkit-scrollbar-thumb': {
                background: 'rgba(124,58,237,0.3)',
                borderRadius: '4px',
              },
            }}
          >
            {messages.map((msg, i) => (
              <MotionFlex
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                justify={msg.role === 'user' ? 'flex-end' : 'flex-start'}
                align="start"
                gap={3}
              >
                {msg.role === 'assistant' && (
                  <Avatar
                    size="sm"
                    bg="brand.500"
                    icon={<FiTerminal size={16} />}
                    mt={1}
                  />
                )}
                <Box
                  maxW="80%"
                  px={4}
                  py={3}
                  borderRadius="2xl"
                  bg={msg.role === 'user' ? 'brand.600' : 'surface.card'}
                  border={msg.role === 'assistant' ? '1px solid' : 'none'}
                  borderColor="surface.border"
                >
                  <Text fontSize="sm" lineHeight="1.7" color="whiteAlpha.900">
                    {msg.role === 'assistant' ? renderBold(msg.content) : msg.content}
                  </Text>
                </Box>
                {msg.role === 'user' && (
                  <Avatar
                    size="sm"
                    bg="accent.cyan"
                    name="You"
                    mt={1}
                  />
                )}
              </MotionFlex>
            ))}

            {/* Typing indicator */}
            <AnimatePresence>
              {isTyping && (
                <MotionFlex
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  align="center"
                  gap={3}
                >
                  <Avatar
                    size="sm"
                    bg="brand.500"
                    icon={<FiTerminal size={16} />}
                  />
                  <HStack
                    spacing={1}
                    px={4}
                    py={3}
                    borderRadius="2xl"
                    bg="surface.card"
                    border="1px solid"
                    borderColor="surface.border"
                  >
                    {[0, 1, 2].map((i) => (
                      <MotionBox
                        key={i}
                        w="6px"
                        h="6px"
                        borderRadius="full"
                        bg="brand.400"
                        animate={{ opacity: [0.3, 1, 0.3] }}
                        transition={{
                          duration: 1,
                          repeat: Infinity,
                          delay: i * 0.2,
                        }}
                      />
                    ))}
                  </HStack>
                </MotionFlex>
              )}
            </AnimatePresence>

            <div ref={messagesEndRef} />
          </VStack>
        )}

        {/* Input bar */}
        <MotionBox
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <Flex
            bg="surface.card"
            border="1px solid"
            borderColor="surface.border"
            borderRadius="2xl"
            p={2}
            align="center"
            _focusWithin={{
              borderColor: 'brand.500',
              boxShadow: '0 0 0 1px rgba(124,58,237,0.5)',
            }}
            transition="all 0.2s"
          >
            <Input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask me about Jomar's skills, projects, or experience..."
              variant="unstyled"
              px={4}
              py={2}
              fontSize="sm"
              color="whiteAlpha.900"
              _placeholder={{ color: 'whiteAlpha.400' }}
            />
            <Tooltip label="Send message" placement="top">
              <IconButton
                icon={<FiSend />}
                onClick={() => handleSend()}
                isDisabled={!input.trim()}
                size="sm"
                borderRadius="xl"
                bg={input.trim() ? 'brand.500' : 'surface.cardHover'}
                color="white"
                _hover={{ bg: 'brand.400' }}
                aria-label="Send message"
              />
            </Tooltip>
          </Flex>
        </MotionBox>

        {/* Scroll indicator */}
        <MotionBox
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5 }}
          textAlign="center"
          mt={8}
        >
          <VStack
            as="button"
            onClick={onScrollDown}
            spacing={1}
            color="whiteAlpha.400"
            _hover={{ color: 'brand.300' }}
            transition="all 0.3s"
            cursor="pointer"
          >
            <Text fontSize="xs" fontWeight="500" letterSpacing="wider" textTransform="uppercase">
              Scroll to explore
            </Text>
            <MotionBox
              animate={{ y: [0, 6, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              <FiArrowDown size={18} />
            </MotionBox>
          </VStack>
        </MotionBox>
      </Container>
    </Box>
  );
}
