import React, { useCallback, useState } from 'react';
import { UploadCloud, FileText, FileType, AlertCircle } from 'lucide-react';
import { clsx } from 'clsx';

interface DropZoneProps {
  onFileSelect: (file: File) => void;
  disabled?: boolean;
}

const DropZone: React.FC<DropZoneProps> = ({ onFileSelect, disabled }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    if (!disabled) setIsDragging(true);
  }, [disabled]);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    setError(null);

    if (disabled) return;

    const files = e.dataTransfer.files;
    if (files.length > 0) {
      validateAndPassFile(files[0]);
    }
  }, [disabled]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    if (e.target.files && e.target.files.length > 0) {
      validateAndPassFile(e.target.files[0]);
    }
  };

  const validateAndPassFile = (file: File) => {
    const validTypes = [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document' // .docx
    ];

    if (!validTypes.includes(file.type)) {
      setError("Please upload a PDF or DOCX file.");
      return;
    }

    if (file.size > 20 * 1024 * 1024) { // 20MB limit
      setError("File size exceeds 20MB limit.");
      return;
    }

    onFileSelect(file);
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={clsx(
          "relative border-2 border-dashed rounded-xl p-12 transition-all duration-300 ease-in-out flex flex-col items-center justify-center text-center cursor-pointer group",
          isDragging ? "border-accent bg-accent/5 scale-[1.02]" : "border-slate-300 hover:border-accent/50 hover:bg-slate-50",
          disabled && "opacity-50 cursor-not-allowed pointer-events-none"
        )}
      >
        <input
          type="file"
          accept=".pdf,.docx"
          onChange={handleInputChange}
          disabled={disabled}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
        />
        
        <div className={clsx("p-4 rounded-full bg-slate-100 mb-4 transition-transform duration-300", isDragging ? "scale-110" : "group-hover:scale-110")}>
          <UploadCloud className="w-8 h-8 text-accent" />
        </div>

        <h3 className="text-xl font-semibold text-slate-800 mb-2">
          {isDragging ? "Drop your file here" : "Drag & Drop your document"}
        </h3>
        
        <p className="text-slate-500 mb-6 max-w-sm">
          Supports PDF and DOCX files. Limits are 20MB per file.
          <br />
          <span className="text-xs text-slate-400">We analyze layout and structure automatically.</span>
        </p>

        <div className="flex gap-4">
            <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-xs font-medium text-slate-600">
                <FileType className="w-3 h-3" /> PDF
            </div>
            <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-xs font-medium text-slate-600">
                <FileText className="w-3 h-3" /> DOCX
            </div>
        </div>

        {error && (
          <div className="absolute bottom-4 left-0 right-0 mx-auto w-max flex items-center gap-2 text-red-500 bg-red-50 px-4 py-2 rounded-lg text-sm animate-pulse">
            <AlertCircle className="w-4 h-4" />
            {error}
          </div>
        )}
      </div>
    </div>
  );
};

export default DropZone;
