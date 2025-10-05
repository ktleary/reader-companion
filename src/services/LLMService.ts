import Anthropic from '@anthropic-ai/sdk';
import { Message, DocumentChunk } from '../types/index.js';

export class LLMService {
  private client: Anthropic;
  private model = 'claude-3-5-sonnet-20241022';
  private maxTokens = 4096;

  constructor(apiKey?: string) {
    this.client = new Anthropic({
      apiKey: apiKey || process.env.ANTHROPIC_API_KEY,
    });
  }

  /**
   * Build system prompt with document context
   */
  buildSystemPrompt(currentChunk: DocumentChunk, allChunks: DocumentChunk[]): string {
    return `You are a helpful reading companion assistant. The user is currently reading a document, and you should help them understand and discuss the content.

Current Context:
- Current Page: ${currentChunk.pageNumber} of ${allChunks.length}
- Current Section:
${currentChunk.content}

Instructions:
- Answer questions about the current page or the document as a whole
- Provide summaries, explanations, and insights
- Reference specific parts of the text when relevant
- Be concise but thorough in your responses
- If asked about content not visible on the current page, let the user know they may need to navigate to that section`;
  }

  /**
   * Convert internal message format to Anthropic API format
   */
  private formatMessages(messages: Message[]): Anthropic.MessageParam[] {
    return messages.map(msg => ({
      role: msg.role,
      content: msg.content,
    }));
  }

  /**
   * Send a chat message with streaming response
   */
  async chat(
    messages: Message[],
    currentChunk: DocumentChunk,
    allChunks: DocumentChunk[],
    onStream?: (chunk: string) => void
  ): Promise<{ content: string; tokensUsed: number }> {
    const systemPrompt = this.buildSystemPrompt(currentChunk, allChunks);
    const formattedMessages = this.formatMessages(messages);

    try {
      const stream = await this.client.messages.stream({
        model: this.model,
        max_tokens: this.maxTokens,
        system: systemPrompt,
        messages: formattedMessages,
      });

      let fullContent = '';

      for await (const event of stream) {
        if (
          event.type === 'content_block_delta' &&
          event.delta.type === 'text_delta'
        ) {
          const textChunk = event.delta.text;
          fullContent += textChunk;

          if (onStream) {
            onStream(textChunk);
          }
        }
      }

      const finalMessage = await stream.finalMessage();

      return {
        content: fullContent,
        tokensUsed: finalMessage.usage.input_tokens + finalMessage.usage.output_tokens,
      };
    } catch (error) {
      if (error instanceof Error) {
        throw new Error(`LLM API Error: ${error.message}`);
      }
      throw error;
    }
  }

  /**
   * Get a non-streaming response (for simpler use cases)
   */
  async chatSync(
    messages: Message[],
    currentChunk: DocumentChunk,
    allChunks: DocumentChunk[]
  ): Promise<{ content: string; tokensUsed: number }> {
    const systemPrompt = this.buildSystemPrompt(currentChunk, allChunks);
    const formattedMessages = this.formatMessages(messages);

    try {
      const response = await this.client.messages.create({
        model: this.model,
        max_tokens: this.maxTokens,
        system: systemPrompt,
        messages: formattedMessages,
      });

      const content = response.content[0];
      if (content.type !== 'text') {
        throw new Error('Unexpected response type');
      }

      return {
        content: content.text,
        tokensUsed: response.usage.input_tokens + response.usage.output_tokens,
      };
    } catch (error) {
      if (error instanceof Error) {
        throw new Error(`LLM API Error: ${error.message}`);
      }
      throw error;
    }
  }
}
