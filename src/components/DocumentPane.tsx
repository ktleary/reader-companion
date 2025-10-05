import React from 'react';
import { Box, Text } from 'ink';
import { DocumentChunk } from '../types/index.js';

interface DocumentPaneProps {
  chunk: DocumentChunk | null;
  width: number;
  height: number;
}

const DocumentPaneComponent: React.FC<DocumentPaneProps> = ({
  chunk,
  width,
  height,
}) => {
  return (
    <Box
      borderStyle="single"
      flexDirection="column"
      width={width}
      height={height}
      paddingX={1}
    >
      <Box borderStyle="bold" borderBottom paddingBottom={0} marginBottom={1}>
        <Text bold color="green">Document</Text>
      </Box>
      <Box flexDirection="column">
        {chunk ? (
          <Text>{chunk.content}</Text>
        ) : (
          <Text dimColor>Loading document...</Text>
        )}
      </Box>
    </Box>
  );
};

export const DocumentPane = React.memo(DocumentPaneComponent);
