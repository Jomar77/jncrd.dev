/**
 * Renders simple markdown bold (**text**) and links ([text](url)) in a message string.
 * Returns an array of React nodes suitable for embedding inside a <Text> element.
 */
import React from 'react';
import { Text } from '@chakra-ui/react';

export function renderMessageContent(text: string): React.ReactNode[] {
  if (typeof text !== 'string') return [text as unknown as React.ReactNode];

  // Split by bold markers: **text**
  const boldParts = text.split(/\*\*(.*?)\*\*/g);

  return boldParts.map((boldPart, i) => {
    const isBold = i % 2 === 1;

    // Split by link markers: [text](url)
    const linkParts = boldPart.split(/\[(.*?)\]\((.*?)\)/g);
    const renderedContent: React.ReactNode[] = [];

    for (let j = 0; j < linkParts.length; j++) {
      if (j % 3 === 0) {
        renderedContent.push(<span key={`text-${j}`}>{linkParts[j]}</span>);
      } else if (j % 3 === 1) {
        const linkText = linkParts[j];
        const linkUrl = linkParts[j + 1] || '';
        const isExternal = linkUrl.startsWith('http');
        renderedContent.push(
          <Text
            key={`link-${j}`}
            as="a"
            href={linkUrl}
            target={isExternal ? '_blank' : undefined}
            rel={isExternal ? 'noopener noreferrer' : undefined}
            color="accent.cyan"
            fontWeight="600"
            textDecoration="underline"
            _hover={{ color: 'brand.300' }}
            cursor="pointer"
          >
            {linkText}
          </Text>,
        );
      }
    }

    return isBold ? (
      <Text as="span" key={i} fontWeight="bold" color="brand.300">
        {renderedContent}
      </Text>
    ) : (
      <Text as="span" key={i}>
        {renderedContent}
      </Text>
    );
  });
}
