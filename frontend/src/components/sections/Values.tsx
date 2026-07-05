import {
  Box,
  Container,
  Flex,
  Heading,
  Text,
} from '@chakra-ui/react';
import { motion, useInView } from 'framer-motion';
import { useRef, useState } from 'react';
import { getNewZealandSeason, SEASONAL_MARK_ACCENTS } from '@/utils/season';

const MotionBox = motion(Box);

const easeSweep = 'cubic-bezier(0.22, 1, 0.36, 1)';

const values = [
  {
    num: '01',
    title: 'Systems-First Architecture',
    caption: 'Design the whole before the parts — boundaries, contracts, failure modes.',
  },
  {
    num: '02',
    title: 'Data & Analytics Focus',
    caption: 'Decisions traced to numbers, not hunches.',
  },
  {
    num: '03',
    title: 'Operational Efficiency',
    caption: 'Automate the boring; keep the pipeline lean.',
  },
  {
    num: '04',
    title: 'Continuous Learning',
    caption: 'Every project should teach something new.',
  },
  {
    num: '05',
    title: 'Agile Collaboration',
    caption: 'Short loops, honest feedback, shared ownership.',
  },
];

export default function Values() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-50px' });
  const [accent] = useState(() => SEASONAL_MARK_ACCENTS[getNewZealandSeason()]);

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
        <Flex align="baseline" justify="space-between" mb={{ base: 6, md: 9 }}>
          <Text
            fontSize="xs"
            fontWeight="600"
            letterSpacing="0.18em"
            textTransform="uppercase"
            color="whiteAlpha.500"
          >
            Values
          </Text>
          <Text fontSize="xs" letterSpacing="0.08em" fontFamily="mono" color="whiteAlpha.400">
            {String(values.length).padStart(2, '0')}
          </Text>
        </Flex>

        <Box>
          {values.map((value, i) => (
            <MotionBox
              key={value.title}
              role="group"
              position="relative"
              overflow="hidden"
              borderBottom="1px solid"
              borderColor="surface.border"
              cursor="default"
              initial={{ opacity: 0, y: 26 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: i * 0.09, ease: [0.22, 1, 0.36, 1] }}
            >
              <Flex align="baseline" gap={{ base: 4, md: 6 }} py={{ base: 5, md: 6 }} px={1}>
                <Text
                  as="span"
                  fontFamily="mono"
                  fontSize="xs"
                  color="whiteAlpha.400"
                  minW="26px"
                  transition="color 0.35s ease"
                  _groupHover={{ color: accent }}
                >
                  {value.num}
                </Text>
                <Heading
                  as="h3"
                  fontSize={{ base: '2xl', md: '4xl', lg: '5xl' }}
                  fontWeight="700"
                  letterSpacing="-0.025em"
                  lineHeight="1.08"
                  color="whiteAlpha.900"
                  transition={`transform 0.4s ${easeSweep}, color 0.35s ease`}
                  _groupHover={{ transform: 'translateX(18px)', color: accent }}
                >
                  {value.title}
                </Heading>
                <Text
                  as="span"
                  display={{ base: 'none', md: 'block' }}
                  ml="auto"
                  flexShrink={0}
                  fontSize="sm"
                  color="whiteAlpha.600"
                  maxW="26ch"
                  textAlign="right"
                  opacity={0}
                  transform="translateX(14px)"
                  transition={`opacity 0.4s ease, transform 0.4s ${easeSweep}`}
                  _groupHover={{ opacity: 1, transform: 'translateX(0)' }}
                >
                  {value.caption}
                </Text>
              </Flex>
              <Box
                as="span"
                position="absolute"
                left={0}
                bottom="-1px"
                height="1px"
                width="100%"
                bg={accent}
                transform="scaleX(0)"
                transformOrigin="left"
                transition={`transform 0.5s ${easeSweep}`}
                _groupHover={{ transform: 'scaleX(1)' }}
              />
            </MotionBox>
          ))}
        </Box>
      </Container>
    </Box>
  );
}
