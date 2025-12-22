
import React, { useRef, useState } from 'react';
import { RecapData, ThemeId } from '../types';
import { THEMES } from '../constants';
import { MinimalTemplate, CyberpunkTemplate, JournalTemplate, CorporateTemplate } from './RecapTemplates';
import InstagramThemeRenderer from './InstagramThemes';
import { encodeState } from '../utils/urlState';
import { RefreshCw, Printer, Check, Link as LinkIcon } from 'lucide-react';

interface Props {
  data: RecapData;
  theme: ThemeId;
  onReset: () => void;
  onBack: () => void;
}

const RecapView: React.FC<Props> = ({ data, theme, onReset, onBack }) => {
  const printRef = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);

  const currentThemeConfig = THEMES.find(t => t.id === theme);
  const isInstagram = currentThemeConfig?.isInstagramStyle;

  const getTemplate = () => {
    if (isInstagram) {
      return <InstagramThemeRenderer data={data} themeId={theme} />;
    }

    switch (theme) {
      case 'minimal': return <MinimalTemplate data={data} />;
      case 'cyberpunk': return <CyberpunkTemplate data={data} />;
      case 'journal': return <JournalTemplate data={data} />;
      case 'corporate': return <CorporateTemplate data={data} />;
      default: return <MinimalTemplate data={data} />;
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleShare = () => {
    const hash = encodeState(data, theme);
    const url = `${window.location.origin}${window.location.pathname}#share=${hash}`;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="animate-fade-in bg-gray-50 min-h-screen flex flex-col">
      {/* Control Bar */}
      <div className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-gray-200 p-4 shadow-sm no-print">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex gap-4 items-center">
            <button
              onClick={onBack}
              className="text-gray-600 hover:text-gray-900 text-sm font-medium flex items-center gap-1 transition-colors"
            >
              ← Themes
            </button>
            <div className="h-4 w-px bg-gray-300"></div>
            <button
              onClick={onReset}
              className="text-gray-500 hover:text-red-600 text-sm font-medium flex items-center gap-1 transition-colors"
            >
              <RefreshCw size={14} /> New Recap
            </button>
          </div>
          
          <div className="flex gap-3">
             <button
              onClick={handleShare}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium shadow-sm transition-all border ${
                copied 
                  ? 'bg-green-50 text-green-700 border-green-200' 
                  : 'bg-white text-gray-700 hover:bg-gray-50 border-gray-200'
              }`}
             >
               {copied ? <Check size={18} /> : <LinkIcon size={18} />}
               {copied ? 'Link Copied!' : 'Share Link'}
             </button>
             
             <button
              onClick={handlePrint}
              className="flex items-center gap-2 bg-gray-900 hover:bg-black text-white px-4 py-2 rounded-lg font-medium shadow-md transition-all active:scale-95"
             >
               <Printer size={18} />
               Save PDF
             </button>
          </div>
        </div>
      </div>

      {/* Render Area */}
      <div className={`flex-1 flex ${isInstagram ? 'overflow-x-auto justify-start items-center' : 'justify-center'} p-4 md:p-8 ${isInstagram ? 'bg-gray-900' : 'bg-gray-100'}`}>
        <div 
          ref={printRef} 
          className={`print-container origin-top transform transition-transform duration-300 ${isInstagram ? 'min-w-min' : 'w-full max-w-[800px]'}`}
        >
           {getTemplate()}
        </div>
      </div>
      
      {/* Footer */}
      <div className="text-center py-8 text-gray-400 text-xs no-print bg-white border-t border-gray-100">
        <p>Private & Secure. Data is stored in the link, not on our servers.</p>
        <p className="mt-1">Year Recap AI © {new Date().getFullYear()}</p>
      </div>
    </div>
  );
};

export default RecapView;
