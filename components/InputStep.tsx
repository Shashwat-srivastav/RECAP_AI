import React, { useState } from 'react';
import { ArrowRight, AlertTriangle, Command } from 'lucide-react';
import { parseRecap, validateRecap } from '../utils/parser';
import { RecapData } from '../types';

interface Props {
  onNext: (data: RecapData) => void;
  onBack: () => void;
}

const InputStep: React.FC<Props> = ({ onNext, onBack }) => {
  const [text, setText] = useState('');
  const [errors, setErrors] = useState<string[]>([]);

  const handleProcess = () => {
    if (!text.trim()) {
      setErrors(["Input buffer empty. Paste the AI response."]);
      return;
    }

    const data = parseRecap(text);
    const validationErrors = validateRecap(data);

    if (validationErrors.length > 0) {
      setErrors(validationErrors);
    } else {
      setErrors([]);
      onNext(data);
    }
  };

  return (
    <div className="max-w-4xl mx-auto animate-fade-in-up">
      <div className="mb-8 flex flex-col md:flex-row justify-between items-end gap-4">
        <div>
          <h2 className="text-4xl font-extrabold text-gray-900 tracking-tight">
            Step 2: The Context
          </h2>
          <p className="text-gray-500 mt-2 font-medium">
            Paste the raw output below. We'll parse the signal from the noise.
          </p>
        </div>
        
        {/* Quick Action Hints */}
        <div className="hidden md:flex items-center gap-4 text-xs font-mono text-gray-400">
           <span className="flex items-center gap-1 bg-gray-100 px-2 py-1 rounded"><Command size={10}/> V</span> to paste
        </div>
      </div>

      <div className="relative group">
        <div className="absolute -inset-0.5 bg-gradient-to-r from-gray-200 to-gray-300 rounded-2xl opacity-50 group-hover:opacity-100 transition duration-500 blur"></div>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Paste AI response here..."
          className="relative w-full h-[500px] p-8 rounded-xl bg-white border-none focus:ring-0 text-gray-800 font-mono text-sm leading-relaxed resize-none shadow-sm placeholder:text-gray-300"
          spellCheck={false}
        />
      </div>

      {errors.length > 0 && (
        <div className="mt-6 bg-amber-50 border-l-4 border-amber-500 p-4 rounded-r-md animate-fade-in-up">
          <div className="flex items-start gap-3">
            <AlertTriangle className="text-amber-500 mt-0.5" size={20} />
            <div className="flex-1">
              <h4 className="text-amber-900 font-bold text-sm uppercase tracking-wide mb-1">Parsing Error</h4>
              <ul className="list-disc list-inside text-amber-700 text-sm space-y-1">
                {errors.map((err, i) => (
                  <li key={i}>{err}</li>
                ))}
              </ul>
              <button 
                onClick={() => onNext(parseRecap(text))}
                className="mt-3 text-xs font-bold text-amber-800 underline hover:text-amber-950 uppercase tracking-wider"
              >
                Proceed Anyway
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="mt-10 flex justify-between items-center border-t border-gray-100 pt-8">
        <button
          onClick={onBack}
          className="text-gray-400 hover:text-gray-900 font-semibold text-sm transition-colors"
        >
          ← Back
        </button>
        <button
          onClick={handleProcess}
          disabled={!text.trim()}
          className="group flex items-center gap-2 bg-black hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed text-white px-8 py-3 rounded-lg font-bold text-sm tracking-wide transition-all"
        >
          GENERATE RECAP
          <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
        </button>
      </div>
    </div>
  );
};

export default InputStep;