import { Box, Container, Heading, Text, VStack, Link, useColorModeValue, Button, UnorderedList, ListItem } from '@chakra-ui/react';
import type { ReactNode } from 'react';
import Navbar from '@/components/layout/Navbar';
import policy from '@/content/privacy-policy.md?raw';

// Bold spans only; the policy file uses nothing else inline.
function inline(text: string): ReactNode[] {
  return text.split(/\*\*(.+?)\*\*/).map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : part));
}

// #21: one source for the policy. Renders the headings, bullets and paragraphs
// of src/content/privacy-policy.md, which is the whole of what that file uses.
function renderPolicy(md: string): ReactNode[] {
  const out: ReactNode[] = [];
  let bullets: string[] = [];
  const flush = () => {
    if (bullets.length) {
      out.push(
        <UnorderedList key={out.length} spacing={2} pl={2}>
          {bullets.map((b, i) => <ListItem key={i}>{inline(b)}</ListItem>)}
        </UnorderedList>,
      );
      bullets = [];
    }
  };
  for (const line of md.split('\n')) {
    if (line.startsWith('- ')) {
      bullets.push(line.slice(2));
      continue;
    }
    flush();
    if (line.startsWith('# ')) out.push(<Heading key={out.length} as="h1" size="2xl" className="gradient-text">{line.slice(2)}</Heading>);
    else if (line.startsWith('## ')) out.push(<Heading key={out.length} as="h2" size="md">{line.slice(3)}</Heading>);
    else if (line.trim()) out.push(<Text key={out.length}>{inline(line)}</Text>);
  }
  flush();
  return out;
}

export default function Compliance() {
  const bg = useColorModeValue('white', '#0d0d0d');
  const textColor = useColorModeValue('gray.800', 'whiteAlpha.900');

  return (
    <Box minH="100vh" bg={bg} color={textColor}>
      <Navbar />
      <Container maxW="container.md" pt={32} pb={16}>
        <VStack align="start" spacing={6}>
          <Button as="a" href="/" variant="outline" size="sm" mb={4}>&larr; Back to home</Button>
          {renderPolicy(policy)}
          <Text>
            The <Link href="/otp-compliance" color="brand.400" textDecoration="underline">OTP and anti-harvesting compliance policy</Link> covers anti-spam law and email harvesting.
          </Text>
        </VStack>
      </Container>
    </Box>
  );
}
