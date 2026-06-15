import {
  Box,
  Container,
  Text,
  VStack,
  Heading,
} from '@chakra-ui/react';
import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';

const MotionBox = motion(Box);

const values = [
  'Systems-First Architecture',
  'Data & Analytics Focus',
  'Operational Efficiency',
  'Continuous Learning',
  'Agile Collaboration',
];

export default function Values() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-50px' });

  return (
    <Box
      as="section"
      py={{ base: 16, md: 24 }}
      bg="surface.card"
      borderTop="1px solid"
      borderBottom="1px solid"
      borderColor="surface.border"
      ref={ref}
    >
      <Container maxW="container.xl">
        <VStack spacing={0} align="stretch">
          {values.map((value, i) => (
            <MotionBox
              key={value}
              initial={{ opacity: 0, y: 40 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: i * 0.1 }}
              py={{ base: 4, md: 6 }}
              borderBottom={i < values.length - 1 ? '1px solid' : 'none'}
              borderColor="surface.border"
              overflow="hidden"
            >
              <Heading
                as="h3"
                fontSize={{ base: '2xl', md: '4xl', lg: '5xl' }}
                fontWeight="700"
                color="whiteAlpha.900"
                letterSpacing="-0.02em"
                _hover={{ color: 'brand.300' }}
                transition="color 0.3s"
                cursor="default"
              >
                {value}
              </Heading>
            </MotionBox>
          ))}
        </VStack>
      </Container>
    </Box>
  );
}
