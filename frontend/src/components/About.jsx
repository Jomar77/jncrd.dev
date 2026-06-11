import {
  Box,
  Container,
  Flex,
  Heading,
  Text,
  VStack,
  HStack,
  SimpleGrid,
  Tag,
  Image,
} from '@chakra-ui/react';
import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';
import { FiCpu, FiCloud, FiCode, FiDatabase } from 'react-icons/fi';

const MotionBox = motion(Box);
const MotionHeading = motion(Heading);

const values = [
  { icon: FiCpu, label: 'AI-Native Development', color: 'brand.400' },
  { icon: FiCode, label: 'Clean Architecture', color: 'accent.cyan' },
  { icon: FiCloud, label: 'Cloud-First Thinking', color: 'accent.green' },
  { icon: FiDatabase, label: 'Data-Driven Solutions', color: 'accent.pink' },
];

const highlights = [
  'C# / .NET',
  'Azure Cloud',
  'React / Next.js',
  'SQL / Relational DB',
  'AI Integration',
  'Agile / Scrum',
];

export default function About() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-100px' });

  return (
    <Box as="section" id="about" py={{ base: 20, md: 28 }} position="relative">
      {/* Decorative gradient */}
      <Box
        position="absolute"
        top="10%"
        right="-10%"
        w="400px"
        h="400px"
        bg="radial-gradient(circle, rgba(34,211,238,0.08) 0%, transparent 70%)"
        borderRadius="full"
        pointerEvents="none"
      />

      <Container maxW="container.xl" ref={ref}>
        {/* Section label */}
        <MotionBox
          initial={{ opacity: 0, x: -30 }}
          animate={isInView ? { opacity: 1, x: 0 } : {}}
          transition={{ duration: 0.6 }}
          mb={4}
        >
          <HStack spacing={3}>
            <Box w="40px" h="2px" bg="brand.400" />
            <Text
              fontSize="sm"
              fontWeight="600"
              letterSpacing="widest"
              textTransform="uppercase"
              color="brand.300"
            >
              About Me
            </Text>
          </HStack>
        </MotionBox>

        {/* Main heading */}
        <MotionHeading
          as="h2"
          fontSize={{ base: '3xl', md: '5xl', lg: '6xl' }}
          fontWeight="800"
          lineHeight="1.1"
          mb={8}
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7, delay: 0.1 }}
        >
          <Text as="span" color="whiteAlpha.900">Software Engineer.</Text>
          <br />
          <Text as="span" className="gradient-text">AI-First Builder.</Text>
        </MotionHeading>

        {/* Description */}
        <Flex
          direction={{ base: 'column', lg: 'row' }}
          gap={{ base: 10, lg: 16 }}
          align="flex-start"
        >
          <MotionBox
            flex="1"
            initial={{ opacity: 0, y: 20 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <Text
              fontSize={{ base: 'md', md: 'lg' }}
              color="whiteAlpha.800"
              lineHeight="1.8"
              mb={6}
            >
              Software Engineer with commercial and academic experience developing robust 
              platforms utilizing C#, .NET, and relational SQL. Adept at designing intuitive 
              user interfaces employing HTML, CSS, and JavaScript to streamline workflows and 
              improve data accessibility.
            </Text>
            <Text
              fontSize={{ base: 'md', md: 'lg' }}
              color="whiteAlpha.800"
              lineHeight="1.8"
              mb={6}
            >
              Capable of deploying highly available cloud architectures via Azure and dedicated 
              to continuous improvement within agile technical teams. What sets me apart is my 
              <Text as="span" color="brand.300" fontWeight="600"> AI-native approach</Text> — 
              I leverage AI at every stage, from design and development to testing and deployment, 
              making every workflow faster, smarter, and more efficient.
            </Text>

            {/* Highlight tags */}
            <Flex wrap="wrap" gap={2}>
              {highlights.map((tag, i) => (
                <MotionBox
                  key={tag}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={isInView ? { opacity: 1, scale: 1 } : {}}
                  transition={{ duration: 0.4, delay: 0.4 + i * 0.05 }}
                >
                  <Tag
                    size="lg"
                    bg="surface.card"
                    color="whiteAlpha.800"
                    border="1px solid"
                    borderColor="surface.border"
                    borderRadius="full"
                    px={4}
                    py={2}
                    fontWeight="500"
                  >
                    {tag}
                  </Tag>
                </MotionBox>
              ))}
            </Flex>
          </MotionBox>

          {/* Values grid */}
          <MotionBox
            flex="1"
            initial={{ opacity: 0, y: 20 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.3 }}
          >
            <SimpleGrid columns={2} spacing={4}>
              {values.map((v, i) => (
                <MotionBox
                  key={v.label}
                  initial={{ opacity: 0, y: 20 }}
                  animate={isInView ? { opacity: 1, y: 0 } : {}}
                  transition={{ duration: 0.5, delay: 0.4 + i * 0.1 }}
                  p={6}
                  bg="surface.card"
                  border="1px solid"
                  borderColor="surface.border"
                  borderRadius="2xl"
                  _hover={{
                    borderColor: v.color,
                    transform: 'translateY(-4px)',
                    bg: 'surface.cardHover',
                  }}
                  transition_css="all 0.3s"
                  cursor="default"
                >
                  <Box mb={3} color={v.color}>
                    <v.icon size={28} />
                  </Box>
                  <Text fontSize="sm" fontWeight="600" color="whiteAlpha.900">
                    {v.label}
                  </Text>
                </MotionBox>
              ))}
            </SimpleGrid>
          </MotionBox>
        </Flex>
      </Container>
    </Box>
  );
}
