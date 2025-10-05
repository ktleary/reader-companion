export interface DocumentChunk {
  id: string;
  pageNumber: number;
  content: string;
  startChar: number;
  endChar: number;
}

export interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  tokens?: number;
}

export interface ReadingSession {
  id: string;
  documentPath: string;
  documentHash: string;
  currentChunkId: string;
  messages: Message[];
  createdAt: Date;
  updatedAt: Date;
}

export interface AppState {
  document: DocumentChunk[];
  currentChunk: number;
  session: ReadingSession | null;
  isLoading: boolean;
  chatMessages: Message[];
  streamingMessage: string;
}

export type Command =
  | { type: 'page'; page: number }
  | { type: 'next' }
  | { type: 'prev' }
  | { type: 'search'; query: string }
  | { type: 'export' }
  | { type: 'sessions' }
  | { type: 'resume'; sessionId: string }
  | { type: 'help' };
