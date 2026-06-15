import { Box, Container, Flex, Text, HStack, Heading } from '@chakra-ui/react';
import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';
import {
  SiSharp,
  SiDotnet,
  SiReact,
  SiJavascript,
  SiHtml5,
  SiCss,
  SiTypescript,
  SiPostgresql,
  SiGit,
  SiDocker,
  SiPython,
  SiCisco,
} from 'react-icons/si';
import { FiCloud, FiDatabase } from 'react-icons/fi';

const MotionBox = motion(Box);

const techItems = [
  { icon: SiSharp, name: 'C#', color: '#68217A' },
  { icon: SiDotnet, name: '.NET', color: '#512BD4' },
  { icon: FiCloud, name: 'Azure', color: '#0089D6' },
  { icon: FiCloud, name: 'Azure DevOps', color: '#0078D7' },
  { icon: SiReact, name: 'React', color: '#61DAFB' },
  { icon: SiTypescript, name: 'TypeScript', color: '#3178C6' },
  { icon: SiJavascript, name: 'JavaScript', color: '#F7DF1E' },
  { icon: SiHtml5, name: 'HTML5', color: '#E34F26' },
  { icon: SiCss, name: 'CSS3', color: '#1572B6' },
  { icon: SiPostgresql, name: 'PostgreSQL', color: '#4169E1' },
  { icon: FiDatabase, name: 'SQL Server', color: '#CC292B' },
  { icon: SiPython, name: 'Python', color: '#3776AB' },
  { icon: SiGit, name: 'Git', color: '#F05032' },
  { icon: SiDocker, name: 'Docker', color: '#2496ED' },
  { icon: SiCisco, name: 'Cisco', color: '#115B8C' },
];

function MarqueeRow({ items, reverse = false }) {
  const doubled = [...items, ...items];

  return (
    <Box overflow="hidden" py={3}>
      <Flex
        className="marquee-track"
        style={{
          animationDirection: reverse ? 'reverse' : 'normal',
        }}
        gap={4}
        w="max-content"
      >
        {doubled.map((item, i) => (
          <Flex
            key={`${item.name}-${i}`}
            align="center"
            gap={3}
            px={5}
            py={3}
            bg="surface.card"
            border="1px solid"
            borderColor="surface.border"
            borderRadius="xl"
            flexShrink={0}
            _hover={{
              borderColor: item.color,
              bg: 'surface.cardHover',
            }}
            transition="all 0.2s"
          >
            <Box as={item.icon} size="22px" color={item.color} />
            <Text fontSize="sm" fontWeight="600" color="whiteAlpha.800">
              {item.name}
            </Text>
          </Flex>
        ))}
      </Flex>
    </Box>
  );
}

export default function TechStack() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-80px' });

  const firstHalf = techItems.slice(0, 8);
  const secondHalf = techItems.slice(8);

  return (
    <Box as="section" id="stack" py={{ base: 16, md: 24 }} ref={ref}>
      <Container maxW="container.xl" mb={6}>
        <MotionBox
          initial={{ opacity: 0, x: -30 }}
          animate={isInView ? { opacity: 1, x: 0 } : {}}
          transition={{ duration: 0.6 }}
          mb={4}
        >
          <HStack spacing={3}>
            <Box w="40px" h="2px" bg="accent.green" />
            <Text
              fontSize="sm"
              fontWeight="600"
              letterSpacing="widest"
              textTransform="uppercase"
              color="accent.green"
            >
              Tech Stack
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
            lineHeight="1.1"
          >
            Tools I{' '}
            <Text as="span" color="accent.green">wield</Text>
          </Heading>
        </MotionBox>
      </Container>

      <MotionBox
        initial={{ opacity: 0 }}
        animate={isInView ? { opacity: 1 } : {}}
        transition={{ duration: 0.8, delay: 0.3 }}
      >
        <MarqueeRow items={firstHalf} />
        <MarqueeRow items={secondHalf} reverse />
      </MotionBox>
    </Box>
  );
}
