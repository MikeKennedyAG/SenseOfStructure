import mammoth from 'mammoth';

export const readFileAsBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      // Remove the Data-URL prefix (e.g. "data:application/pdf;base64,")
      const base64 = result.split(',')[1];
      resolve(base64);
    };
    reader.onerror = (error) => reject(error);
    reader.readAsDataURL(file);
  });
};

export const readDocxAsText = async (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const arrayBuffer = event.target?.result as ArrayBuffer;
        if (!arrayBuffer) {
          reject(new Error("Failed to read file buffer"));
          return;
        }
        
        // Mammoth is used to extract raw text/markdown-like structure from DOCX
        // This is often cleaner for the LLM than raw XML bytes if we can't send the DOCX binary directly.
        // However, for structure retention, converting to HTML first then simple text is good, 
        // but Mammoth's extractRawText is decent for simple text.
        // Let's use extractRawText for efficiency, or extractHtml if we wanted to preserve table structure tags for the LLM.
        // The LLM is smart enough to infer structure from spacing and content, but HTML helps tables.
        // We will try to extract simple Markdown-like text if possible, or just raw text.
        
        const result = await mammoth.extractRawText({ arrayBuffer });
        resolve(result.value);
      } catch (e) {
        reject(e);
      }
    };
    reader.onerror = (error) => reject(error);
    reader.readAsArrayBuffer(file);
  });
};

export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};
