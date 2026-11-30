
export interface RecapData {
  username?: string;
  userImage?: string;
  yearOverview: string;
  coreThemes: string[];
  biggestWins: string[];
  biggestStruggles: string[];
  skillsGained: string[];
  mindsetEvolution: string;
  quote: string;
  oneLineSummary: string;
  
  // New High-Fidelity Fields
  evolution: {
    from: string;
    to: string;
  };
  timeline: {
    period: string; // e.g., "Jan - Feb"
    title: string;  // e.g., "Foundations"
    points: string[];
  }[];
  stats: {
    name: string;
    value: number; // 0-100
  }[];
  swot: {
    strengths: string[];
    weaknesses: string[];
  };
}

export type ThemeId = 
  | 'minimal' 
  | 'cyberpunk' 
  | 'journal' 
  | 'corporate'
  | 'hunter'
  | 'aesthetic'
  | 'bollywood'
  | 'demonslayer'
  | 'friends'
  | 'glassmorphism'
  | 'jjk'
  | 'naruto'
  | 'neobrutalism'
  | 'onepiece'
  | 'sololeveling'
  | 'suits'
  | 'harrypotter'
  | 'swiss'
  | 'spotify'
  | 'pokemon'
  | 'shinchan'
  | 'webslinger'
  | 'doomsday'
  ;

export interface ThemeConfig {
  id: ThemeId;
  name: string;
  description: string;
  colors: {
    bg: string;
    text: string;
    accent: string;
    secondary: string;
  };
  isInstagramStyle?: boolean;
}

export enum AppStep {
  PROMPT = 'PROMPT',
  INPUT = 'INPUT',
  THEME = 'THEME',
  RESULT = 'RESULT'
}
