
import React, { useState } from 'react';
import { Chunk } from '../types';
import { Copy, ChevronDown, ChevronRight, Hash, Layers, Table, List, FileText, Bookmark, BookOpen } from 'lucide-react';
import { clsx } from 'clsx';

interface ChunkListProps {
  chunks: Chunk[];
}

const ChunkItem: React.FC<{ chunk: Chunk; index: number }> = ({ chunk, index }) => {
  const [expanded, setExpanded] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(JSON.stringify(chunk, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getIcon = () => {
    // Add comment above fix: Ensure type is handled as string before calling toLowerCase
    const type = (chunk.type || '').toLowerCase();
    if (type.includes('definitions')) return <BookOpen className="w-4 h-4 text-cyan-500" />;
    if (type.includes('table')) return <Table className="w-4 h-4 text-purple-500" />;
    if (type.includes('list')) return <List className="w-4 h-4 text-orange-500" />;
    if (type.includes('section') || type.includes('paragraph')) return <Hash className="w-4 h-4 text-blue-500" />;
    if (type.includes('clause') || type.includes('provision')) return <Bookmark className="w-4 h-4 text-amber-500" />;
    if (type.includes('article')) return <FileText className="w-4 h-4 text-green-500" />;
    return <Layers className="w-4 h-4 text-slate-500" />;
  };

  const getBadgeStyles = () => {
    // Add comment above fix: Ensure type is handled as string before calling toLowerCase
    const type = (chunk.type || '').toLowerCase();
    if (type.includes('definitions')) return 'bg-cyan-50 text-cyan-700 border-cyan-100';
    if (type.includes('table')) return 'bg-purple-50 text-purple-700 border-purple-100';
    if (type.includes('clause')) return 'bg-amber-50 text-amber-700 border-amber-100';
    if (type.includes('article')) return 'bg-green-50 text-green-700 border-green-100';
    if (type.includes('paragraph')) return 'bg-blue-50 text-blue-700 border-blue-100';
    return 'bg-slate-100 text-slate-600 border-slate-200';
  };

  return (
    <div className="border border-slate-200 rounded-lg bg-white overflow-hidden transition-all duration-200 hover:shadow-md">
      <div 
        className="flex items-center gap-4 p-4 cursor-pointer hover:bg-slate-50"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex-shrink-0 text-slate-400">
           {expanded ? <ChevronDown className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
        </div>
        
        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center">
          {getIcon()}
        </div>

        <div className="flex-grow min-w-0">
          <div className="flex items-center gap-2 mb-1">
             <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">{chunk.hierarchy}</span>
             <span className={clsx("text-[10px] px-2 py-0.5 rounded-full font-medium border uppercase", getBadgeStyles())}>
                {chunk.type}
             </span>
          </div>
          <h4 className="text-sm font-semibold text-slate-900 truncate pr-4">
            {chunk.title || `Segment #${index + 1}`}
          </h4>
        </div>

        <button 
          onClick={handleCopy}
          className="p-2 text-slate-400 hover:text-accent hover:bg-accent/10 rounded-md transition-colors"
          title="Copy JSON"
        >
          <Copy className="w-4 h-4" />
        </button>
      </div>

      {expanded && (
        <div className="border-t border-slate-100 bg-slate-50/50 p-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div>
                    <h5 className="text-xs font-semibold text-slate-500 uppercase mb-2">Metadata</h5>
                    <div className="bg-white p-3 rounded border border-slate-200 text-xs text-slate-600 space-y-1">
                        <p><span className="font-medium text-slate-900">ID:</span> {chunk.id}</p>
                        <p><span className="font-medium text-slate-900">Type:</span> <span className="capitalize">{chunk.type}</span></p>
                        <p><span className="font-medium text-slate-900">Hierarchy:</span> {chunk.hierarchy}</p>
                        {chunk.metadata && <p><span className="font-medium text-slate-900">Tags:</span> {chunk.metadata}</p>}
                    </div>
                </div>
                <div>
                    <h5 className="text-xs font-semibold text-slate-500 uppercase mb-2">Content Preview</h5>
                    <pre className="bg-slate-900 text-slate-50 p-3 rounded border border-slate-800 text-xs overflow-x-auto whitespace-pre-wrap font-mono max-h-60">
                        {chunk.content}
                    </pre>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};

const ChunkList: React.FC<ChunkListProps> = ({ chunks }) => {
  const [filter, setFilter] = useState('all');

  // Add comment above fix: Explicitly use (c.type || '') to ensure a string is used for toLowerCase to avoid inference as unknown
  const filteredChunks = chunks.filter(c => filter === 'all' || (c.type || '').toLowerCase() === filter.toLowerCase());
  
  // Add comment above fix: Explicitly use Array.from<string> to ensure correct type inference for string array and avoid unknown assignment errors
  const types: string[] = ['all', ...Array.from<string>(new Set(chunks.map(c => (c.type || '').toLowerCase())))];

  return (
    <div className="w-full space-y-4">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Layers className="w-5 h-5 text-accent" />
            Extracted Segments
            <span className="text-sm font-normal text-slate-500 ml-2">({chunks.length} total)</span>
        </h2>
        
        <div className="flex flex-wrap gap-2 justify-end">
            {types.map((t: string) => (
                <button
                    key={t}
                    onClick={() => setFilter(t)}
                    className={clsx(
                        "px-3 py-1 rounded-full text-xs font-medium capitalize transition-colors",
                        filter.toLowerCase() === t.toLowerCase() ? "bg-accent text-white" : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
                    )}
                >
                    {t}
                </button>
            ))}
        </div>
      </div>

      <div className="space-y-3">
        {filteredChunks.map((chunk, idx) => (
          <ChunkItem key={chunk.id || idx} chunk={chunk} index={idx} />
        ))}
      </div>
      
      {filteredChunks.length === 0 && (
          <div className="text-center py-12 text-slate-400">
              No segments found matching this filter.
          </div>
      )}
    </div>
  );
};

export default ChunkList;
