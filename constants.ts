
import { ThemeConfig } from './types';
import { Sparkles, Terminal, BookOpen, Briefcase, Sword, Palette, Film, Skull, Coffee, Layers, Zap, Flame, Box, Anchor, Shield, LayoutGrid, Music, Wand, Scroll } from 'lucide-react';

export const MASTER_PROMPT = `Analyze my chat history/input from this year. Generate a personalized year recap in strict JSON format.
Do not include markdown formatting (like \`\`\`json). Just return the raw JSON object.

Structure the JSON exactly like this:
{
  "oneLineSummary": "A short, punchy 5-7 word tagline for the year.",
  "yearOverview": "A 2-sentence summary of the entire year.",
  "quote": "A short, defining quote for the year.",
  "evolution": {
    "from": "The person at the start of the year (1 sentence)",
    "to": "The person at the end of the year (1 sentence)"
  },
  "coreThemes": ["Theme 1", "Theme 2", "Theme 3"],
  "biggestWins": ["Win 1", "Win 2", "Win 3"],
  "skillsGained": ["Skill 1", "Skill 2", "Skill 3"],
  "stats": [
    { "name": "Ambition", "value": 85 },
    { "name": "Resilience", "value": 90 },
    { "name": "Creativity", "value": 75 },
    { "name": "Discipline", "value": 60 },
    { "name": "Social", "value": 50 },
    { "name": "Energy", "value": 80 }
  ],
  "timeline": [
    { "period": "Jan - Mar", "title": "The Beginning", "points": ["Point 1", "Point 2"] },
    { "period": "Apr - Jun", "title": "The Grind", "points": ["Point 1", "Point 2"] },
    { "period": "Jul - Sep", "title": "The Breakthrough", "points": ["Point 1", "Point 2"] },
    { "period": "Oct - Dec", "title": "The Finale", "points": ["Point 1", "Point 2"] }
  ],
  "swot": {
    "strengths": ["Strength 1", "Strength 2"],
    "weaknesses": ["Weakness 1", "Weakness 2"]
  }
}
`;

export const THEMES: (ThemeConfig & { icon: any })[] = [
  {
    id: 'minimal',
    name: 'Modern Minimal',
    description: 'Clean, Swiss-style typography with plenty of whitespace.',
    colors: { bg: 'bg-white', text: 'text-gray-900', accent: 'text-black', secondary: 'text-gray-500' },
    icon: Sparkles
  },

  {
    id: 'cyberpunk',
    name: 'Neon Future',
    description: 'High contrast, dark mode, digital glitches, and neon accents.',
    colors: { bg: 'bg-cyber-black', text: 'text-gray-200', accent: 'text-cyber-neon', secondary: 'text-cyber-blue' },
    icon: Terminal
  },
  {
    id: 'journal',
    name: 'Paper Scrapbook',
    description: 'Warm tones, serif fonts, and a tactile paper feel.',
    colors: { bg: 'bg-journal-paper', text: 'text-journal-ink', accent: 'text-journal-accent', secondary: 'text-stone-600' },
    icon: BookOpen
  },
  {
    id: 'corporate',
    name: 'Executive',
    description: 'Professional, structured, and trustworthy.',
    colors: { bg: 'bg-slate-50', text: 'text-slate-900', accent: 'text-blue-700', secondary: 'text-slate-600' },
    icon: Briefcase
  },
  {
    id: 'sololeveling',
    name: 'System Leveling',
    description: 'Gamified system interface with blue holographic aesthetics.',
    colors: { bg: 'bg-black', text: 'text-blue-400', accent: 'text-blue-500', secondary: 'text-gray-500' },
    icon: Shield,
    isInstagramStyle: true
  },
  {
    id: 'friends',
    name: 'Central Perk',
    description: 'The 90s sitcom vibe with eclectic colors and handwritten fonts.',
    colors: { bg: 'bg-[#4a2c2a]', text: 'text-yellow-400', accent: 'text-red-500', secondary: 'text-purple-500' },
    icon: Coffee,
    isInstagramStyle: true
  },
  {
    id: 'hunter',
    name: 'Hunter System',
    description: 'Dark, edgy, high-contrast interface.',
    colors: { bg: 'bg-black', text: 'text-gray-100', accent: 'text-blue-600', secondary: 'text-red-600' },
    icon: Sword,
    isInstagramStyle: true
  },
  {
    id: 'aesthetic',
    name: 'Soft Aesthetic',
    description: 'Dreamy, soft gradients and elegant typography.',
    colors: { bg: 'bg-rose-50', text: 'text-gray-800', accent: 'text-rose-400', secondary: 'text-purple-300' },
    icon: Palette,
    isInstagramStyle: true
  },
  {
    id: 'pokemon',
    name: 'Pocket Monster',
    description: 'Retro gameboy style with pixel art aesthetics.',
    colors: { bg: 'bg-red-600', text: 'text-white', accent: 'text-yellow-400', secondary: 'text-blue-500' },
    icon: Zap,
    isInstagramStyle: true
  },
  {
    id: 'bollywood',
    name: 'Cinema Poster',
    description: 'Hand-painted vintage Bollywood poster style.',
    colors: { bg: 'bg-yellow-500', text: 'text-red-800', accent: 'text-yellow-300', secondary: 'text-black' },
    icon: Film,
    isInstagramStyle: true
  },
  {
    id: 'demonslayer',
    name: 'Slayer Corps',
    description: 'Traditional Japanese patterns with elemental effects.',
    colors: { bg: 'bg-black', text: 'text-white', accent: 'text-green-500', secondary: 'text-red-500' },
    icon: Flame,
    isInstagramStyle: true
  },
  {
    id: 'glassmorphism',
    name: 'Glass OS',
    description: 'Frosted glass, gradients, and floating elements.',
    colors: { bg: 'bg-blue-900', text: 'text-white', accent: 'text-blue-300', secondary: 'text-purple-400' },
    icon: Layers,
    isInstagramStyle: true
  },
  {
    id: 'jjk',
    name: 'Cursed Energy',
    description: 'Chaotic, dark, and gritty supernatural aesthetic.',
    colors: { bg: 'bg-black', text: 'text-purple-400', accent: 'text-red-600', secondary: 'text-blue-500' },
    icon: Skull,
    isInstagramStyle: true
  },
  {
    id: 'naruto',
    name: 'Ninja Scroll',
    description: 'Scroll textures, vibrant orange, and ninja ranks.',
    colors: { bg: 'bg-orange-500', text: 'text-black', accent: 'text-yellow-400', secondary: 'text-blue-500' },
    icon: Zap,
    isInstagramStyle: true
  },
  {
    id: 'neobrutalism',
    name: 'Neo-Brutal',
    description: 'High contrast, bold borders, and acid colors.',
    colors: { bg: 'bg-yellow-200', text: 'text-black', accent: 'text-pink-500', secondary: 'text-green-500' },
    icon: Box,
    isInstagramStyle: true
  },
  {
    id: 'onepiece',
    name: 'Grand Line',
    description: 'Wanted posters, parchment, and adventure.',
    colors: { bg: 'bg-[#f4e4bc]', text: 'text-[#2c1810]', accent: 'text-[#8b0000]', secondary: 'text-[#5d4037]' },
    icon: Anchor,
    isInstagramStyle: true
  },
  {
    id: 'suits',
    name: 'Legal Eagle',
    description: 'Sophisticated, sharp, corporate legal aesthetic.',
    colors: { bg: 'bg-[#1a1f36]', text: 'text-white', accent: 'text-[#c9a227]', secondary: 'text-[#8b0000]' },
    icon: Briefcase,
    isInstagramStyle: true
  },
  {
    id: 'swiss',
    name: 'Swiss Grid',
    description: 'Bold typography, grids, and primary colors.',
    colors: { bg: 'bg-gray-100', text: 'text-black', accent: 'text-red-600', secondary: 'text-blue-600' },
    icon: LayoutGrid,
    isInstagramStyle: true
  },
  {
    id: 'spotify',
    name: 'Spotify Wrapped',
    description: 'Dark mode, green accents, and playlist vibes.',
    colors: { bg: 'bg-[#121212]', text: 'text-white', accent: 'text-[#1DB954]', secondary: 'text-[#B3B3B3]' },
    icon: Music,
    isInstagramStyle: true
  },
  {
    id: 'harrypotter',
    name: 'Wizarding World',
    description: 'Magical parchment, spells, and Hogwarts aesthetics.',
    colors: { bg: 'bg-[#f8e7be]', text: 'text-[#2c1810]', accent: 'text-[#740001]', secondary: 'text-[#d3a625]' },
    icon: Scroll,
    isInstagramStyle: true
  },
  {
    id: 'shinchan',
    name: 'Naughty Kid',
    description: 'Playful, colorful style inspired by the mischievous kindergartener.',
    colors: { bg: 'bg-yellow-400', text: 'text-red-600', accent: 'text-blue-500', secondary: 'text-green-500' },
    icon: Box,
    isInstagramStyle: true
  }
];

export const PARSER_PATTERNS = {};
