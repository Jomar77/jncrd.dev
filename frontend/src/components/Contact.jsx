import {
  Box,
  Container,
  Flex,
  Heading,
  Text,
  VStack,
  HStack,
  Icon,
  Link,
  Divider,
  SimpleGrid,
} from '@chakra-ui/react';
import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';
import {
  FiGithub,
  FiLinkedin,
  FiMail,
  FiArrowUpRight,
  FiMapPin,
  FiHeart,
} from 'react-icons/fi';

const MotionBox = motion(Box);

const socialLinks = [
  {
    label: 'GitHub',
    icon: FiGithub,
    href: 'https://github.com/Jomar77',
    color: 'whiteAlpha.900',
  },
  {
    label: 'LinkedIn',
    icon: FiLinkedin,
    href: 'https://linkedin.com/in/jomar',
    color: '#0A66C2',
  },
  {
    label: 'Email',
    icon: FiMail,
    href: 'mailto:hello@jncrd.dev',
    color: 'accent.cyan',
  },
];

export default function Contact() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-80px' });

  return (
    <Box as="footer" id="contact" py={{ base: 20, md: 28 }} position="relative">
      {/* Top gradient line */}
      <Box
        h="1px"
        bgGradient="linear(to-r, transparent, brand.500, accent.cyan, transparent)"
        mb={{ base: 16, md: 24 }}
      />

      <Container maxW="container.xl" ref={ref}>
        <Flex
          direction={{ base: 'column', lg: 'row' }}
          justify="space-between"
          gap={{ base: 12, lg: 16 }}
        >
          {/* Left: CTA */}
          <MotionBox
            flex="1"
            initial={{ opacity: 0, y: 30 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.7 }}
          >
            <Heading
              as="h2"
              fontSize={{ base: '4xl', md: '6xl', lg: '7xl' }}
              fontWeight="800"
              lineHeight="1.05"
              mb={6}
            >
              Let's build
              <br />
              <Text as="span" className="gradient-text">
                something great.
              </Text>
            </Heading>
            <Text
              fontSize={{ base: 'md', md: 'lg' }}
              color="whiteAlpha.600"
              maxW="md"
              lineHeight="1.7"
              mb={8}
            >
              I'm always interested in new opportunities, collaborations, or 
              just having a conversation about technology and AI. Let's connect.
            </Text>

            <Link
              href="mailto:hello@jncrd.dev"
              isExternal
              _hover={{ textDecoration: 'none' }}
            >
              <MotionBox
                display="inline-flex"
                alignItems="center"
                gap={3}
                px={8}
                py={4}
                bg="brand.500"
                borderRadius="2xl"
                fontWeight="600"
                fontSize="lg"
                color="white"
                className="glow-purple"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.98 }}
                cursor="pointer"
              >
                Get in touch
                <FiArrowUpRight />
              </MotionBox>
            </Link>
          </MotionBox>

          {/* Right: Links & Info */}
          <MotionBox
            initial={{ opacity: 0, y: 30 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.7, delay: 0.2 }}
          >
            <VStack align={{ base: 'start', lg: 'end' }} spacing={6}>
              <VStack align={{ base: 'start', lg: 'end' }} spacing={3}>
                <Text fontSize="sm" fontWeight="600" color="whiteAlpha.500" textTransform="uppercase" letterSpacing="widest">
                  Connect
                </Text>
                {socialLinks.map((link) => (
                  <Link
                    key={link.label}
                    href={link.href}
                    isExternal
                    _hover={{ textDecoration: 'none' }}
                  >
                    <HStack
                      spacing={3}
                      _hover={{ color: 'brand.300', transform: 'translateX(-4px)' }}
                      transition="all 0.2s"
                      color="whiteAlpha.800"
                    >
                      <Icon as={link.icon} boxSize={5} />
                      <Text fontSize="lg" fontWeight="500">
                        {link.label}
                      </Text>
                      <Icon as={FiArrowUpRight} boxSize={4} opacity={0.5} />
                    </HStack>
                  </Link>
                ))}
              </VStack>

              <HStack spacing={2} color="whiteAlpha.400" mt={4}>
                <FiMapPin size={14} />
                <Text fontSize="sm">New Zealand</Text>
              </HStack>
            </VStack>
          </MotionBox>
        </Flex>

        {/* Bottom bar */}
        <Flex
          mt={{ base: 16, md: 24 }}
          pt={6}
          borderTop="1px solid"
          borderColor="surface.border"
          justify="space-between"
          align="center"
          direction={{ base: 'column', md: 'row' }}
          gap={4}
        >
          <Text fontSize="sm" color="whiteAlpha.400">
            © {new Date().getFullYear()} Jomar. All rights reserved.
          </Text>
          <HStack spacing={1} color="whiteAlpha.400">
            <Text fontSize="sm">Built with</Text>
            <Icon as={FiHeart} color="accent.pink" boxSize={3} />
            <Text fontSize="sm">and AI</Text>
          </HStack>
        </Flex>
      </Container>
    </Box>
  );
}
