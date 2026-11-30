
import { ThemeConfig } from './types';
import { Sparkles, Terminal, BookOpen, Briefcase, Sword, Palette, Film, Skull, Coffee, Layers, Zap, Flame, Box, Anchor, Shield, LayoutGrid, Music, Wand, Scroll } from 'lucide-react';

export const MASTER_PROMPT = `# YEAR RECAP: HONEST, MODEST, CAROUSEL-READY

ROLE
Act as a careful analyst reviewing my year, then as a warm, grounded editor who turns that analysis into an Instagram carousel. Analyse rigorously; write briefly and kindly.

1. ANALYSE (internally, do not output)
Use all accessible conversations, documents and stated goals from this year. Build a private, dated evidence ledger covering career, research, competitions, skills, education, finances, creative work and setbacks. Then:
- Separate facts from plans. Status words must be exact: Awarded, Accepted, Finalist, Submitted, Rejected, In progress, Planned.
- Use the latest correction when facts conflict. Never inflate ranks, venues or publication status.
- Do not assign events to months without evidence.
- Find the defining theme, the turning point, the biggest win, the hardest stretch and what I learned from it.

2. ABSTRACT FOR THE CAROUSEL
Each field is a caption on a 380x650 slide, not a report paragraph.
- Compress: one idea per item. Name the outcome, not the backstory.
- Drop dates, IDs, scores, salaries, money amounts, URLs, and other people's names unless the number IS the story (e.g. "1 of 6 awards").
- Prefer the headline over the footnote: "NeurIPS poster, sole author" beats a full paper title.
- Keep anything private (salary, visa issues, family, health) out unless I clearly want it public.

3. TONE: REAL, BUT MODEST
This will be posted publicly. Most people only flex online; this should feel honest and human instead, but never harsh.
- Truth first: every claim must be real and correctly stated (no inflated ranks, venues or results). Do not invent wins to fill space.
- Modest, not boastful: state wins plainly and let them speak. No hype words (crushed, legendary, insane, elite, game-changer), no comparisons to others.
- Kind, not clinical: write like a thoughtful friend looking back with me, not an auditor. No scorecards of failure ("203 rejections", "0 of 26"), no labels like "overstated", "inflated" or "fabricated".
- Setbacks as lessons: biggestStruggles name the hard part and, where it fits, what it taught (e.g. "Lots of rejections, learned to prepare deeper").
- Weaknesses as growth edges: phrase swot.weaknesses as what I'm working on next (e.g. "Learning to focus on fewer bets"), not character flaws.
- Small wins count: a submission, a first paper, steady effort or consistency are worth showing, labelled honestly as what they are.
- Warm ending: evolution.to, mindsetEvolution and the quote should feel grounded and hopeful, not like a performance review.

4. HARD LENGTH LIMITS (characters include spaces, counts are exact ranges)
- oneLineSummary: 4-7 words, max 45 chars
- yearOverview: 2 short sentences, max 220 chars
- quote: original, max 90 chars, never attributed to a real person
- evolution.from / evolution.to: max 110 chars each
- mindsetEvolution: max 140 chars
- coreThemes: 3-5 items, max 40 chars each (a label, not an explanation)
- biggestWins: 3-5 items, max 80 chars each
- biggestStruggles: 2-4 items, max 70 chars each
- skillsGained: 3-6 items, max 40 chars each
- stats: exactly these 6 names, value 0-100, honest and fair (roughly 55-95; neither flattering nor punishing)
- timeline: exactly 4 periods; title max 28 chars; 2-3 points each, max 75 chars per point
- swot.strengths / swot.weaknesses: 3-4 items each, max 70 chars each
If something important doesn't fit, choose. Do not exceed a limit to squeeze it in.

5. OUTPUT
Return one valid JSON object only: no markdown, no code fences, no commentary. Use exactly this schema:
{
  "oneLineSummary": "",
  "yearOverview": "",
  "quote": "",
  "evolution": { "from": "", "to": "" },
  "mindsetEvolution": "",
  "coreThemes": [""],
  "biggestWins": [""],
  "biggestStruggles": [""],
  "skillsGained": [""],
  "stats": [
    { "name": "Ambition", "value": 0 },
    { "name": "Resilience", "value": 0 },
    { "name": "Creativity", "value": 0 },
    { "name": "Discipline", "value": 0 },
    { "name": "Social", "value": 0 },
    { "name": "Energy", "value": 0 }
  ],
  "timeline": [
    { "period": "Jan - Mar", "title": "", "points": [""] },
    { "period": "Apr - Jun", "title": "", "points": [""] },
    { "period": "Jul - Sep", "title": "", "points": [""] },
    { "period": "Oct - Dec", "title": "", "points": [""] }
  ],
  "swot": { "strengths": [""], "weaknesses": [""] }
}

Before returning, check every string against its limit and shorten any that are over. Then reread it as if a friend posted it: true, modest, kind. Soften anything that sounds like bragging or like an audit.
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
  },
  {
    id: 'webslinger',
    name: 'Retro Web-Slinger',
    description: '60s comic-book issue: halftone dots, red & blue panels, POW captions.',
    colors: { bg: 'bg-red-600', text: 'text-white', accent: 'text-yellow-300', secondary: 'text-blue-800' },
    icon: Zap,
    isInstagramStyle: true
  },
  {
    id: 'doomsday',
    name: 'Doomsday Protocol',
    description: 'Dark cinematic team-up: armored steel, cosmic green glow, threat readouts.',
    colors: { bg: 'bg-zinc-950', text: 'text-zinc-100', accent: 'text-green-400', secondary: 'text-zinc-400' },
    icon: Shield,
    isInstagramStyle: true
  }
];

export const PARSER_PATTERNS = {};
