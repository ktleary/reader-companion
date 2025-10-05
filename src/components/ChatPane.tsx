import React from 'react';
import { Box, Text } from 'ink';
import { Message } from '../types/index.js';

interface ChatPaneProps {
  messages: Message[];
  streamingMessage: string;
  width: number;
  height: number;
}

const ChatPaneComponent: React.FC<ChatPaneProps> = ({
  messages,
  streamingMessage,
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
        <Text bold color="blue">Chat</Text>
      </Box>
      <Box flexDirection="column">
        {messages.map((msg, idx) => (
          <Box key={idx} flexDirection="column" marginBottom={1}>
            <Text bold color={msg.role === 'user' ? 'green' : 'blue'}>
              {msg.role === 'user' ? 'You' : 'Assistant'}:
            </Text>
            <Text>{msg.content}</Text>
          </Box>
        ))}
        {streamingMessage && (
          <Box flexDirection="column" marginBottom={1}>
            <Text bold color="blue">Assistant:</Text>
            <Text>{streamingMessage}</Text>
          </Box>
        )}
        {messages.length === 0 && !streamingMessage && (
          <Text dimColor>Start chatting about the document...</Text>
        )}
      </Box>
    </Box>
  );
};

export const ChatPane = React.memo(ChatPaneComponent);
