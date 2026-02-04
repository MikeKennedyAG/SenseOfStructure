export enum ProcessingStatus {
  IDLE = 'IDLE',
  READING = 'READING', // Reading file bytes/text
  ANALYZING = 'ANALYZING', // Sending to Gemini
  COMPLETE = 'COMPLETE',
  ERROR = 'ERROR'
}

export interface Chunk {
  id: string;
  hierarchy: string; // e.g., "Chapter 1 > Article 5"
  title: string;
  type: string; // Dynamic: 'article', 'clause', 'paragraph', 'section', 'table', etc.
  content: string; // Markdown content
  metadata?: string;
}

export interface DocumentData {
  fileName: string;
  fileSize: number;
  mimeType: string;
  chunks: Chunk[];
  rawText?: string;
}

export interface ProcessingError {
  message: string;
  details?: string;
}
