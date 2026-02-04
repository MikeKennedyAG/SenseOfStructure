
import React, { useState } from 'react';
import DropZone from './components/DropZone';
import ProcessingState from './components/ProcessingState';
import ChunkList from './components/ChunkList';
import { Chunk, ProcessingStatus, ProcessingError } from './types';
import { analyzeDocument } from './services/geminiService';
import { readFileAsBase64, readDocxAsText } from './utils/fileUtils';
import { FileText, Download, RefreshCw, AlertTriangle, Cpu, Zap, Brain } from 'lucide-react';
import { clsx } from 'clsx';

const App: React.FC = () => {
  const [status, setStatus] = useState<ProcessingStatus>(ProcessingStatus.IDLE);
  const [file, setFile] = useState<File | null>(null);
  const [chunks, setChunks] = useState<Chunk[]>([]);
  const [error, setError] = useState<ProcessingError | null>(null);
  const [selectedModel, setSelectedModel] = useState<'gemini-3-flash-preview' | 'gemini-3-pro-preview'>('gemini-3-flash-preview');

  const handleFileSelect = async (selectedFile: File) => {
    setFile(selectedFile);
    setStatus(ProcessingStatus.READING);
    setError(null);
    setChunks([]);

    try {
      let fileData = '';
      let isText = false;
      
      if (selectedFile.type === 'application/pdf') {
        fileData = await readFileAsBase64(selectedFile);
        isText = false;
      } else if (selectedFile.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
        fileData = await readDocxAsText(selectedFile);
        isText = true;
      } else {
        throw new Error("Unsupported file type");
      }

      setStatus(ProcessingStatus.ANALYZING);
      
      const result = await analyzeDocument(fileData, selectedFile.type, selectedModel, isText);
      setChunks(result);
      setStatus(ProcessingStatus.COMPLETE);

    } catch (err: any) {
      console.error(err);
      setError({
        message: "Failed to parse document",
        details: err.message
      });
      setStatus(ProcessingStatus.ERROR);
    }
  };

  const handleReset = () => {
    setFile(null);
    setChunks([]);
    setStatus(ProcessingStatus.IDLE);
    setError(null);
  };

  const handleDownload = () => {
    if (chunks.length === 0) return;
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(chunks, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", `${file?.name.split('.')[0]}_structura.json`);
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-primary text-white p-2 rounded-lg">
                <FileText className="w-5 h-5" />
            </div>
            <div>
                <h1 className="font-bold text-slate-900 leading-tight">Sense of Structure</h1>
                <p className="text-[10px] text-slate-500 font-medium uppercase tracking-wider flex items-center gap-1">
                  Document Breakdown Analysis
                </p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
             {status === ProcessingStatus.IDLE && (
                <div className="flex bg-slate-100 p-1 rounded-lg border border-slate-200">
                  <button 
                    onClick={() => setSelectedModel('gemini-3-flash-preview')}
                    className={clsx(
                      "flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all",
                      selectedModel === 'gemini-3-flash-preview' ? "bg-white text-accent shadow-sm" : "text-slate-500 hover:text-slate-700"
                    )}
                  >
                    <Zap className="w-3.5 h-3.5" />
                    Flash
                  </button>
                  <button 
                    onClick={() => setSelectedModel('gemini-3-pro-preview')}
                    className={clsx(
                      "flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all",
                      selectedModel === 'gemini-3-pro-preview' ? "bg-white text-accent shadow-sm" : "text-slate-500 hover:text-slate-700"
                    )}
                  >
                    <Brain className="w-3.5 h-3.5" />
                    Pro
                  </button>
                </div>
             )}

             {status === ProcessingStatus.COMPLETE && (
                <button 
                    onClick={handleDownload}
                    className="flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-sm font-medium transition-colors"
                >
                    <Download className="w-4 h-4" />
                    Export JSON
                </button>
             )}
             {status !== ProcessingStatus.IDLE && (
                <button 
                    onClick={handleReset}
                    className="flex items-center gap-2 px-4 py-2 text-slate-500 hover:text-red-600 transition-colors text-sm font-medium"
                >
                    <RefreshCw className="w-4 h-4" />
                    Reset
                </button>
             )}
          </div>
        </div>
      </header>

      <main className="flex-grow p-6">
        <div className="max-w-5xl mx-auto">
            
            {status === ProcessingStatus.IDLE && (
                <div className="mt-12 animate-fade-in-up">
                    <div className="text-center mb-10">
                        <h2 className="text-3xl font-bold text-slate-900 mb-4">Sense of Structure</h2>
                        <p className="text-lg text-slate-600 max-w-2xl mx-auto">
                            Upload your documents to breakdown on a clause or rule level, intended for legal agreements and regulations.
                        </p>
                        <div className="mt-4 flex items-center justify-center gap-2 text-xs font-medium text-slate-400">
                          <Cpu className="w-3.5 h-3.5" />
                          Processing with {selectedModel === 'gemini-3-pro-preview' ? 'Gemini 3 Pro' : 'Gemini 3 Flash'}
                        </div>
                    </div>
                    <DropZone onFileSelect={handleFileSelect} />
                </div>
            )}

            {(status === ProcessingStatus.READING || status === ProcessingStatus.ANALYZING) && (
                 <div className="mt-12">
                    <ProcessingState status={status} />
                 </div>
            )}

            {status === ProcessingStatus.ERROR && error && (
                <div className="mt-12 max-w-lg mx-auto bg-red-50 border border-red-200 rounded-xl p-6 text-center shadow-sm">
                    <div className="w-12 h-12 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
                        <AlertTriangle className="w-6 h-6" />
                    </div>
                    <h3 className="text-lg font-bold text-red-900 mb-2">{error.message}</h3>
                    <p className="text-red-700 text-sm mb-6">{error.details}</p>
                    <button 
                        onClick={handleReset}
                        className="px-6 py-2 bg-white border border-red-200 text-red-700 font-medium rounded-lg hover:bg-red-50 transition-colors"
                    >
                        Try Again
                    </button>
                </div>
            )}

            {status === ProcessingStatus.COMPLETE && (
                <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-8 animate-fade-in">
                    <div className="lg:col-span-1 space-y-6">
                        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm sticky top-24">
                            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4">Analysis Report</h3>
                            
                            <div className="space-y-4">
                                <div className="flex justify-between items-center py-2 border-b border-slate-100">
                                    <span className="text-sm text-slate-500">Source</span>
                                    <span className="text-sm font-medium text-slate-900 truncate max-w-[150px]" title={file?.name}>{file?.name}</span>
                                </div>
                                <div className="flex justify-between items-center py-2 border-b border-slate-100">
                                    <span className="text-sm text-slate-500">Segments</span>
                                    <span className="text-sm font-bold text-accent">{chunks.length}</span>
                                </div>
                                <div className="flex justify-between items-center py-2 border-b border-slate-100">
                                    <span className="text-sm text-slate-500">Model</span>
                                    <span className="text-xs font-bold text-slate-700 uppercase">{selectedModel === 'gemini-3-pro-preview' ? 'Pro' : 'Flash'}</span>
                                </div>
                                <div className="pt-4">
                                    <div className="text-[11px] text-slate-400 leading-relaxed bg-slate-50 p-3 rounded-lg border border-slate-100">
                                        <div className="flex items-center gap-1.5 mb-1 font-bold text-slate-600">
                                          <Cpu className="w-3.5 h-3.5" /> PARSER INFO
                                        </div>
                                        Layout-aware parsing performed using {selectedModel === 'gemini-3-pro-preview' ? 'Gemini 3 Pro' : 'Gemini 3 Flash'}. Reading order and semantic nomenclature preserved.
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="lg:col-span-2">
                        <ChunkList chunks={chunks} />
                    </div>
                </div>
            )}
        </div>
      </main>
    </div>
  );
};

export default App;
