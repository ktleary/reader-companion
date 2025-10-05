import { DocumentChunk } from '../types/index.js';

const CHUNK_SIZE = 1000; // Characters per chunk

export function chunkText(text: string): DocumentChunk[] {
  const chunks: DocumentChunk[] = [];
  let currentPos = 0;
  let chunkIndex = 0;

  while (currentPos < text.length) {
    const endPos = Math.min(currentPos + CHUNK_SIZE, text.length);

    // Try to break at a sentence boundary
    let breakPoint = endPos;
    if (endPos < text.length) {
      const sentenceEnd = text.lastIndexOf('.', endPos);
      const newlineEnd = text.lastIndexOf('\n', endPos);
      breakPoint = Math.max(sentenceEnd, newlineEnd);

      if (breakPoint <= currentPos) {
        breakPoint = endPos;
      }
    }

    const content = text.slice(currentPos, breakPoint).trim();

    chunks.push({
      id: `chunk-${chunkIndex}`,
      pageNumber: chunkIndex + 1,
      content,
      startChar: currentPos,
      endChar: breakPoint,
    });

    currentPos = breakPoint;
    chunkIndex++;
  }

  return chunks;
}
