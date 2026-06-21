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
  Button,
} from '@chakra-ui/react';
import { motion, useInView } from 'framer-motion';
import { useRef, useState } from 'react';
import { FiArrowDownRight, FiArrowUpRight, FiDownload } from 'react-icons/fi';

const MotionBox = motion(Box);

const experiences = [
  {
    period: '2022 – 2023',
    company: 'Freelance & Academic Projects',
    role: 'Full-Stack Developer',
    points: [
      'Delivered a client portfolio website (Poet Travelling) with a customized User Manual, achieving an 80% adoption rate and reducing client support inquiries by 20%.',
      'Built a Python-based automation system to manage social media streak maintenance tasks, reducing manual effort by 60%.',
      'Designed and simulated a secure enterprise network in Cisco Packet Tracer, implementing VLANs, IPSec tunnels, and IP filtering for a university capstone project.',
    ],
  },
  {
    period: '2021 – 2022',
    company: 'Self-Directed Learning',
    role: 'ML & Data Engineering',
    points: [
      'Developed and deployed a deep learning digit-recognition model using TensorFlow and Keras (CNN architecture on MNIST dataset).',
      'Built a regression-based house price predictor trained on 1,000+ real estate listings, deployed to a public inference endpoint.',
      'Engineered an NLP text summarization pipeline using BERT and TF-IDF architectures to generate concise summaries from large documents.',
    ],
  },
  {
    period: '2023 – Present',
    company: 'Southern Institute of Technology',
    role: 'Support Engineer',
    points: [
      'Resolved 90% of student and staff hardware and software issues, providing technical troubleshooting and system resolution.',
      'Managed database queries and catalogued over 5,000 materials using specialized database software.',
      'Supported campus-wide users with network access, software installations, and hardware setups.',
    ],
  },
];

function ExperienceItem({ exp, index, isInView }) {
  const [isOpen, setIsOpen] = useState(true); // Keep it open by default since there's only one job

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
      _hover={{ bg: 'var(--glow-primary-dim)' }}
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

        <VStack align="stretch" spacing={8}>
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

          <MotionBox
            initial={{ opacity: 0, y: 20 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.5, delay: 0.3 }}
            alignSelf="start"
          >
            <Button
              as="a"
              href="/resume.pdf"
              download="Jomar_Resume.pdf"
              leftIcon={<FiDownload />}
              colorScheme="cyan"
              variant="outline"
              size="lg"
              borderRadius="xl"
              _hover={{
                bg: 'rgba(143, 169, 176, 0.15)',
                borderColor: 'accent.cyan',
                transform: 'translateY(-2px)',
              }}
              transition="all 0.2s"
            >
              Download Full Resume (PDF)
            </Button>
          </MotionBox>
        </VStack>
      </Container>
    </Box>
  );
}
