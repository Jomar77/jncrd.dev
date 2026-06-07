import {
  Box,
  Container,
  Flex,
  Heading,
  Text,
  VStack,
  HStack,
  Icon,
  Collapse,
  useDisclosure,
} from '@chakra-ui/react';
import { motion, useInView } from 'framer-motion';
import { useRef, useState } from 'react';
import { FiArrowDownRight, FiArrowUpRight } from 'react-icons/fi';

const MotionBox = motion(Box);

const experiences = [
  {
    period: '2023 – Present',
    company: 'Back9 Creative',
    role: 'Full Stack Software Developer',
    points: [
      'Developed and maintained websites including landing pages, e-commerce sites, and complex integration platforms with responsive designs.',
      'Integrated custom software with third-party APIs — OpenAI, Payment Gateways, Adobe PDF, Sharpspring, AWS Storage, and TradeMe API.',
      'Part of the development team building a custom Transport Management System, streamlining operations, tracking jobs, managing trips, and ensuring compliance.',
      'Built a custom fundraising platform for clubs and schools across New Zealand.',
      'Leveraged AI tools and prompt engineering to accelerate development workflows and improve code quality.',
    ],
  },
  {
    period: '2021 – 2023',
    company: 'Freelance',
    role: 'Website & Android Developer',
    points: [
      'Built custom CMS solutions enabling clients to manage content efficiently.',
      'Developed various websites from simple pages to complex platforms with API integrations.',
      'Built native Android apps using Java, optimized for performance, security, and scalability.',
      'Used modern frameworks — React, Vue.js, Laravel, and WordPress — to deliver fast, responsive experiences.',
      'Implemented e-commerce solutions with secure payment gateways and inventory management.',
    ],
  },
  {
    period: '2022',
    company: 'President Model United Nations',
    role: 'Website Developer',
    points: [
      'Designed and implemented an improved UI/UX for the event registration portal.',
      'Streamlined database architecture for enhanced storage efficiency and faster data retrieval.',
      'Handled concurrent users during peak traffic periods without downtime.',
    ],
  },
];

function ExperienceItem({ exp, index, isInView }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <MotionBox
      initial={{ opacity: 0, y: 30 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5, delay: 0.2 + index * 0.1 }}
      borderBottom="1px solid"
      borderColor="surface.border"
      py={6}
      cursor="pointer"
      onClick={() => setIsOpen(!isOpen)}
      role="button"
      tabIndex={0}
      _hover={{ bg: 'rgba(124,58,237,0.03)' }}
      transition_css="background 0.3s"
    >
      <Text
        fontSize="lg"
        fontWeight="300"
        color="whiteAlpha.500"
        mb={1}
      >
        {exp.period}
      </Text>
      <Flex justify="space-between" align="center">
        <Heading
          as="h3"
          fontSize={{ base: 'xl', md: '2xl' }}
          fontWeight="600"
          color="whiteAlpha.900"
        >
          {exp.company}
          <Text as="span" color="brand.300" fontWeight="500"> — </Text>
          <Text as="span" color="whiteAlpha.700" fontWeight="400" fontSize={{ base: 'lg', md: 'xl' }}>
            {exp.role}
          </Text>
        </Heading>
        <Box
          w="40px"
          h="40px"
          borderRadius="full"
          border="1px solid"
          borderColor="surface.borderLight"
          display="flex"
          alignItems="center"
          justifyContent="center"
          flexShrink={0}
          ml={4}
          transform={isOpen ? 'rotate(180deg)' : 'none'}
          transition="transform 0.3s"
        >
          <Icon
            as={isOpen ? FiArrowUpRight : FiArrowDownRight}
            color="whiteAlpha.600"
          />
        </Box>
      </Flex>

      <Collapse in={isOpen} animateOpacity>
        <VStack align="start" mt={4} spacing={2} pl={2}>
          {exp.points.map((point, i) => (
            <HStack key={i} align="start" spacing={3}>
              <Box w="6px" h="6px" borderRadius="full" bg="brand.400" mt={2} flexShrink={0} />
              <Text fontSize="sm" color="whiteAlpha.700" lineHeight="1.7">
                {point}
              </Text>
            </HStack>
          ))}
        </VStack>
      </Collapse>
    </MotionBox>
  );
}

export default function Experience() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-100px' });

  return (
    <Box as="section" id="experience" py={{ base: 20, md: 28 }}>
      <Container maxW="container.xl" ref={ref}>
        {/* Section label */}
        <MotionBox
          initial={{ opacity: 0, x: -30 }}
          animate={isInView ? { opacity: 1, x: 0 } : {}}
          transition={{ duration: 0.6 }}
          mb={4}
        >
          <HStack spacing={3}>
            <Box w="40px" h="2px" bg="accent.cyan" />
            <Text
              fontSize="sm"
              fontWeight="600"
              letterSpacing="widest"
              textTransform="uppercase"
              color="accent.cyan"
            >
              Experience
            </Text>
          </HStack>
        </MotionBox>

        <MotionBox
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.1 }}
        >
          <Heading
            as="h2"
            fontSize={{ base: '3xl', md: '5xl' }}
            fontWeight="800"
            mb={10}
            lineHeight="1.1"
          >
            Where I've{' '}
            <Text as="span" color="accent.cyan">built</Text>
          </Heading>
        </MotionBox>

        <VStack align="stretch" spacing={0}>
          {experiences.map((exp, i) => (
            <ExperienceItem
              key={exp.company + exp.period}
              exp={exp}
              index={i}
              isInView={isInView}
            />
          ))}
        </VStack>
      </Container>
    </Box>
  );
}
