import React, { useState } from 'react';
import { Copy, Check, ArrowRight, Terminal } from 'lucide-react';
import { MASTER_PROMPT } from '../constants';

interface Props {
  onNext: () => void;
}

const PromptStep: React.FC<Props> = ({ onNext }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(MASTER_PROMPT);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-3xl mx-auto animate-fade-in-up">
      <div className="mb-12 text-center">
        <h2 className="text-4xl font-extrabold text-gray-900 tracking-tight mb-3">
          Step 1: The Source
        </h2>
        <p className="text-gray-500 text-lg font-medium">
          Feed this prompt into ChatGPT, Claude, or Gemini to extract your year's DNA.
        </p>
      </div>

      <div className="bg-[#0f1117] rounded-xl overflow-hidden shadow-2xl border border-gray-800 relative group transition-all hover:shadow-indigo-500/10">
        {/* Terminal Header */}
        <div className="flex items-center justify-between px-4 py-3 bg-[#1a1d26] border-b border-gray-800">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-red-500/80"></div>
            <div className="w-3 h-3 rounded-full bg-yellow-500/80"></div>
            <div className="w-3 h-3 rounded-full bg-green-500/80"></div>
          </div>
          <div className="text-xs font-mono text-gray-500 flex items-center gap-1">
            <Terminal size={12} />
            <span>prompt.txt</span>
          </div>
          <div className="w-10"></div> {/* Spacer */}
        </div>

        {/* Content */}
        <div className="p-6 relative">
          <pre className="font-mono text-sm text-gray-300 leading-relaxed whitespace-pre-wrap">
            {MASTER_PROMPT}
          </pre>
          
          <div className="absolute top-6 right-6">
            <button
              onClick={handleCopy}
              className={`flex items-center gap-2 px-4 py-2 rounded-md text-xs font-bold uppercase tracking-wider transition-all duration-200 border ${
                copied
                  ? 'bg-green-500/10 text-green-400 border-green-500/20'
                  : 'bg-white/5 text-gray-400 border-white/10 hover:bg-white/10 hover:text-white'
              }`}
            >
              {copied ? <Check size={14} /> : <Copy size={14} />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
        </div>
      </div>

      <div className="mt-12 flex justify-center">
        <button
          onClick={onNext}
          className="group flex items-center gap-3 bg-gray-900 hover:bg-black text-white pl-8 pr-6 py-4 rounded-full font-semibold text-lg transition-all shadow-xl hover:shadow-2xl hover:-translate-y-1"
        >
          I have the data
          <div className="bg-white/20 p-1 rounded-full group-hover:bg-white/30 transition-colors">
             <ArrowRight size={18} />
          </div>
        </button>
      </div>
    </div>
  );
};

export default PromptStep;