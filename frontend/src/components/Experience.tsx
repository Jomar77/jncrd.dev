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
    period: '2024 – Present',
    company: 'Briscoe Group Limited',
    role: 'Sales Assistant',
    points: [
      'Managed 10+ inbound customer calls regarding order status and technical inquiries, ensuring timely resolution.',
      'Navigated complex store inventory and 1000+ products using SAP Weaver to provide accurate stock information and process customer requests.',
      'Acted as a technical point of contact for customers using digital kiosks for online order processing.',
    ],
  },
  {
    period: '2023 – Present',
    company: 'Southern Institute of Technology',
    role: 'Casual Library Staff',
    points: [
      'Resolved 90% of student and staff hardware and software issues.',
      'Managed database queries and catalogued over 5,000 library materials using specialized library software.',
    ],
  },
  {
    period: '2023',
    company: 'Electoral Commission',
    role: 'Vote Counter',
    points: [
      'Manually counted thousands of votes ensuring accuracy in ballot tallying.',
      'Recorded and verified election results for multiple suburbs.',
    ],
  },
  {
    period: '2022',
    company: 'Nama Microgreens',
    role: 'Research and Development Intern',
    points: [
      'Conducted SWOT Analysis, Porter\'s Five Forces analysis, and competitor product research, compiling detailed documentation.',
      'Developed a Smart Event Booking System: Led a full-stack development team, managing deployment and user support logic.',
    ],
  },
  {
    period: '2021 – 2022',
    company: 'Invercargill Working Men\'s Club',
    role: 'Function Assistant',
    points: [
      'Arranged and set up venues for various functions, ensuring all equipment and materials were prepared and in place.',
      'Dedicated to providing exceptional service to attendees, addressing inquiries, and resolving issues promptly and courteously.',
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
