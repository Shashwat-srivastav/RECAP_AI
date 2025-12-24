
import React from 'react';
import { RecapData, ThemeId } from '../types';

interface Props {
  data: RecapData;
  themeId: ThemeId;
}

const CURRENT_YEAR = new Date().getFullYear();
const SHORT_YEAR = CURRENT_YEAR.toString().slice(-2);

// --- CSS STYLES ---
const THEME_STYLES = `
/* GLOBAL RESET FOR THEMES */
.ig-theme-container { font-size: 16px; line-height: 1.5; color: #fff; }
.ig-theme-container * { box-sizing: border-box; }
.carousel-container { display: flex; gap: 40px; padding: 40px 20px; min-width: min-content; }

/* UTILS */
.stat-bar-bg { width: 100%; height: 8px; background: rgba(255,255,255,0.2); border-radius: 4px; overflow: hidden; }
.stat-bar-fill { height: 100%; transition: width 1s ease-out; }

/* === THEME: SOLO LEVELING / HUNTER === */
.theme-sololeveling .slide, .theme-hunter .slide { background: rgba(11,12,21,0.95); border: 2px solid #00a8ff; color: #fff; font-family: 'Exo 2', sans-serif; position: relative; overflow: hidden; box-shadow: 0 0 20px rgba(0, 168, 255, 0.2); }
.theme-sololeveling .slide::before, .theme-hunter .slide::before { content: ''; position: absolute; top: 0; left: 0; right: 0; height: 4px; background: #00a8ff; box-shadow: 0 0 10px #00a8ff; }
.theme-sololeveling .header, .theme-hunter .header { border-bottom: 1px solid rgba(0,168,255,0.2); margin-bottom: 20px; padding-bottom: 10px; display: flex; justify-content: space-between; align-items: center; }
.theme-sololeveling .year-tag, .theme-hunter .year-tag { font-family: 'Orbitron'; font-size: 0.7rem; color: #00a8ff; letter-spacing: 1px; text-transform: uppercase; }
.theme-sololeveling .month-title, .theme-hunter .month-title { font-family: 'Orbitron'; font-size: 2.2rem; text-shadow: 0 0 10px #00a8ff; color: #fff; margin-bottom: 5px; line-height: 1; }
.theme-sololeveling .subtitle, .theme-hunter .subtitle { font-size: 0.9rem; color: #aaa; text-transform: uppercase; letter-spacing: 2px; }
.theme-sololeveling .item, .theme-hunter .item { border-left: 2px solid rgba(0,168,255,0.3); color: #ddd; background: rgba(0, 168, 255, 0.05); padding: 8px 10px; margin-bottom: 8px; display: flex; gap: 10px; align-items: center; }
.theme-sololeveling .stat-bar-fill, .theme-hunter .stat-bar-fill { background: #00a8ff; box-shadow: 0 0 10px #00a8ff; }
.theme-sololeveling .comparison-box, .theme-hunter .comparison-box { background: rgba(0,168,255,0.05); border: 1px solid #00a8ff; padding: 15px; margin-bottom: 10px; }
.theme-sololeveling .alert-box, .theme-hunter .alert-box { border: 1px solid #00a8ff; background: rgba(0, 168, 255, 0.1); padding: 15px; font-family: 'Orbitron'; color: #00a8ff; text-align: center; margin-top: 20px; }
.theme-sololeveling .slide.cover .big-title, .theme-hunter .slide.cover .big-title { font-family: 'Orbitron'; text-shadow: 0 0 20px #00a8ff; font-size: 3.5rem; color: #fff; line-height: 1; }

/* === THEME: ONE PIECE === */
.theme-onepiece .slide { background: #f4e4bc; border: 15px solid transparent; border-image: url("data:image/svg+xml,%3Csvg width='30' height='30' viewBox='0 0 30 30' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M0 0h30v30H0z' fill='%235d4037'/%3E%3Cpath d='M2 2h26v26H2z' fill='%23f4e4bc'/%3E%3C/svg%3E") 30 stretch; font-family: 'Roboto Slab', serif; color: #2c1810; position: relative; }
.theme-onepiece .header { text-align: center; border-bottom: 3px solid #2c1810; margin-bottom: 15px; padding-bottom: 10px; }
.theme-onepiece .year-tag { font-family: 'Rye'; font-size: 1.5rem; color: #5d4037; line-height: 1; display: block; }
.theme-onepiece .item { border-bottom: 1px dashed #5d4037; padding: 8px; display: flex; gap: 10px; align-items: center; font-weight: 700; color: #2c1810; }
.theme-onepiece .wanted-big { font-family: 'Rye'; font-size: 4rem; color: #5d4037; line-height: 0.9; margin-bottom: 10px; }
.theme-onepiece .bounty-val { font-family: 'Rye'; font-size: 1.5rem; color: #2c1810; margin-top: 10px; }
.theme-onepiece .stat-bar-bg { background: #e8dcc8; border: 1px solid #5d4037; }
.theme-onepiece .stat-bar-fill { background: #8b0000; }

/* === THEME: FRIENDS === */
.theme-friends .slide { background: #f5f0e1; border: 8px solid #4a2c2a; color: #333; font-family: 'Poppins', sans-serif; position: relative; border-radius: 5px; }
.theme-friends .header { text-align: center; margin-bottom: 15px; }
.theme-friends .friends-title { font-family: 'Gloria Hallelujah'; font-size: 1.8rem; color: #4a2c2a; text-shadow: 2px 2px 0 #ffdc00; }
.theme-friends .episode { background: rgba(255,255,255,0.7); border-radius: 8px; border-left: 4px solid #ffdc00; padding: 8px 12px; display: flex; gap: 12px; align-items: center; margin-bottom: 10px; color: #333; }
.theme-friends .slide.cover { background: #9b59b6; text-align: center; color: #fff; }
.theme-friends .slide.cover .big-title { font-family: 'Gloria Hallelujah'; font-size: 2.8rem; color: #ffdc00; text-shadow: 3px 3px 0 #4a2c2a; }
.theme-friends .stat-bar-fill { background: #ffdc00; }
.theme-friends .polaroid { background: #fff; padding: 10px 10px 30px 10px; box-shadow: 2px 2px 5px rgba(0,0,0,0.2); transform: rotate(-2deg); margin: 10px 0; text-align: center; font-family: 'Gloria Hallelujah'; font-size: 0.8rem; color: #333; }

/* === THEME: SUITS === */
.theme-suits .slide { background: linear-gradient(135deg, #2c2c2c, #1a1a1a); border: 1px solid #c9a227; color: #fff; font-family: 'Montserrat', sans-serif; position: relative; }
.theme-suits .header { text-align: center; border-bottom: 1px solid rgba(201,162,39,0.3); margin-bottom: 15px; padding-bottom: 15px; }
.theme-suits .suits-title { font-family: 'Playfair Display'; font-size: 1.8rem; letter-spacing: 3px; text-transform: uppercase; color: #fff; }
.theme-suits .item { background: rgba(255,255,255,0.03); border-left: 3px solid #c9a227; color: #ccc; padding: 10px 15px; display: flex; gap: 12px; align-items: center; margin-bottom: 10px; }
.theme-suits .stat-bar-fill { background: linear-gradient(90deg, #c9a227, #e8c547); }
.theme-suits .slide.cover .big-title { font-family: 'Playfair Display'; font-size: 4rem; font-weight: 900; letter-spacing: 10px; text-transform: uppercase; color: #fff; }

/* === THEME: NEO BRUTALISM === */
.theme-neobrutalism .slide { background: #fff; border: 3px solid #000; box-shadow: 6px 6px 0 #000; color: #000; font-family: 'Space Mono', monospace; position: relative; }
.theme-neobrutalism .header-bar { background: #000; color: #fff; padding: 10px 20px; display: flex; justify-content: space-between; border-bottom: 3px solid #000; margin: -25px -25px 20px -25px; }
.theme-neobrutalism .year-tag { font-weight: 700; text-transform: uppercase; }
.theme-neobrutalism .month-title { font-family: 'Archivo Black'; font-size: 2.2rem; line-height: 0.9; text-transform: uppercase; -webkit-text-stroke: 1px #000; }
.theme-neobrutalism .item { border: 2px solid #000; background: #fff; padding: 8px; display: flex; gap: 12px; align-items: center; margin-bottom: 10px; color: #000; }
.theme-neobrutalism .stat-bar-bg { border: 2px solid #000; background: #fff; height: 12px; border-radius: 0; }
.theme-neobrutalism .stat-bar-fill { background: #ff00ff; border-right: 2px solid #000; }
.theme-neobrutalism .slide.cover { background: #ccff00; text-align: center; }
.theme-neobrutalism .sticker { position: absolute; top: 10px; right: 10px; background: #ff00ff; border: 2px solid #000; border-radius: 50%; width: 50px; height: 50px; display: flex; align-items: center; justify-content: center; font-weight: bold; transform: rotate(15deg); box-shadow: 2px 2px 0px #000; z-index: 10; color: #fff; }

/* === THEME: NARUTO === */
.theme-naruto .slide { background: #f4e4bc; border: 4px solid #1a1a1a; font-family: 'Kosugi Maru', sans-serif; position: relative; overflow: hidden; color: #1a1a1a; }
.theme-naruto .header { border-bottom: 2px dashed #1a1a1a; margin-bottom: 20px; padding-bottom: 10px; display: flex; justify-content: space-between; }
.theme-naruto .year-tag { font-family: 'Shojumaru'; color: #ff6600; font-size: 1.2rem; text-shadow: 1px 1px 0 #000; }
.theme-naruto .month-title { font-family: 'Shojumaru'; font-size: 3rem; color: #1a1a1a; text-transform: uppercase; transform: rotate(-2deg); line-height: 0.9; }
.theme-naruto .item { background: rgba(255,255,255,0.5); border-radius: 5px; padding: 8px; border: 2px solid transparent; display: flex; gap: 10px; align-items: center; font-weight: 700; margin-bottom: 10px; color: #1a1a1a; }
.theme-naruto .stat-bar-fill { background: #00bfff; }
.theme-naruto .slide.cover { background: #ff6600; text-align: center; }

/* === THEME: AESTHETIC === */
.theme-aesthetic .slide { background: #fff; border-radius: 20px; box-shadow: 0 10px 40px rgba(0,0,0,0.08); color: #2d3436; font-family: 'Montserrat', sans-serif; position: relative; overflow: hidden; border: 1px solid #eee; }
.theme-aesthetic .header { border-bottom: 1px solid #eee; margin-bottom: 20px; padding-bottom: 10px; display: flex; justify-content: space-between; }
.theme-aesthetic .month-title { font-family: 'Playfair Display'; font-size: 2rem; font-weight: 700; color: #2d3436; margin-bottom: 5px; }
.theme-aesthetic .item { border-bottom: 1px solid #f0f0f0; padding: 10px 0; display: flex; gap: 15px; align-items: center; color: #2d3436; font-weight: 500; font-size: 0.9rem; }
.theme-aesthetic .stat-bar-fill { background: #a29bfe; }
.theme-aesthetic .slide.cover { background: #fff; text-align: center; }

/* === THEME: JJK === */
.theme-jjk .slide { background: #121212; border: 2px solid #333; color: #e0e0e0; font-family: 'JetBrains Mono', monospace; position: relative; overflow: hidden; }
.theme-jjk .slide::before { content: ''; position: absolute; inset: 0; background: linear-gradient(45deg, #8a2be2, transparent, #00aaff); opacity: 0.1; pointer-events: none; }
.theme-jjk .header { border-bottom: 2px solid #333; margin-bottom: 20px; padding-bottom: 10px; display: flex; justify-content: space-between; }
.theme-jjk .item { background: rgba(255,255,255,0.03); border-left: 3px solid #333; padding: 8px; display: flex; gap: 12px; align-items: center; margin-bottom: 10px; }
.theme-jjk .stat-bar-fill { background: #8a2be2; box-shadow: 0 0 10px #8a2be2; }
.theme-jjk .slide.cover { background: #000; text-align: center; border-color: #ff0033; }

/* === THEME: SWISS === */
.theme-swiss .slide { background: #fff; border: 3px solid #000; box-shadow: 10px 10px 0 #000; color: #000; font-family: 'Inter', sans-serif; position: relative; }
.theme-swiss .header { height: 60px; display: flex; justify-content: space-between; align-items: center; padding: 0 20px; border-bottom: 3px solid #000; margin: -25px -25px 20px -25px; }
.theme-swiss .item { border-bottom: 3px solid #000; padding: 12px 0; display: flex; gap: 15px; align-items: center; font-weight: 600; color: #000; }
.theme-swiss .stat-bar-bg { border: 2px solid #000; height: 12px; border-radius: 0; background: #fff; }
.theme-swiss .stat-bar-fill { background: #000; }
.theme-swiss .slide.cover { background: #ff3b30; color: #fff; border-color: #000; }

/* === THEME: BOLLYWOOD === */
.theme-bollywood .slide { background: #f0e6d2; border: 8px solid #4e342e; color: #1a1a1a; font-family: 'Poppins', sans-serif; }
.theme-bollywood .header { border-bottom: 3px double #4e342e; margin-bottom: 15px; }
.theme-bollywood .item { border-bottom: 2px dashed #4e342e; background: rgba(255,255,255,0.3); padding: 8px; display: flex; gap: 10px; align-items: center; font-weight: 600; color: #1a1a1a; }
.theme-bollywood .stat-bar-fill { background: #d32f2f; }
.theme-bollywood .slide.cover { background: radial-gradient(circle, #ffca28 0%, #d32f2f 100%); text-align: center; }

/* === THEME: GLASSMORPHISM === */
.theme-glassmorphism .slide { background: rgba(255,255,255,0.1); backdrop-filter: blur(16px); border: 1px solid rgba(255,255,255,0.2); color: #fff; border-radius: 24px; font-family: 'Outfit', sans-serif; }
.theme-glassmorphism .item { background: rgba(255,255,255,0.05); border-radius: 12px; padding: 10px; display: flex; gap: 15px; align-items: center; margin-bottom: 10px; }
.theme-glassmorphism .stat-bar-fill { background: linear-gradient(90deg, #4cc9f0, #4361ee); }
.theme-glassmorphism .slide.cover { background: rgba(255,255,255,0.05); text-align: center; }

/* === THEME: DEMON SLAYER === */
.theme-demonslayer .slide { background: #fff; border: 8px solid #1e272e; font-family: 'Shippori Mincho', serif; color: #1e272e; }
.theme-demonslayer .header { border-bottom: 2px solid #1e272e; margin-bottom: 20px; padding-bottom: 10px; display: flex; justify-content: space-between; }
.theme-demonslayer .year-tag { font-family: 'Reggae One', system-ui; font-weight: 900; color: #1e272e; font-size: 0.9rem; letter-spacing: 2px; text-transform: uppercase; }
.theme-demonslayer .slide-number { font-weight: 700; font-size: 1rem; color: #fff; background: #1e272e; padding: 4px 10px; border-radius: 4px; }
.theme-demonslayer .month-title { font-family: 'Reggae One', system-ui; font-size: 2.5rem; line-height: 1; margin-bottom: 5px; color: #1e272e; border-left: 5px solid #2ecc71; padding-left: 15px; }
.theme-demonslayer .subtitle { font-size: 0.9rem; color: #3498db; text-transform: uppercase; letter-spacing: 1px; font-weight: 700; padding-left: 20px; }
.theme-demonslayer .item { background: #f5f5f5; border-bottom: 2px solid #ddd; padding: 10px; display: flex; gap: 12px; align-items: center; font-weight: 700; color: #1e272e; }
.theme-demonslayer .item:hover { background: #fff; border-bottom-color: #2ecc71; }
.theme-demonslayer .stat-bar-fill { background: #2ecc71; }
.theme-demonslayer .slide.cover { background: #1e272e; color: #fff; text-align: center; border-color: #2ecc71; }
.theme-demonslayer .slide.cover .big-title { font-family: 'Reggae One', system-ui; font-size: 4.5rem; line-height: 0.9; margin-bottom: 20px; color: #fff; text-shadow: 3px 3px 0px #2ecc71; }
.theme-demonslayer .slide.cover .highlight { display: block; font-size: 2.5rem; color: #2ecc71; letter-spacing: 5px; margin-top: 10px; }
.theme-demonslayer .comparison-box { background: #f5f5f5; border: 2px solid #1e272e; padding: 15px; margin-bottom: 10px; }
.theme-demonslayer .comparison-box .text-xs { color: #3498db; }
`;

// --- ICONS & ASSETS ---
const getIcons = (t: string) => {
  if (t === 'sololeveling' || t === 'hunter') return { bullet: '▶', buff: '▲', debuff: '▼' };
  if (t === 'naruto') return { bullet: '⚔️', buff: '🔥', debuff: '🩸' };
  if (t === 'demonslayer') return { bullet: '🗡️', buff: '🌊', debuff: '🕸️' };
  if (t === 'neobrutalism') return { bullet: '★', buff: '+', debuff: '-' };
  if (t === 'onepiece') return { bullet: '⚓', buff: '💪', debuff: '💀' };
  if (t === 'suits') return { bullet: '📋', buff: '📈', debuff: '⚠️' };
  if (t === 'friends') return { bullet: '☕', buff: '🎸', debuff: '🦖' };
  if (t === 'bollywood') return { bullet: '🎬', buff: '✨', debuff: '💔' };
  return { bullet: '•', buff: '✓', debuff: '✕' };
};

// --- HELPER COMPONENTS ---

const Header = ({ theme, title, number }: { theme: ThemeId, title: string, number: string }) => {
  if (theme === 'neobrutalism') {
    return (
      <div className="header-bar">
        <span className="year-tag">{title}</span>
        <span className="slide-number">{number}</span>
      </div>
    );
  }
  if (theme === 'friends') {
    return (
      <div className="header">
        <div className="friends-title" style={{fontSize: '1.5rem'}}>The One With</div>
        <div style={{fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '2px'}}>{title}</div>
      </div>
    );
  }
  if (theme === 'onepiece') {
    return (
      <div className="header">
        <div className="year-tag" style={{fontSize: '1.2rem'}}>{title === 'Timeline' ? 'LOGBOOK' : title}</div>
        <div style={{fontSize: '0.8rem', marginTop: '5px'}}>{number}</div>
      </div>
    );
  }
  if (theme === 'suits') {
    return (
      <div className="header">
        <div className="suits-title" style={{fontSize: '1.5rem'}}>{title === 'Timeline' ? 'CASE FILE' : title}</div>
        <div style={{fontSize: '0.7rem', textTransform: 'uppercase', color: '#c9a227', letterSpacing: '2px'}}>Exhibit {number}</div>
      </div>
    );
  }
  if (theme === 'sololeveling' || theme === 'hunter') {
    return (
        <div className="header">
            <span className="year-tag">SYSTEM: {title}</span>
            <span className="slide-number">{number}</span>
        </div>
    );
  }
  
  if (theme === 'demonslayer') {
    return (
      <div className="header">
        <span className="year-tag">{title}</span>
        <span className="slide-number">{number}</span>
      </div>
    );
  }
  
  return (
    <div className="header">
      <span className="year-tag">{title}</span>
      <span style={{fontWeight: 700, opacity: 0.5}}>{number}</span>
    </div>
  );
};

const RenderList = ({ items, icon, theme }: { items: string[], icon: string, theme: ThemeId }) => {
  const itemClass = theme === 'friends' ? 'episode' : 'item';
  return (
    <div className="list">
      {(items || []).map((item, i) => (
        <div key={i} className={itemClass}>
          <span className="icon text-xl">{icon}</span>
          <span className="text-sm leading-snug">{item}</span>
        </div>
      ))}
    </div>
  );
};

// --- MAIN RENDERER ---

const InstagramThemeRenderer: React.FC<Props> = ({ data, themeId }) => {
  const icons = getIcons(themeId);
  const slides = [];

  // 1. Cover Slide
  slides.push(
    <div key="cover" className="slide cover flex flex-col w-[380px] h-[650px] p-8 shrink-0 relative">
       {themeId === 'neobrutalism' && <div className="sticker">{SHORT_YEAR}</div>}
       {themeId === 'onepiece' && (
           <div className="flex flex-col items-center">
               <div className="wanted-big">WANTED</div>
               <div className="text-xl font-bold text-[#8b0000] rotate-[-2deg] mb-8 font-[Rye]">DEAD OR ALIVE</div>
               <div className="w-48 h-48 bg-gray-300 border-4 border-[#2c1810] mb-4 flex items-center justify-center">
                   <span className="text-6xl">🏴‍☠️</span>
               </div>
               <div className="font-[Rye] text-2xl uppercase tracking-widest mb-2 text-[#2c1810]">User</div>
               <div className="bounty-val">฿ {CURRENT_YEAR},000,000</div>
           </div>
       )}
       {themeId !== 'onepiece' && (
           <div className="flex flex-col items-center justify-center h-full">
               <div className="year-tag mb-4">{themeId === 'suits' ? 'PEARSON SPECTER LITT' : `${CURRENT_YEAR} RECAP`}</div>
               <h1 className="big-title mb-4 text-center">
                   {themeId === 'friends' ? `The One Where You Wrapped ${CURRENT_YEAR}` : `${CURRENT_YEAR} WRAPPED`}
                   {themeId === 'demonslayer' && <span className="highlight">SLAYER</span>}
               </h1>
               <div className="sub mt-8 px-4 py-2 border rounded-full text-xs uppercase tracking-widest text-center">
                   {data.oneLineSummary || "The Journey Continues"}
               </div>
           </div>
       )}
    </div>
  );

  // 2. Evolution Slide
  slides.push(
    <div key="evolution" className="slide flex flex-col w-[380px] h-[650px] p-8 shrink-0">
        <Header theme={themeId} title="Evolution" number="01" />
        <div className="mb-6 shrink-0">
            <h2 className="month-title text-3xl">Arc<br/>Shift</h2>
            <div className="subtitle">Character Development</div>
        </div>
        <div className="flex flex-col gap-4 mt-4 flex-1 min-h-0">
            <div className="comparison-box p-4 border rounded flex-1 min-h-0 flex flex-col">
                <div className="text-xs uppercase opacity-70 mb-2 font-bold shrink-0">Start of {CURRENT_YEAR}</div>
                <p className="text-sm leading-relaxed font-medium break-words overflow-y-auto pr-1">{data.evolution?.from || 'The Beginning'}</p>
            </div>
            <div className="text-center text-xl opacity-50 shrink-0">⬇</div>
            <div className="comparison-box p-4 border rounded flex-1 min-h-0 flex flex-col">
                <div className="text-xs uppercase opacity-70 mb-2 font-bold shrink-0">End of {CURRENT_YEAR}</div>
                <p className="text-sm leading-relaxed font-bold break-words overflow-y-auto pr-1">{data.evolution?.to || 'The Transformation'}</p>
            </div>
        </div>
    </div>
  );

  // 3. Timeline Slides
  const safeTimeline = data.timeline && data.timeline.length > 0 ? data.timeline : [
      { period: 'Jan - Mar', title: 'The Start', points: data.coreThemes?.slice(0,2) || ['Started the journey'] },
      { period: 'Apr - Jun', title: 'Building', points: data.biggestWins?.slice(0,2) || ['Kept going'] }
  ];

  for(let i = 0; i < safeTimeline.length; i += 2) {
    const p1 = safeTimeline[i];
    const p2 = safeTimeline[i+1];
    slides.push(
        <div key={`timeline-${i}`} className="slide flex flex-col w-[380px] h-[650px] p-8 shrink-0">
            <Header theme={themeId} title="Timeline" number={`0${2 + Math.floor(i/2)}`} />
            
            {p1 && (
                <div className="mb-8">
                    <div className="mb-2">
                        <h2 className="month-title text-2xl">{p1.period}</h2>
                        <div className="subtitle opacity-70">{p1.title}</div>
                    </div>
                    <RenderList items={p1.points} icon={icons.bullet} theme={themeId} />
                </div>
            )}
            
            {p2 && (
                <div>
                    <div className="mb-2">
                        <h2 className="month-title text-2xl">{p2.period}</h2>
                        <div className="subtitle opacity-70">{p2.title}</div>
                    </div>
                    <RenderList items={p2.points} icon={icons.bullet} theme={themeId} />
                </div>
            )}
        </div>
    );
  }

  // 4. Boss Fights (Struggles)
  if (data.biggestStruggles && data.biggestStruggles.length > 0) {
      slides.push(
        <div key="struggles" className="slide flex flex-col w-[380px] h-[650px] p-8 shrink-0">
            <Header theme={themeId} title="Challenges" number={`0${slides.length}`} />
            <div className="mb-6">
                <h2 className="month-title text-3xl">Boss<br/>Fights</h2>
                <div className="subtitle">Obstacles Overcome</div>
            </div>
            <div className={`p-4 border ${themeId === 'sololeveling' ? 'border-red-500 bg-red-900/20' : 'border-gray-200 bg-gray-50/10'}`}>
                <RenderList items={data.biggestStruggles} icon={icons.debuff} theme={themeId} />
            </div>
        </div>
      );
  }

  // 5. Stats
  slides.push(
    <div key="stats" className="slide flex flex-col w-[380px] h-[650px] p-8 shrink-0">
        <Header theme={themeId} title="Stats" number={`0${slides.length}`} />
        <div className="mb-6">
            <h2 className="month-title text-3xl">Power<br/>Levels</h2>
            <div className="subtitle">Attributes</div>
        </div>
        <div className="flex flex-col gap-5 mt-2">
            {(data.stats || []).map((stat, i) => (
                <div key={i}>
                    <div className="flex justify-between text-xs uppercase font-bold mb-1 opacity-80">
                        <span>{stat.name}</span>
                        <span>{stat.value}/100</span>
                    </div>
                    <div className="stat-bar-bg">
                        <div className="stat-bar-fill" style={{width: `${stat.value}%`}}></div>
                    </div>
                </div>
            ))}
        </div>
    </div>
  );

  // 6. Obsessions / Mindset
  slides.push(
    <div key="obsessions" className="slide flex flex-col w-[380px] h-[650px] p-8 shrink-0">
        <Header theme={themeId} title="Mindset" number={`0${slides.length}`} />
        <div className="mb-6">
            <h2 className="month-title text-3xl">Deep<br/>Dive</h2>
            <div className="subtitle">Philosophy</div>
        </div>
        
        <div className="comparison-box p-6 border rounded relative mt-4">
            <div className="text-4xl absolute -top-4 -left-2 opacity-30">❝</div>
            <p className="text-lg font-medium italic leading-relaxed mb-4 relative z-10">
                {data.mindsetEvolution || "Weaponised restlessness, architecting himself into something inevitable."}
            </p>
            <div className="h-px w-full bg-current opacity-20 my-4"></div>
            <p className="text-sm opacity-80 leading-relaxed">
                {data.quote || "A mind that refuses to sit still — always tearing itself down and rebuilding stronger."}
            </p>
        </div>
    </div>
  );

  // 7. SWOT
  slides.push(
    <div key="swot" className="slide flex flex-col w-[380px] h-[650px] p-8 shrink-0">
        <Header theme={themeId} title="Analysis" number={`0${slides.length}`} />
        <div className="mb-6">
            <h2 className="month-title text-3xl">Traits</h2>
            <div className="subtitle">Buffs & Debuffs</div>
        </div>
        
        <div className="mb-8">
            <h3 className="text-xs font-bold uppercase opacity-70 mb-3 border-b pb-1 inline-block">Strengths</h3>
            <RenderList items={data.swot?.strengths || []} icon={icons.buff} theme={themeId} />
        </div>
        
        <div>
            <h3 className="text-xs font-bold uppercase opacity-70 mb-3 border-b pb-1 inline-block">Weaknesses</h3>
            <RenderList items={data.swot?.weaknesses || []} icon={icons.debuff} theme={themeId} />
        </div>
    </div>
  );

  // 8. Finale
  slides.push(
    <div key="finale" className="slide cover flex flex-col w-[380px] h-[650px] p-8 shrink-0 justify-center items-center text-center">
        <div className="year-tag mb-4">FINAL VERDICT</div>
        <div className="text-2xl font-bold mb-8 italic">"{data.oneLineSummary}"</div>
        <div className="w-16 h-1 bg-current mb-8"></div>
        <div className="text-sm uppercase tracking-widest font-bold">See You In</div>
        <div className="text-6xl font-black mt-2">{CURRENT_YEAR + 1}</div>
    </div>
  );

  return (
    <div className={`instagram-theme-root theme-${themeId} ig-theme-container`}>
      <style>{THEME_STYLES}</style>
      <div className="carousel-container">
        {slides}
      </div>
    </div>
  );
};

export default InstagramThemeRenderer;
