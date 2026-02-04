
import React from 'react';
import { Loader2, BrainCircuit, FileSearch, CheckCircle2, Layout } from 'lucide-react';
import { ProcessingStatus } from '../types';

interface ProcessingStateProps {
  status: ProcessingStatus;
}

const ProcessingState: React.FC<ProcessingStateProps> = ({ status }) => {
  if (status === ProcessingStatus.IDLE || status === ProcessingStatus.COMPLETE || status === ProcessingStatus.ERROR) {
    return null;
  }

  const steps = [
    {
      id: ProcessingStatus.READING,
      label: "Ingesting Data",
      icon: FileSearch,
      desc: "Loading raw document bytes..."
    },
    {
      id: ProcessingStatus.ANALYZING,
      label: "Layout Analysis",
      icon: Layout,
      desc: "Detecting columns, reading order, and hierarchy..."
    },
    {
      id: "EXTRACTION", // Virtual step for better UX
      label: "Semantic Chunking",
      icon: BrainCircuit,
      desc: "Extracting clauses and definitions..."
    }
  ];

  const currentStepIndex = steps.findIndex(s => s.id === status);

  return (
    <div className="w-full max-w-md mx-auto mt-8 p-6 bg-white rounded-xl border border-slate-200 shadow-sm animate-fade-in">
      <h3 className="text-lg font-semibold text-slate-800 mb-6 text-center">Intelligent Parsing</h3>
      
      <div className="space-y-6">
        {steps.map((step, idx) => {
          const isActive = step.id === status || (step.id === "EXTRACTION" && status === ProcessingStatus.ANALYZING);
          const isCompleted = currentStepIndex > idx || (idx === 1 && status === ProcessingStatus.ANALYZING && currentStepIndex === 1);
          const Icon = step.icon;

          return (
            <div key={step.id} className="flex items-start gap-4">
              <div className="relative">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-500 ${
                  isActive ? 'border-accent bg-accent/10 text-accent scale-110 shadow-lg shadow-accent/20' : 
                  isCompleted ? 'border-green-500 bg-green-50 text-green-500' : 'border-slate-200 text-slate-300'
                }`}>
                  {isActive ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : isCompleted ? (
                    <CheckCircle2 className="w-5 h-5" />
                  ) : (
                    <Icon className="w-5 h-5" />
                  )}
                </div>
                {idx !== steps.length - 1 && (
                  <div className={`absolute top-10 left-1/2 -translate-x-1/2 w-0.5 h-6 transition-colors duration-500 ${isCompleted ? 'bg-green-500' : 'bg-slate-200'}`} />
                )}
              </div>
              
              <div className="pt-2">
                <h4 className={`text-sm font-medium transition-colors duration-300 ${isActive || isCompleted ? 'text-slate-900' : 'text-slate-400'}`}>
                  {step.label}
                </h4>
                {isActive && (
                  <p className="text-xs text-accent mt-1 animate-pulse">
                    {step.desc}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ProcessingState;
