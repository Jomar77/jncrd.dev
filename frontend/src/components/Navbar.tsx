import { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Flex,
  HStack,
  Text,
  Link,
  IconButton,
  VStack,
  Collapse,
  useDisclosure,
} from '@chakra-ui/react';
import { motion, useScroll, useMotionValueEvent } from 'framer-motion';
import { FiMenu, FiX, FiTerminal } from 'react-icons/fi';

const MotionBox = motion(Box);

const navLinks = [
  { label: 'About', href: '#about' },
  { label: 'Experience', href: '#experience' },
  { label: 'Projects', href: '#projects' },
  { label: 'Stack', href: '#stack' },
  { label: 'Contact', href: '#contact' },
];

export default function Navbar() {
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { isOpen, onToggle, onClose } = useDisclosure();
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, 'change', (latest) => {
    const previous = scrollY.getPrevious();
    setHidden(latest > previous && latest > 150);
    setScrolled(latest > 50);
  });

  const handleNavClick = () => {
    onClose();
  };

  return (
    <MotionBox
      as="nav"
      position="fixed"
      top={0}
      left={0}
      right={0}
      zIndex={100}
      initial={{ y: 0 }}
      animate={{ y: hidden ? -100 : 0 }}
      transition={{ duration: 0.3 }}
    >
      <Box
        bg={scrolled ? 'rgba(13,13,13,0.85)' : 'transparent'}
        backdropFilter={scrolled ? 'blur(20px)' : 'none'}
        borderBottom={scrolled ? '1px solid' : 'none'}
        borderColor="surface.border"
        transition="all 0.3s"
      >
        <Container maxW="container.xl">
          <Flex
            h="70px"
            align="center"
            justify="space-between"
          >
            {/* Logo */}
            <Link href="#hero" _hover={{ textDecoration: 'none' }}>
              <HStack spacing={2}>
                <Box color="brand.400">
                  <FiTerminal size={20} />
                </Box>
                <Text
                  fontWeight="700"
                  fontSize="lg"
                  color="whiteAlpha.900"
                  letterSpacing="-0.02em"
                >
                  jncrd
                  <Text as="span" color="brand.400">.dev</Text>
                </Text>
              </HStack>
            </Link>

            {/* Desktop Nav */}
            <HStack spacing={1} display={{ base: 'none', md: 'flex' }}>
              {navLinks.map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  _hover={{ textDecoration: 'none' }}
                >
                  <Text
                    px={4}
                    py={2}
                    fontSize="sm"
                    fontWeight="500"
                    color="whiteAlpha.600"
                    borderRadius="lg"
                    _hover={{
                      color: 'whiteAlpha.900',
                      bg: 'whiteAlpha.100',
                    }}
                    transition="all 0.2s"
                  >
                    {link.label}
                  </Text>
                </Link>
              ))}
            </HStack>

            {/* Mobile menu button */}
            <IconButton
              display={{ base: 'flex', md: 'none' }}
              icon={isOpen ? <FiX /> : <FiMenu />}
              variant="ghost"
              color="whiteAlpha.800"
              onClick={onToggle}
              aria-label="Toggle navigation"
              _hover={{ bg: 'whiteAlpha.100' }}
            />
          </Flex>
        </Container>

        {/* Mobile menu */}
        <Collapse in={isOpen} animateOpacity>
          <Box
            bg="rgba(13,13,13,0.95)"
            backdropFilter="blur(20px)"
            borderTop="1px solid"
            borderColor="surface.border"
            py={4}
            display={{ md: 'none' }}
          >
            <Container maxW="container.xl">
              <VStack align="stretch" spacing={1}>
                {navLinks.map((link) => (
                  <Link
                    key={link.label}
                    href={link.href}
                    onClick={handleNavClick}
                    _hover={{ textDecoration: 'none' }}
                  >
                    <Text
                      px={4}
                      py={3}
                      fontSize="md"
                      fontWeight="500"
                      color="whiteAlpha.700"
                      borderRadius="lg"
                      _hover={{
                        color: 'whiteAlpha.900',
                        bg: 'whiteAlpha.50',
                      }}
                      transition="all 0.2s"
                    >
                      {link.label}
                    </Text>
                  </Link>
                ))}
              </VStack>
            </Container>
          </Box>
        </Collapse>
      </Box>
    </MotionBox>
  );
}
