import React from 'react';
import { Box, Text } from 'ink';

interface StatusBarProps {
  fileName: string;
  currentPage: number;
  totalPages: number;
  tokensUsed?: number;
}

const StatusBarComponent: React.FC<StatusBarProps> = ({
  fileName,
  currentPage,
  totalPages,
  tokensUsed = 0,
}) => {
  return (
    <Box borderStyle="single" paddingX={1}>
      <Text>
        <Text color="cyan">{fileName}</Text>
        {' | '}
        <Text>Page {currentPage}/{totalPages}</Text>
        {' | '}
        <Text color="yellow">Tokens: {tokensUsed}</Text>
      </Text>
    </Box>
  );
};

export const StatusBar = React.memo(StatusBarComponent);
