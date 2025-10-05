import React from 'react';
import { Box, Text } from 'ink';
import TextInput from 'ink-text-input';

interface InputBarProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  disabled?: boolean;
}

const InputBarComponent: React.FC<InputBarProps> = ({
  value,
  onChange,
  onSubmit,
  disabled = false,
}) => {
  return (
    <Box borderStyle="single" paddingX={1}>
      <Text color="gray">&gt; </Text>
      <TextInput
        value={value}
        onChange={onChange}
        onSubmit={onSubmit}
        placeholder="Type a message or command..."
        isDisabled={disabled}
      />
    </Box>
  );
};

export const InputBar = React.memo(InputBarComponent);
