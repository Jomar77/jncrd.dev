// Design-sync bundle entry: the app has no library build, so this file is the
// explicit export surface for claude.ai/design. It must stay side-effect-free
// (no main.tsx bootstrap) — previews import components from here and wrap
// them in ChakraProvider with appTheme, mirroring main.tsx.
export { default as Navbar } from './components/layout/Navbar';
export { default as About } from './components/sections/About';
export { default as Contact } from './components/sections/Contact';
export { default as Experience } from './components/sections/Experience';
export { default as Projects } from './components/sections/Projects';
export { default as TechStack } from './components/sections/TechStack';
export { default as Values } from './components/sections/Values';
export { default as HeroChat } from './components/HeroChat';
export { ConsentBanner } from './components/ConsentBanner';
export { AuthGate } from './components/chat/AuthGate';
export { ChatBubble } from './components/chat/ChatBubble';
export { SuggestedPrompts } from './components/chat/SuggestedPrompts';
export { default as SeasonalMark } from './components/SeasonalMark';
// Season helpers SeasonalMark consumers use to pick a season/accent.
export { getNewZealandSeason, SEASONAL_MARK_ACCENTS } from './utils/season';

export { ChakraProvider } from '@chakra-ui/react';
export { default as appTheme } from './theme';
// Chakra primitives the site itself composes with — exported so designs can
// build new layouts from the same parts, styled via appTheme tokens.
export {
  Box, Flex, HStack, VStack, Stack, SimpleGrid, Container,
  Heading, Text, Link, Badge, Tag, Divider,
  Button, IconButton, Input, Textarea, Collapse,
} from '@chakra-ui/react';
// Same framer-motion instance the components bundle — preview cards set
// skipAnimations so entrance animations render at their end state under the
// capture harness's frozen clock.
export { MotionGlobalConfig } from 'framer-motion';
