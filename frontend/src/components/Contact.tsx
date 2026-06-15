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
    href: 'https://www.linkedin.com/in/jomnacorda/',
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
    <Box
      id="contact"
      ref={ref}
      py={{ base: 20, md: 28 }}
      position="relative"
      bg="rgba(10, 10, 10, 0.3)"
    >
      <Container maxW="container.xl">
        <Flex
          direction={{ base: 'column', md: 'row' }}
          justify="space-between"
          gap={{ base: 12, md: 8 }}
        >
          {/* Left Side */}
          <MotionBox
            initial={{ opacity: 0, y: 30 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6 }}
            maxW={{ base: 'full', md: '500px' }}
          >
            <VStack align="start" spacing={6}>
              <Heading
                as="h2"
                size="2xl"
                fontWeight="800"
                letterSpacing="-0.03em"
                className="gradient-text"
              >
                Let's Connect.
              </Heading>
              <Text fontSize="lg" color="whiteAlpha.700" lineHeight="1.6">
                Have an interesting opportunity, a project idea, or just want to
                say hello? Feel free to reach out. I'm always open to discussing
                new work and creative collaborations.
              </Text>
            </VStack>
          </MotionBox>

          {/* Right Side - Links */}
          <MotionBox
            initial={{ opacity: 0, y: 30 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.2 }}
            w={{ base: 'full', md: 'auto' }}
          >
            <VStack align="start" spacing={8}>
              <Text
                fontSize="xs"
                fontWeight="700"
                textTransform="uppercase"
                letterSpacing="0.2em"
                color="brand.400"
              >
                Reach Me At
              </Text>
              
              <VStack align="start" spacing={4} w="full">
                {socialLinks.map((link) => (
                  <Link
                    key={link.label}
                    href={link.href}
                    isExternal
                    w="full"
                    role="group"
                    _hover={{ textDecoration: 'none' }}
                  >
                    <HStack
                      spacing={4}
                      p={4}
                      borderRadius="xl"
                      bg="rgba(255, 255, 255, 0.02)"
                      border="1px solid"
                      borderColor="surface.border"
                      _groupHover={{
                        bg: 'rgba(255, 255, 255, 0.05)',
                        borderColor: 'whiteAlpha.300',
                        transform: 'translateX(4px)'
                      }}
                      transition="all 0.2s cubic-bezier(0.16, 1, 0.3, 1)"
                    >
                      <Icon
                        as={link.icon}
                        boxSize={5}
                        color={link.color}
                        _groupHover={{ scale: 1.1 }}
                        transition="transform 0.2s"
                      />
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
        </Flex>
      </Container>
    </Box>
  );
}
