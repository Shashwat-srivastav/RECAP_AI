import React from 'react';
import { THEMES } from '../constants';
import { ThemeId } from '../types';
import { Check, Palette } from 'lucide-react';

interface Props {
  currentTheme: ThemeId;
  onSelect: (id: ThemeId) => void;
  onNext: () => void;
  onBack: () => void;
}

const ThemeSelector: React.FC<Props> = ({ currentTheme, onSelect, onNext, onBack }) => {
  return (
    <div className="max-w-7xl mx-auto animate-fade-in-up pb-20">
      <div className="text-center mb-16">
        <h2 className="text-4xl font-extrabold text-gray-900 tracking-tight mb-3">
          Step 3: The Aesthetic
        </h2>
        <p className="text-gray-500 font-medium">
          Choose the lens through which your year will be remembered.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 px-4">
        {THEMES.map((theme) => {
          const Icon = theme.icon;
          const isSelected = currentTheme === theme.id;
          
          return (
            <button
              key={theme.id}
              onClick={() => onSelect(theme.id)}
              className={`group relative flex flex-col h-full text-left transition-all duration-300 rounded-2xl overflow-hidden ${
                isSelected
                  ? 'ring-4 ring-black ring-offset-4 shadow-2xl scale-[1.02] z-10'
                  : 'hover:scale-[1.02] hover:shadow-xl opacity-80 hover:opacity-100'
              }`}
            >
              {/* Theme Preview "Card" */}
              <div className={`h-40 ${theme.colors.bg.startsWith('#') ? '' : theme.colors.bg} relative w-full flex items-center justify-center`} style={theme.colors.bg.startsWith('#') ? { backgroundColor: theme.colors.bg } : {}}>
                 <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-black/20 to-transparent"></div>
                 <Icon size={48} className={`${isSelected ? 'text-black' : 'text-gray-600'} drop-shadow-md transition-colors`} />
                 
                 {isSelected && (
                   <div className="absolute top-4 right-4 bg-black text-white p-1.5 rounded-full shadow-lg">
                     <Check size={14} strokeWidth={4} />
                   </div>
                 )}
              </div>

              {/* Theme Details */}
              <div className="flex-1 bg-white p-6 border-x border-b border-gray-200 rounded-b-2xl">
                <div className="flex items-center gap-2 mb-2">
                  <h3 className="font-bold text-gray-900 text-lg tracking-tight">
                    {theme.name}
                  </h3>
                  {theme.isInstagramStyle && (
                    <span className="px-2 py-0.5 bg-pink-100 text-pink-700 text-[10px] font-bold uppercase rounded-full">
                      IG
                    </span>
                  )}
                </div>
                
                <p className="text-sm text-gray-500 leading-relaxed mb-4">
                  {theme.description}
                </p>

                {/* Color Swatches */}
                <div className="flex gap-2 mt-auto pt-4 border-t border-gray-50">
                   <div className="w-4 h-4 rounded-full border border-gray-200" style={{backgroundColor: theme.colors.bg.replace('bg-', '')}}></div>
                   <div className="w-4 h-4 rounded-full border border-gray-200" style={{backgroundColor: theme.colors.accent.replace('text-', '')}}></div>
                   <div className="w-4 h-4 rounded-full border border-gray-200" style={{backgroundColor: theme.colors.secondary.replace('text-', '')}}></div>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      <div className="fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-lg border-t border-gray-200 p-6 flex justify-between items-center z-50">
         <div className="max-w-7xl mx-auto w-full flex justify-between items-center">
            <button
              onClick={onBack}
              className="text-gray-500 hover:text-black font-semibold text-sm transition-colors"
            >
              ← Back
            </button>
            <div className="text-sm font-mono text-gray-400 hidden md:block">
               THEME: <span className="text-black font-bold uppercase">{currentTheme}</span>
            </div>
            <button
              onClick={onNext}
              className="bg-black hover:bg-gray-800 text-white px-8 py-3 rounded-lg font-bold text-sm tracking-wide shadow-lg transition-all"
            >
              RENDER ARTIFACT
            </button>
         </div>
      </div>
    </div>
  );
};

export default ThemeSelector;