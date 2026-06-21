import { Flex } from '@chakra-ui/react';
import { Badge } from '@chakra-ui/react';
import { motion } from 'framer-motion';

const MotionBox = motion(Flex);

export interface SuggestedPromptsProps {
  prompts: string[];
  onSelect: (prompt: string) => void;
}

/**
 * Renders a row of clickable suggestion badges shown on the welcome screen.
 */
export function SuggestedPrompts({ prompts, onSelect }: SuggestedPromptsProps) {
  return (
    <Flex wrap="wrap" justify="center" gap={2} mb={4}>
      {prompts.map((prompt, i) => (
        <MotionBox
          key={i}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 + i * 0.1 }}
        >
          <Badge
            as="button"
            onClick={() => onSelect(prompt)}
            px={4}
            py={2}
            borderRadius="full"
            bg="surface.card"
            color="whiteAlpha.800"
            border="1px solid"
            borderColor="surface.border"
            cursor="pointer"
            fontSize="sm"
            _hover={{
              bg: 'surface.cardHover',
              borderColor: 'brand.500',
              color: 'white',
              transform: 'translateY(-1px)',
            }}
          >
            {prompt}
          </Badge>
        </MotionBox>
      ))}
    </Flex>
  );
}
