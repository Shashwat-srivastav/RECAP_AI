
import React from 'react';
import { RecapData } from '../types';
import { Quote, TrendingUp, TrendingDown, Target, Brain, Award } from 'lucide-react';

interface TemplateProps {
  data: RecapData;
}

const CURRENT_YEAR = new Date().getFullYear();

// ==========================================
// MINIMAL THEME
// ==========================================
export const MinimalTemplate: React.FC<TemplateProps> = ({ data }) => {
  return (
    <div className="bg-white text-gray-900 font-sans p-8 md:p-16 max-w-[800px] mx-auto min-h-[1000px] shadow-2xl relative">
       <div className="absolute top-0 left-0 w-full h-2 bg-black"></div>
       
       <header className="mb-16">
         <h1 className="text-6xl font-extrabold tracking-tighter mb-4">{CURRENT_YEAR}</h1>
         <div className="h-px w-24 bg-black mb-8"></div>
         <p className="text-2xl font-light leading-relaxed text-gray-600">
           {data.oneLineSummary}
         </p>
       </header>

       <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-16">
          <div>
            <h2 className="text-xs font-bold uppercase tracking-widest mb-4 text-gray-400">Overview</h2>
            <p className="text-lg leading-relaxed font-serif text-gray-800">{data.yearOverview}</p>
          </div>
          <div>
             <h2 className="text-xs font-bold uppercase tracking-widest mb-4 text-gray-400">Themes</h2>
             <div className="flex flex-wrap gap-2">
               {data.coreThemes.map((theme, i) => (
                 <span key={i} className="px-3 py-1 bg-gray-100 text-sm font-medium rounded-md">{theme}</span>
               ))}
             </div>
          </div>
       </div>

       <div className="mb-16">
          <h2 className="text-3xl font-bold mb-8">Highlights</h2>
          <div className="grid grid-cols-1 gap-6">
             {data.biggestWins.slice(0,3).map((win, i) => (
               <div key={i} className="flex items-start gap-4">
                  <span className="font-mono text-sm text-gray-300 mt-1">0{i+1}</span>
                  <p className="text-xl font-medium">{win}</p>
               </div>
             ))}
          </div>
       </div>

       <div className="bg-gray-50 p-10 mb-16 rounded-xl border border-gray-100">
          <Quote className="text-gray-300 mb-4" size={32} />
          <blockquote className="text-3xl font-serif italic text-gray-800 leading-normal">
            "{data.quote}"
          </blockquote>
       </div>

       <div className="grid grid-cols-2 gap-8 border-t border-gray-100 pt-12">
          <div>
            <h3 className="font-bold mb-4 flex items-center gap-2"><Brain size={16}/> Skills Gained</h3>
            <ul className="text-gray-600 space-y-2">
              {data.skillsGained.slice(0,4).map((skill, i) => <li key={i}>{skill}</li>)}
            </ul>
          </div>
          <div>
            <h3 className="font-bold mb-4 flex items-center gap-2"><Target size={16}/> Mindset</h3>
            <p className="text-gray-600 text-sm">{data.mindsetEvolution}</p>
          </div>
       </div>
    </div>
  );
};

// ==========================================
// CYBERPUNK THEME
// ==========================================
export const CyberpunkTemplate: React.FC<TemplateProps> = ({ data }) => {
  return (
    <div className="bg-[#050505] text-[#e0e0e0] font-mono p-8 md:p-12 max-w-[800px] mx-auto min-h-[1000px] shadow-2xl relative overflow-hidden border-x-4 border-[#ff0055]">
       <div className="scanlines"></div>
       
       <div className="relative z-10">
         <header className="mb-12 flex justify-between items-end border-b border-[#333] pb-6">
           <div>
             <h1 className="text-5xl md:text-7xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-[#00f3ff] to-[#00ff9d] tracking-tighter" style={{ textShadow: '0 0 20px rgba(0, 243, 255, 0.5)' }}>
               RECAP_{CURRENT_YEAR.toString().slice(-2)}
             </h1>
             <p className="text-[#ff0055] mt-2 font-bold tracking-widest text-sm">SYSTEM_LOG_ANALYSIS_COMPLETE</p>
           </div>
           <div className="text-right hidden md:block">
             <div className="text-xs text-[#00f3ff] mb-1">ID: USER_001</div>
             <div className="text-xs text-[#00f3ff]">STATUS: ONLINE</div>
           </div>
         </header>

         <div className="bg-[#111] border border-[#333] p-6 mb-10 relative">
            <div className="absolute top-0 left-0 w-2 h-2 bg-[#00ff9d]"></div>
            <div className="absolute top-0 right-0 w-2 h-2 bg-[#00ff9d]"></div>
            <div className="absolute bottom-0 left-0 w-2 h-2 bg-[#00ff9d]"></div>
            <div className="absolute bottom-0 right-0 w-2 h-2 bg-[#00ff9d]"></div>
            
            <p className="text-[#00ff9d] mb-2 text-xs uppercase">[Summary_Data]</p>
            <p className="text-lg md:text-xl leading-relaxed">{data.oneLineSummary}</p>
         </div>

         <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
            <div className="space-y-6">
               <h2 className="text-2xl font-bold text-[#ff0055] border-l-4 border-[#ff0055] pl-4">CORE_THEMES</h2>
               <div className="flex flex-col gap-3">
                 {data.coreThemes.map((theme, i) => (
                   <div key={i} className="bg-[#0a0a0f] border border-[#333] p-3 text-sm text-[#00f3ff] hover:bg-[#1a1a20] transition-colors">
                     {`> ${theme}`}
                   </div>
                 ))}
               </div>
            </div>
            
            <div className="space-y-6">
               <h2 className="text-2xl font-bold text-[#00ff9d] border-l-4 border-[#00ff9d] pl-4">DATA_STREAM</h2>
               <p className="text-sm text-gray-400 leading-relaxed border-l border-[#222] pl-4">
                 {data.yearOverview}
               </p>
            </div>
         </div>

         <div className="mb-12">
            <div className="flex items-center gap-4 mb-6">
              <TrendingUp className="text-[#00f3ff]" />
              <h2 className="text-2xl font-bold">SYSTEM_UPGRADES</h2>
            </div>
            <div className="grid grid-cols-1 gap-4">
              {data.biggestWins.map((win, i) => (
                <div key={i} className="flex items-center gap-4 group">
                  <div className="w-12 h-12 flex items-center justify-center bg-[#111] border border-[#333] text-[#ff0055] font-bold text-xl group-hover:border-[#ff0055] transition-colors">
                    {i+1}
                  </div>
                  <div className="flex-1 bg-[#0a0a0f] p-3 border-b border-[#333]">
                    {win}
                  </div>
                </div>
              ))}
            </div>
         </div>

         <footer className="mt-16 pt-8 border-t border-[#333] flex justify-between items-center text-xs text-gray-600">
           <div>Generated by RECAP_AI_KERNEL</div>
           <div className="font-mono">Processing Time: 0.042ms</div>
         </footer>
       </div>
    </div>
  );
};

// ==========================================
// JOURNAL THEME
// ==========================================
export const JournalTemplate: React.FC<TemplateProps> = ({ data }) => {
  return (
    <div className="bg-[#f7f4e9] text-[#2c2929] font-serif p-8 md:p-16 max-w-[800px] mx-auto min-h-[1000px] shadow-2xl relative" style={{ backgroundImage: 'radial-gradient(#e5e5e5 1px, transparent 1px)', backgroundSize: '20px 20px' }}>
      
      {/* Tape effect */}
      <div className="absolute top-4 left-1/2 transform -translate-x-1/2 w-32 h-8 bg-[#e8e0c5] opacity-80 rotate-1 shadow-sm"></div>

      <header className="text-center mb-16 relative">
        <h1 className="text-5xl md:text-7xl font-display italic text-[#d45d5d] mb-4">My Year</h1>
        <p className="font-sans text-sm tracking-widest uppercase border-b-2 border-[#d45d5d] inline-block pb-1">
          A Retrospective - {CURRENT_YEAR}
        </p>
      </header>

      <div className="bg-white p-8 shadow-md rotate-1 mb-12 transform hover:rotate-0 transition-transform duration-500">
        <p className="text-xl md:text-2xl leading-loose font-display italic text-center text-[#4a4a4a]">
          "{data.quote}"
        </p>
      </div>

      <div className="flex flex-col md:flex-row gap-12 mb-12">
        <div className="flex-1">
          <h2 className="font-display text-2xl mb-4 text-[#d45d5d]">The Story</h2>
          <p className="text-lg leading-relaxed text-gray-700">
            {data.yearOverview}
          </p>
        </div>
        <div className="w-full md:w-1/3 bg-[#fff9f0] p-6 border border-[#eaddcf] shadow-sm -rotate-1">
          <h3 className="font-sans font-bold uppercase text-xs mb-4 text-[#8c8c8c]">Obsessions</h3>
          <ul className="space-y-3">
            {data.coreThemes.map((theme, i) => (
              <li key={i} className="flex items-center gap-2 text-sm font-medium">
                <span className="w-2 h-2 rounded-full bg-[#d45d5d]"></span>
                {theme}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mb-12">
         <h2 className="font-display text-3xl mb-6 text-center">Moments of Note</h2>
         <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white p-6 shadow-sm border-l-4 border-[#76a88e]">
              <h3 className="font-sans font-bold text-sm text-[#76a88e] mb-3 uppercase">Wins</h3>
              <ul className="list-disc list-inside space-y-2 text-sm">
                {data.biggestWins.map((w, i) => <li key={i}>{w}</li>)}
              </ul>
            </div>
            <div className="bg-white p-6 shadow-sm border-l-4 border-[#e08e79]">
              <h3 className="font-sans font-bold text-sm text-[#e08e79] mb-3 uppercase">Learnings</h3>
              <ul className="list-disc list-inside space-y-2 text-sm">
                {data.skillsGained.map((w, i) => <li key={i}>{w}</li>)}
              </ul>
            </div>
         </div>
      </div>
      
      <div className="text-center font-handwriting text-gray-500 text-sm mt-16 pt-8 border-t border-[#e5e5e5]">
         <p>{data.oneLineSummary}</p>
      </div>
    </div>
  );
};

// ==========================================
// CORPORATE THEME
// ==========================================
export const CorporateTemplate: React.FC<TemplateProps> = ({ data }) => {
  return (
    <div className="bg-slate-50 text-slate-900 font-sans p-10 md:p-20 max-w-[800px] mx-auto min-h-[1000px] shadow-2xl relative">
       <div className="absolute top-0 left-0 w-full h-4 bg-blue-800"></div>

       <header className="flex justify-between items-start mb-20">
         <div>
           <h1 className="text-4xl font-bold text-slate-900 mb-2">Annual Performance Review</h1>
           <p className="text-slate-500 text-lg">Personal Development & Achievements</p>
         </div>
         <div className="bg-slate-200 px-4 py-2 rounded text-slate-700 font-bold text-sm">
           FY {CURRENT_YEAR}
         </div>
       </header>

       <div className="grid grid-cols-3 gap-8 mb-16">
          <div className="col-span-2">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 border-b border-slate-200 pb-2">Executive Summary</h3>
            <p className="text-slate-700 leading-relaxed text-justify">
              {data.yearOverview}
            </p>
          </div>
          <div className="bg-white p-6 rounded shadow-sm border border-slate-100">
             <h3 className="text-xs font-bold text-blue-800 uppercase tracking-wider mb-4">Key Metrics</h3>
             <div className="space-y-4">
                <div>
                   <div className="text-xs text-slate-500">Primary Focus</div>
                   <div className="font-semibold text-slate-900">{data.coreThemes[0]}</div>
                </div>
                <div>
                   <div className="text-xs text-slate-500">Status</div>
                   <div className="font-semibold text-green-600">Completed</div>
                </div>
             </div>
          </div>
       </div>

       <div className="mb-12">
         <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-6 border-b border-slate-200 pb-2">Achievement Log</h3>
         <div className="grid grid-cols-1 gap-4">
           {data.biggestWins.map((win, i) => (
             <div key={i} className="flex items-center p-4 bg-white border border-slate-200 rounded-lg shadow-sm">
               <Award className="text-blue-600 mr-4" size={24} />
               <span className="font-medium text-slate-800">{win}</span>
             </div>
           ))}
         </div>
       </div>

       <div className="grid grid-cols-2 gap-12 mb-16">
          <div>
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Competency Growth</h3>
            <ul className="space-y-3">
              {data.skillsGained.map((skill, i) => (
                <li key={i} className="flex items-center gap-2 text-sm text-slate-700">
                  <div className="w-1.5 h-1.5 bg-blue-500 rounded-full"></div>
                  {skill}
                </li>
              ))}
            </ul>
          </div>
          <div>
             <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Strategic Outlook</h3>
             <p className="text-sm text-slate-600 italic border-l-2 border-slate-300 pl-4">
               "{data.quote}"
             </p>
          </div>
       </div>
       
       <footer className="text-center text-xs text-slate-400 pt-8 border-t border-slate-200">
         Confidential Personal Report • Generated via YearRecapAI
       </footer>
    </div>
  );
};
