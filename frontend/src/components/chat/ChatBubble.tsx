import { Box, Text, Avatar, Flex } from '@chakra-ui/react';
import { motion } from 'framer-motion';
import { FiTerminal } from 'react-icons/fi';
import { renderMessageContent } from '@/lib/renderMessageContent';

const MotionFlex = motion(Flex);

export interface ChatBubbleProps {
  role: 'user' | 'assistant';
  content: string;
  index: number;
}

export function ChatBubble({ role, content, index }: ChatBubbleProps) {
  const isUser = role === 'user';

  return (
    <MotionFlex
      key={index}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      justify={isUser ? 'flex-end' : 'flex-start'}
      align="start"
      gap={3}
    >
      {!isUser && (
        <Avatar size="sm" bg="brand.500" icon={<FiTerminal size={16} />} mt={1} />
      )}
      <Box
        maxW="80%"
        px={4}
        py={3}
        borderRadius="2xl"
        bg={isUser ? 'brand.600' : 'surface.card'}
        border={!isUser ? '1px solid' : 'none'}
        borderColor="surface.border"
      >
        <Text fontSize="sm" lineHeight="1.7" color="whiteAlpha.900" whiteSpace="pre-line">
          {!isUser ? renderMessageContent(content) : content}
        </Text>
      </Box>
      {isUser && (
        <Avatar size="sm" bg="accent.cyan" name="You" mt={1} />
      )}
    </MotionFlex>
  );
}
