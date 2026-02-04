
import { GoogleGenAI, Type } from "@google/genai";
import { Chunk } from "../types";

const SYSTEM_INSTRUCTION = `
You are a High-Fidelity Document Layout-Aware Parser. Your goal is to convert complex documents (PDFs, Images, DOCX) into semantically structured, context-aware chunks, specifically optimized for legal agreements and regulations.

PARSING RULES:
1. **Layout Analysis**: Detect the reading order. For multi-column documents, ensure text is read top-to-bottom within each column before moving to the next. Ignore artifacts like page numbers, running headers, and footers.
2. **Nomenclature Preservation**: Adopt the document's own naming conventions (e.g., if it uses "Clause", label it "clause"; if "Article", label it "article").
3. **Definition Extraction**: Explicitly identify and label definition sections as "definitions".
4. **Hierarchical Awareness**: Maintain a strict breadcrumb path for each chunk (e.g., "Schedule 1 > Part A > Section 4.2").
5. **Table Fidelity**: Convert complex tables into clean Markdown. Do not break tables across chunks.
6. **Zero Context Loss**: Every chunk must be a complete logical unit. Do not truncate mid-sentence or mid-clause.

OUTPUT SPECIFICATION:
Return a JSON array where each object contains:
- id: unique string
- hierarchy: the full path (e.g., "Main Agreement > Clause 5")
- title: the specific header text
- type: the detected nomenclature (clause, article, section, definitions, table, paragraph, etc.)
- content: the clean text/markdown content
- metadata: brief tags describing the content's purpose

Strictly adhere to the provided schema.
`;

const RESPONSE_SCHEMA = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      id: { type: Type.STRING },
      hierarchy: { type: Type.STRING, description: "Structural path, e.g., 'Chapter 1 > Clause 5'" },
      title: { type: Type.STRING, description: "The specific header for this section." },
      type: { type: Type.STRING, description: "The native term: clause, article, definitions, table, etc." },
      content: { type: Type.STRING, description: "Markdown content." },
      metadata: { type: Type.STRING, description: "Contextual tags." }
    },
    required: ["id", "hierarchy", "content", "type"]
  },
  propertyOrdering: ["id", "hierarchy", "title", "type", "content", "metadata"]
};

const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));
const MAX_RETRIES = 3;
const BASE_DELAY_MS = 2000;

export const analyzeDocument = async (
  fileData: string,
  mimeType: string,
  modelName: string,
  isText: boolean = false
): Promise<Chunk[]> => {
  if (!process.env.API_KEY) {
    throw new Error("API_KEY is missing from environment variables.");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  let lastError: any;

  const parts: any[] = [];
  if (isText) {
    parts.push({ text: fileData });
  } else {
    parts.push({
      inlineData: {
        data: fileData,
        mimeType: mimeType
      }
    });
  }
  
  parts.push({ 
    text: "Perform a layout-aware analysis. Extract logical segments using native nomenclature, ensuring definitions are identified and reading order is strictly preserved." 
  });

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      const response = await ai.models.generateContent({
        model: modelName,
        contents: { parts },
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          responseMimeType: "application/json",
          responseSchema: RESPONSE_SCHEMA,
          thinkingConfig: modelName.includes('pro') ? { thinkingBudget: 4096 } : undefined
        }
      });

      const responseText = response.text;
      if (!responseText) {
        throw new Error("No response received from Gemini.");
      }

      return JSON.parse(responseText.trim()) as Chunk[];

    } catch (error: any) {
      lastError = error;
      console.warn(`Attempt ${attempt + 1} failed:`, error.message);

      const status = error.status || error.code;
      const isRetryable = status === 503 || status === 429;

      if (isRetryable && attempt < MAX_RETRIES) {
        const delay = BASE_DELAY_MS * Math.pow(2, attempt);
        await wait(delay);
        continue;
      }
      break;
    }
  }

  throw new Error(lastError?.message || "Failed to analyze document.");
};
