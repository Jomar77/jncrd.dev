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
    title: 'Retail Restock Agent',
    description:
      'Architected an event-driven architecture (EDA) to process real-time inventory updates by integrating SMS webhooks with a centralized, stateless cloud backend.',
    tags: ['Event-Driven Architecture', 'SMS Webhooks', 'Cloud Backend', 'C# / .NET'],
    accent: 'brand.400',
    gradient: 'linear-gradient(135deg, rgba(124,58,237,0.2), rgba(34,211,238,0.1))',
    githubUrl: 'https://github.com/Jomar77',
  },
  {
    title: 'Python Automation',
    description:
      'Developed Python scripts to automate social media engagement tasks (TikTok streak automation) to maintain 100% streak on user\'s end, decreasing manual tasks by 60%.',
    tags: ['Python', 'Automation', 'Streak Sync'],
    accent: 'accent.cyan',
    gradient: 'linear-gradient(135deg, rgba(34,211,238,0.2), rgba(52,211,153,0.1))',
    githubUrl: 'https://github.com/Jomar77',
  },
  {
    title: 'Client Portfolio & User Manual',
    description:
      'Designed and developed a client portfolio including a customized User Manual (Poet Travelling) that yielded an 80% use rate and reduced inquiries by 20%.',
    tags: ['Technical Documentation', 'User Manual', 'Web Design'],
    accent: 'accent.green',
    gradient: 'linear-gradient(135deg, rgba(52,211,153,0.2), rgba(251,146,60,0.1))',
    githubUrl: 'https://github.com/Jomar77',
  },
  {
    title: 'Enterprise Network Security & Design',
    description:
      'Simulated a secure corporate environment in Cisco Packet Tracer, implementing VLANs, IPSec tunnels, and IP filtering to secure traffic and optimize routing.',
    tags: ['Cisco Packet Tracer', 'VLANs', 'IPSec', 'Security'],
    accent: 'accent.orange',
    gradient: 'linear-gradient(135deg, rgba(251,146,60,0.2), rgba(244,114,182,0.1))',
    githubUrl: 'https://github.com/Jomar77',
  },
  {
    title: 'Handwritten Number Recognition',
    description:
      'Developed and deployed a deep learning model using TensorFlow and Keras to classify handwritten digits from the MNIST dataset using CNNs.',
    tags: ['TensorFlow', 'Keras', 'CNNs', 'Python'],
    accent: 'accent.pink',
    gradient: 'linear-gradient(135deg, rgba(244,114,182,0.2), rgba(124,58,237,0.1))',
    githubUrl: 'https://github.com/Jomar77',
  },
  {
    title: 'Tunisia House Price Predictor',
    description:
      'Created and deployed a regression-based machine learning model leveraging a dataset of 1,000+ listings to predict property prices in Tunisia.',
    tags: ['Machine Learning', 'Regression', 'Python'],
    accent: 'brand.300',
    gradient: 'linear-gradient(135deg, rgba(139,92,246,0.2), rgba(34,211,238,0.1))',
    githubUrl: 'https://github.com/Jomar77',
  },
  {
    title: 'Text Summarization Tool',
    description:
      'Engineered a Python-based NLP text summarization tool utilizing BERT and TF-IDF architectures to generate concise summaries from large documents.',
    tags: ['Python', 'BERT', 'TF-IDF', 'NLP'],
    accent: 'brand.400',
    gradient: 'linear-gradient(135deg, rgba(124,58,237,0.2), rgba(52,211,153,0.1))',
    githubUrl: 'https://github.com/Jomar77',
  },
];

export default function Projects() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-80px' });

  return (
    <Box as="section" id="projects" py={{ base: 20, md: 28 }} position="relative" overflow="hidden">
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
              role="group"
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

              <Box p={6} position="relative">
                {/* GitHub external link — visible on card hover */}
                {project.githubUrl && (
                  <Box
                    as="a"
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e: React.MouseEvent) => e.stopPropagation()}
                    position="absolute"
                    top={4}
                    right={4}
                    opacity={0}
                    _groupHover={{ opacity: 1 }}
                    transition="opacity 0.2s"
                    color="whiteAlpha.600"
                    _hover={{ color: 'brand.400' }}
                  >
                    <FiExternalLink size={16} />
                  </Box>
                )}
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
