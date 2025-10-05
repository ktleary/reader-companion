import React, { useEffect, useState, useRef, useCallback } from 'react';
import { Box, useInput, useApp } from 'ink';
import { StatusBar } from './components/StatusBar.js';
import { DocumentPane } from './components/DocumentPane.js';
import { ChatPane } from './components/ChatPane.js';
import { InputBar } from './components/InputBar.js';
import { DocumentService } from './services/DocumentService.js';
import { LLMService } from './services/LLMService.js';
import { AppState, Message, DocumentChunk } from './types/index.js';
import path from 'path';

interface AppProps {
  filePath: string;
  resume?: boolean;
}

const App: React.FC<AppProps> = ({ filePath, resume }) => {
  const { exit } = useApp();
  const [state, setState] = useState<AppState>({
    document: [],
    currentChunk: 0,
    session: null,
    isLoading: true,
    chatMessages: [],
    streamingMessage: '',
  });

  const [input, setInput] = useState('');
  const [totalTokens, setTotalTokens] = useState(0);

  const documentService = useRef(new DocumentService()).current;
  const llmService = useRef(new LLMService()).current;

  // Load document on mount
  useEffect(() => {
    const loadDoc = async () => {
      try {
        const chunks = await documentService.loadDocument(filePath);
        setState(prev => ({
          ...prev,
          document: chunks,
          isLoading: false,
        }));
      } catch (error) {
        console.error('Error loading document:', error);
        exit();
      }
    };

    loadDoc();
  }, [filePath, documentService, exit]);

  const handleInputChange = useCallback((value: string) => {
    setInput(value);
  }, []);

  const handleMessage = useCallback(async (content: string) => {
    const userMessage: Message = {
      role: 'user',
      content,
      timestamp: new Date(),
    };

    setState(prev => ({
      ...prev,
      chatMessages: [...prev.chatMessages, userMessage],
      isLoading: true,
      streamingMessage: '',
    }));

    try {
      const currentChunk = state.document[state.currentChunk];
      const conversationHistory = [...state.chatMessages, userMessage];

      let streamedContent = '';

      const result = await llmService.chat(
        conversationHistory,
        currentChunk,
        state.document,
        (chunk) => {
          // Stream callback
          streamedContent += chunk;
          setState(prev => ({
            ...prev,
            streamingMessage: streamedContent,
          }));
        }
      );

      const assistantMessage: Message = {
        role: 'assistant',
        content: result.content,
        timestamp: new Date(),
        tokens: result.tokensUsed,
      };

      setState(prev => ({
        ...prev,
        chatMessages: [...prev.chatMessages, assistantMessage],
        streamingMessage: '',
        isLoading: false,
      }));

      setTotalTokens(prev => prev + result.tokensUsed);
    } catch (error) {
      const errorMessage: Message = {
        role: 'assistant',
        content: `Error: ${error instanceof Error ? error.message : 'Unknown error occurred'}`,
        timestamp: new Date(),
      };

      setState(prev => ({
        ...prev,
        chatMessages: [...prev.chatMessages, errorMessage],
        streamingMessage: '',
        isLoading: false,
      }));
    }
  }, [state.document, state.currentChunk, state.chatMessages, llmService]);

  const addSystemMessage = useCallback((content: string) => {
    const message: Message = {
      role: 'assistant',
      content,
      timestamp: new Date(),
    };

    setState(prev => ({
      ...prev,
      chatMessages: [...prev.chatMessages, message],
    }));
  }, []);

  const showHelp = useCallback(() => {
    const helpText = `Available commands:
/page <n>  - Jump to page n
/next      - Next page
/prev      - Previous page
/help      - Show this help
/quit      - Exit the application`;

    addSystemMessage(helpText);
  }, [addSystemMessage]);

  const handleCommand = useCallback((cmd: string) => {
    const parts = cmd.slice(1).split(' ');
    const command = parts[0];
    const args = parts.slice(1);

    switch (command) {
      case 'next':
        setState(prev => ({
          ...prev,
          currentChunk: Math.min(prev.currentChunk + 1, prev.document.length - 1),
        }));
        break;

      case 'prev':
        setState(prev => ({
          ...prev,
          currentChunk: Math.max(prev.currentChunk - 1, 0),
        }));
        break;

      case 'page':
        const page = parseInt(args[0], 10);
        if (!isNaN(page) && page > 0 && page <= state.document.length) {
          setState(prev => ({
            ...prev,
            currentChunk: page - 1,
          }));
        }
        break;

      case 'help':
        showHelp();
        break;

      case 'quit':
      case 'exit':
        exit();
        break;

      default:
        addSystemMessage(`Unknown command: ${command}. Type /help for available commands.`);
    }
  }, [state.document.length, showHelp, exit, addSystemMessage]);

  const handleInputSubmit = useCallback(() => {
    const trimmedInput = input.trim();
    if (!trimmedInput) return;

    // Check if it's a command
    if (trimmedInput.startsWith('/')) {
      handleCommand(trimmedInput);
    } else {
      handleMessage(trimmedInput);
    }

    setInput('');
  }, [input, handleCommand, handleMessage]);


  // Keyboard shortcuts
  useInput((input, key) => {
    if (key.escape) {
      exit();
    }
  });

  const currentChunkData = state.document[state.currentChunk] || null;
  const fileName = path.basename(filePath);

  return (
    <Box flexDirection="column" height="100%">
      <StatusBar
        fileName={fileName}
        currentPage={state.currentChunk + 1}
        totalPages={state.document.length}
        tokensUsed={totalTokens}
      />

      <Box flexGrow={1}>
        <DocumentPane
          chunk={currentChunkData}
          width="50%"
          height="100%"
        />
        <ChatPane
          messages={state.chatMessages}
          streamingMessage={state.streamingMessage}
          width="50%"
          height="100%"
        />
      </Box>

      <InputBar
        value={input}
        onChange={handleInputChange}
        onSubmit={handleInputSubmit}
        disabled={state.isLoading}
      />
    </Box>
  );
};

export default App;
