
import React, { useState, useEffect } from 'react';
import PromptStep from './components/PromptStep';
import InputStep from './components/InputStep';
import ThemeSelector from './components/ThemeSelector';
import RecapView from './components/RecapView';
import { RecapData, ThemeId, AppStep } from './types';
import { Sparkles, Hexagon } from 'lucide-react';
import { decodeState } from './utils/urlState';
import Snowfall from './components/Snowfall';
import { recommendThemes } from './utils/recommend';

const App: React.FC = () => {
  const [step, setStep] = useState<AppStep>(AppStep.PROMPT);
  const [recapData, setRecapData] = useState<RecapData | null>(null);
  const [theme, setTheme] = useState<ThemeId>('minimal');

  // Check for shared link on mount
  useEffect(() => {
    const hash = window.location.hash;
    if (hash && hash.includes('share=')) {
      const encoded = hash.split('share=')[1];
      const decoded = decodeState(encoded);
      if (decoded) {
        setRecapData(decoded.data);
        setTheme(decoded.themeId);
        setStep(AppStep.RESULT);
        // Clean URL without refresh
        window.history.replaceState(null, '', window.location.pathname);
      }
    }
  }, []);

  const handleRecapParsed = (data: RecapData) => {
    setRecapData(data);
    // Preselect the best match so the picker never starts empty (user can change it).
    const best = recommendThemes(data)[0];
    if (best) setTheme(best.id);
    setStep(AppStep.THEME);
  };

  const handleThemeSelected = (id: ThemeId) => {
    setTheme(id);
  };

  const handleFinalize = () => {
    setStep(AppStep.RESULT);
  };

  const handleReset = () => {
    if (window.confirm("Start a new legacy? Current data will be lost.")) {
      setRecapData(null);
      setStep(AppStep.PROMPT);
    }
  };

  return (
    <div className="min-h-screen font-sans selection:bg-black selection:text-white relative">
      <Snowfall />
      
      {/* Elite Header */}
      {step !== AppStep.RESULT && (
        <header className="fixed top-0 left-0 right-0 py-6 px-8 flex justify-between items-center z-40 pointer-events-none">
          <div className="flex items-center gap-2 pointer-events-auto cursor-default">
            <Hexagon size={24} className="text-black fill-black" />
            <span className="font-bold text-lg tracking-tighter text-gray-900">RECAP_AI</span>
          </div>
          
          <div className="hidden md:flex items-center gap-2 text-[10px] font-mono font-bold tracking-widest text-gray-300">
            <span className={step === AppStep.PROMPT ? "text-black" : ""}>01.SOURCE</span>
            <span>—</span>
            <span className={step === AppStep.INPUT ? "text-black" : ""}>02.CONTEXT</span>
            <span>—</span>
            <span className={step === AppStep.THEME ? "text-black" : ""}>03.STYLE</span>
          </div>
        </header>
      )}

      <main className={`pt-32 pb-20 px-6 ${step === AppStep.RESULT ? 'pt-0 px-0 pb-0' : ''}`}>
        {step === AppStep.PROMPT && (
          <PromptStep onNext={() => setStep(AppStep.INPUT)} />
        )}

        {step === AppStep.INPUT && (
          <InputStep 
            onNext={handleRecapParsed} 
            onBack={() => setStep(AppStep.PROMPT)}
          />
        )}

        {step === AppStep.THEME && recapData && (
          <ThemeSelector 
            data={recapData}
            currentTheme={theme}
            onSelect={handleThemeSelected}
            onNext={handleFinalize}
            onBack={() => setStep(AppStep.INPUT)}
          />
        )}

        {step === AppStep.RESULT && recapData && (
          <RecapView 
            data={recapData} 
            theme={theme} 
            onReset={handleReset}
            onBack={() => setStep(AppStep.THEME)}
          />
        )}
      </main>

      {step !== AppStep.RESULT && (
        <div className="fixed bottom-6 right-6 z-40 transition-transform hover:-translate-y-1 hidden md:block">
          <a 
            href="https://www.producthunt.com/products/recap-ai-2?embed=true&utm_source=badge-featured&utm_medium=badge&utm_campaign=badge-recap-ai-2" 
            target="_blank" 
            rel="noopener noreferrer"
          >
            <img 
              src="https://api.producthunt.com/widgets/embed-image/v1/featured.svg?post_id=1054948&theme=light&t=1766989664063" 
              alt="Recap AI - Turn a year of AI chats into a cinematic recap | Product Hunt" 
              width="250" 
              height="54" 
            />
          </a>
        </div>
      )}
    </div>
  );
};

export default App;
