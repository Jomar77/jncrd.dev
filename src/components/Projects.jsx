import {
  Box,
  Container,
  Heading,
  Text,
  SimpleGrid,
  VStack,
  HStack,
  Tag,
  Flex,
  LinkBox,
  LinkOverlay,
} from '@chakra-ui/react';
import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';
import { FiExternalLink, FiGithub } from 'react-icons/fi';

const MotionBox = motion(Box);

const projects = [
  {
    title: 'AI Business Blueprint',
    description:
      'Architected an AI-powered business plan creation platform with CMS integration and advanced Stripe payment workflows, enabling automated onboarding and monetization.',
    tags: ['OpenAI', 'React', 'Stripe Connect', 'Laravel'],
    accent: 'brand.400',
    gradient: 'linear-gradient(135deg, rgba(124,58,237,0.2), rgba(34,211,238,0.1))',
  },
  {
    title: 'Transport Management System',
    description:
      'Custom TMS designed to streamline operations — tracking jobs, managing trips, ensuring health & safety compliance, and handling inductions. Reduced operational costs significantly.',
    tags: ['C# / .NET', 'SQL', 'Azure', 'React Native'],
    accent: 'accent.cyan',
    gradient: 'linear-gradient(135deg, rgba(34,211,238,0.2), rgba(52,211,153,0.1))',
  },
  {
    title: 'Fundraising Platform',
    description:
      'Built a custom fundraising platform for clubs and schools across NZ, enabling secure donations, campaign management, and streamlined user engagement.',
    tags: ['React', 'Stripe', 'Laravel', 'MySQL'],
    accent: 'accent.green',
    gradient: 'linear-gradient(135deg, rgba(52,211,153,0.2), rgba(251,146,60,0.1))',
  },
  {
    title: 'E-Commerce Platform',
    description:
      'Engineered a scalable e-commerce platform with third-party stock management integration, ensuring accurate inventory sync and efficient order processing.',
    tags: ['Vue.js', 'TradeMe API', 'WordPress', 'PHP'],
    accent: 'accent.orange',
    gradient: 'linear-gradient(135deg, rgba(251,146,60,0.2), rgba(244,114,182,0.1))',
  },
  {
    title: 'Mobile Learning Platform',
    description:
      'Developed a mobile learning platform delivering on-demand educational video content with integrated content management and scalable backend systems.',
    tags: ['React Native', 'Node.js', 'Firebase', 'Video API'],
    accent: 'accent.pink',
    gradient: 'linear-gradient(135deg, rgba(244,114,182,0.2), rgba(124,58,237,0.1))',
  },
  {
    title: 'Marketplace Integration Hub',
    description:
      'Business website integrated with TradeMe and FarmTrader marketplaces, automating product synchronization and expanding digital sales channels.',
    tags: ['Laravel', 'API Integration', 'MySQL', 'Cron Jobs'],
    accent: 'brand.300',
    gradient: 'linear-gradient(135deg, rgba(139,92,246,0.2), rgba(34,211,238,0.1))',
  },
];

export default function Projects() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-80px' });

  return (
    <Box as="section" id="projects" py={{ base: 20, md: 28 }} position="relative">
      {/* Decorative gradient */}
      <Box
        position="absolute"
        bottom="5%"
        left="-10%"
        w="500px"
        h="500px"
        bg="radial-gradient(circle, rgba(244,114,182,0.06) 0%, transparent 70%)"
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
            <Box w="40px" h="2px" bg="accent.pink" />
            <Text
              fontSize="sm"
              fontWeight="600"
              letterSpacing="widest"
              textTransform="uppercase"
              color="accent.pink"
            >
              Projects
            </Text>
          </HStack>
        </MotionBox>

        <Flex justify="space-between" align="end" mb={10}>
          <MotionBox
            initial={{ opacity: 0, y: 20 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            <Heading
              as="h2"
              fontSize={{ base: '3xl', md: '5xl' }}
              fontWeight="800"
              lineHeight="1.1"
            >
              Featured{' '}
              <Text as="span" color="accent.pink">work</Text>
            </Heading>
          </MotionBox>
        </Flex>

        <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} spacing={4}>
          {projects.map((project, i) => (
            <MotionBox
              key={project.title}
              initial={{ opacity: 0, y: 30 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: 0.2 + i * 0.08 }}
              bg="surface.card"
              border="1px solid"
              borderColor="surface.border"
              borderRadius="2xl"
              overflow="hidden"
              _hover={{
                borderColor: project.accent,
                transform: 'translateY(-6px)',
                boxShadow: `0 20px 40px rgba(0,0,0,0.3)`,
              }}
              transition_css="all 0.3s ease"
              cursor="pointer"
              position="relative"
            >
              {/* Top accent gradient bar */}
              <Box h="3px" bg={project.gradient} />

              <Box p={6}>
                {/* Title with accent dot */}
                <HStack mb={3} spacing={3}>
                  <Box w="10px" h="30px" bg={project.accent} borderRadius="sm" />
                  <Heading as="h3" fontSize="xl" fontWeight="700" color="whiteAlpha.900">
                    {project.title}
                  </Heading>
                </HStack>

                <Text
                  fontSize="sm"
                  color="whiteAlpha.600"
                  lineHeight="1.7"
                  mb={5}
                >
                  {project.description}
                </Text>

                <Flex wrap="wrap" gap={2}>
                  {project.tags.map((tag) => (
                    <Tag
                      key={tag}
                      size="sm"
                      bg="whiteAlpha.100"
                      color="whiteAlpha.700"
                      borderRadius="full"
                      px={3}
                      fontWeight="500"
                    >
                      {tag}
                    </Tag>
                  ))}
                </Flex>
              </Box>
            </MotionBox>
          ))}
        </SimpleGrid>
      </Container>
    </Box>
  );
}
