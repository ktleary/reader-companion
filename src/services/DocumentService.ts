import { readFileSync } from 'fs';
import { extname } from 'path';
import { DocumentChunk } from '../types/index.js';
import { chunkText } from '../utils/textChunker.js';
import { extractTextFromPDF } from '../utils/pdfParser.js';

export class DocumentService {
  private chunks: DocumentChunk[] = [];
  private filePath: string = '';

  async loadDocument(path: string): Promise<DocumentChunk[]> {
    this.filePath = path;

    try {
      const extension = extname(path).toLowerCase();
      let content: string;

      if (extension === '.pdf') {
        // Parse PDF file
        content = await extractTextFromPDF(path);
      } else if (extension === '.txt' || extension === '') {
        // Read text file
        content = readFileSync(path, 'utf-8');
      } else {
        throw new Error(`Unsupported file type: ${extension}. Only .txt and .pdf files are supported.`);
      }

      this.chunks = chunkText(content);
      return this.chunks;
    } catch (error) {
      if (error instanceof Error) {
        throw new Error(`Failed to load document: ${error.message}`);
      }
      throw error;
    }
  }

  async getChunk(index: number): Promise<DocumentChunk> {
    if (index < 0 || index >= this.chunks.length) {
      throw new Error(`Chunk index ${index} out of range`);
    }
    return this.chunks[index];
  }

  async searchText(query: string): Promise<DocumentChunk[]> {
    const lowerQuery = query.toLowerCase();
    return this.chunks.filter(chunk =>
      chunk.content.toLowerCase().includes(lowerQuery)
    );
  }

  getChunkByPage(page: number): DocumentChunk {
    const chunk = this.chunks.find(c => c.pageNumber === page);
    if (!chunk) {
      throw new Error(`Page ${page} not found`);
    }
    return chunk;
  }

  getTotalPages(): number {
    return this.chunks.length;
  }

  getAllChunks(): DocumentChunk[] {
    return this.chunks;
  }
}
