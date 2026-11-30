import { RecapData, ThemeId } from '../types';

/**
 * Transparent theme recommendations from the user's own recap.
 * Each theme lists the words and stats that suit its vibe; we count which of
 * those words actually appear in the recap and explain the match in plain
 * language ("Mentions research, paper"), so the suggestion never feels random.
 */

export type ThemeCategory = 'anime' | 'pop' | 'design' | 'classic';

export const CATEGORY_LABELS: Record<ThemeCategory, string> = {
  anime: 'Anime & games',
  pop: 'Movies, TV & music',
  design: 'Clean & aesthetic',
  classic: 'Single page',
};

interface ThemeMeta {
  category: ThemeCategory;
  /** Short vibe shown on the card, e.g. "Bold · Comic" */
  vibe: string;
  /** Who it's for, shown in the preview panel */
  bestFor: string;
  keywords: string[];
  stats?: Partial<Record<'Ambition' | 'Resilience' | 'Creativity' | 'Discipline' | 'Social' | 'Energy', true>>;
}

export const THEME_META: Record<ThemeId, ThemeMeta> = {
  sololeveling: { category: 'anime', vibe: 'Gamer · Level-up', bestFor: 'A year of grinding, ranking up and daily streaks', keywords: ['level', 'rank', 'grind', 'streak', 'leaderboard', 'competition', 'contest', 'kaggle', 'leetcode', 'gym', 'fitness', 'daily'], stats: { Ambition: true, Discipline: true } },
  hunter: { category: 'anime', vibe: 'Dark · High-contrast', bestFor: 'Quests, challenges and hard-won progress', keywords: ['challenge', 'hackathon', 'quest', 'exam', 'test', 'compete', 'hunt', 'interview'], stats: { Ambition: true } },
  naruto: { category: 'anime', vibe: 'Never give up', bestFor: 'Comebacks, rejections and stubborn persistence', keywords: ['reject', 'persist', 'comeback', 'failure', 'fail', 'again', 'resilien', 'setback', 'never give up', 'dream'], stats: { Resilience: true } },
  jjk: { category: 'anime', vibe: 'Intense · Dark', bestFor: 'High-pressure years and big breakthroughs', keywords: ['pressure', 'deadline', 'burnout', 'intense', 'breakthrough', 'power', 'limit'], stats: { Energy: true } },
  demonslayer: { category: 'anime', vibe: 'Discipline · Training', bestFor: 'Routines, practice and steady mastery', keywords: ['discipline', 'routine', 'habit', 'practice', 'training', 'consisten', 'master', 'morning'], stats: { Discipline: true } },
  onepiece: { category: 'anime', vibe: 'Adventure · Voyage', bestFor: 'Travel, moves and big journeys', keywords: ['travel', 'trip', 'abroad', 'journey', 'adventure', 'explore', 'move', 'relocat', 'visa', 'international', 'crew'], stats: { Ambition: true } },
  pokemon: { category: 'anime', vibe: 'Retro · Pixel', bestFor: 'Collecting badges, certificates and side quests', keywords: ['certificat', 'badge', 'collect', 'game', 'gaming', 'hobby', 'course', 'retro'], stats: { Energy: true } },
  shinchan: { category: 'anime', vibe: 'Playful · Funny', bestFor: 'Fun, chaotic, light-hearted years', keywords: ['fun', 'funny', 'chaos', 'party', 'friends', 'laugh', 'kid', 'playful'], stats: { Social: true, Energy: true } },
  webslinger: { category: 'pop', vibe: 'Comic · Origin story', bestFor: 'Juggling life, studies and side projects; a year of firsts', keywords: ['first', 'student', 'college', 'campus', 'side project', 'balance', 'juggl', 'origin', 'new', 'learn', 'community'], stats: { Energy: true, Creativity: true } },
  doomsday: { category: 'pop', vibe: 'Cinematic · Epic', bestFor: 'High-stakes missions, teams and big launches', keywords: ['team', 'mission', 'launch', 'lead', 'safety', 'security', 'ai', 'research', 'stakes', 'build', 'ship'], stats: { Ambition: true, Resilience: true } },
  harrypotter: { category: 'pop', vibe: 'Magical · Scholarly', bestFor: 'Study, research, exams and academic milestones', keywords: ['study', 'research', 'paper', 'university', 'phd', 'master', 'msc', 'exam', 'academ', 'book', 'read', 'thesis', 'scholar', 'publication'], stats: { Discipline: true } },
  friends: { category: 'pop', vibe: 'Cozy · Sitcom', bestFor: 'Friends, family and the people who made the year', keywords: ['friend', 'family', 'roommate', 'coffee', 'relationship', 'wedding', 'social', 'together', 'people'], stats: { Social: true } },
  suits: { category: 'pop', vibe: 'Sharp · Professional', bestFor: 'Career moves, offers, clients and promotions', keywords: ['career', 'job', 'offer', 'promotion', 'client', 'interview', 'salary', 'corporate', 'consult', 'finance', 'negotiat', 'law', 'engineer'], stats: { Ambition: true } },
  bollywood: { category: 'pop', vibe: 'Dramatic · Colourful', bestFor: 'Big emotions, celebrations and family drama', keywords: ['celebrat', 'festival', 'wedding', 'drama', 'dance', 'film', 'india', 'family', 'music'], stats: { Social: true, Energy: true } },
  spotify: { category: 'pop', vibe: 'Playlist · Music', bestFor: 'Anyone; the familiar year-in-review look', keywords: ['music', 'playlist', 'song', 'podcast', 'listen', 'concert', 'creator', 'content'], stats: { Creativity: true } },
  aesthetic: { category: 'design', vibe: 'Soft · Pastel', bestFor: 'Self-care, art, writing and gentle growth', keywords: ['self-care', 'wellness', 'mindful', 'poetry', 'poem', 'art', 'journal', 'calm', 'heal', 'creative', 'writing'], stats: { Creativity: true } },
  glassmorphism: { category: 'design', vibe: 'Modern · Sleek', bestFor: 'Designers, product and tech folks', keywords: ['design', 'ui', 'ux', 'product', 'figma', 'app', 'frontend', 'react'], stats: { Creativity: true } },
  neobrutalism: { category: 'design', vibe: 'Bold · Loud', bestFor: 'Founders, makers and indie hackers', keywords: ['startup', 'founder', 'indie', 'hack', 'maker', 'launch', 'saas', 'revenue', 'build'], stats: { Ambition: true, Energy: true } },
  swiss: { category: 'design', vibe: 'Minimal · Grid', bestFor: 'Analytical, data-driven, no-nonsense years', keywords: ['data', 'analysis', 'analytic', 'statistic', 'engineering', 'system', 'model', 'evaluation', 'benchmark'], stats: { Discipline: true } },
  minimal: { category: 'classic', vibe: 'Clean · Portfolio', bestFor: 'A single long page, ideal for LinkedIn or a portfolio', keywords: ['portfolio', 'professional', 'linkedin', 'resume'] },
  cyberpunk: { category: 'classic', vibe: 'Neon · Hacker', bestFor: 'Coders, hackers and crypto people (single page)', keywords: ['code', 'hacker', 'cyber', 'crypto', 'security', 'terminal', 'linux'] },
  journal: { category: 'classic', vibe: 'Paper · Scrapbook', bestFor: 'Reflective writers (single page)', keywords: ['journal', 'diary', 'reflect', 'writing', 'notebook'] },
  corporate: { category: 'classic', vibe: 'Executive · Dark', bestFor: 'Business reviews and leaders (single page)', keywords: ['business', 'manager', 'executive', 'revenue', 'stakeholder', 'quarter'] },
};

export interface Recommendation {
  id: ThemeId;
  score: number;
  reasons: string[];
}

const textOf = (d: RecapData) =>
  [
    d.oneLineSummary, d.yearOverview, d.quote, d.mindsetEvolution,
    d.evolution?.from, d.evolution?.to,
    ...(d.coreThemes || []), ...(d.biggestWins || []), ...(d.skillsGained || []),
    ...(d.biggestStruggles || []),
    ...(d.timeline || []).flatMap(t => [t.title, ...t.points]),
    ...(d.swot?.strengths || []), ...(d.swot?.weaknesses || []),
  ].filter(Boolean).join(' ').toLowerCase();

const hasWord = (text: string, kw: string) =>
  // Short keywords (ai, ui, ux) must match whole words; longer ones may be stems.
  kw.length <= 3 ? new RegExp(`\\b${kw}\\b`).test(text) : text.includes(kw);

/** Show the real word from the recap ("resilience"), not the stem we matched ("resilien"). */
const wordFor = (text: string, kw: string) => {
  if (kw.length <= 3 || kw.includes(' ')) return kw;
  const m = text.match(new RegExp(`\\b[a-z-]*${kw}[a-z-]*`));
  return m ? m[0] : kw;
};

export const recommendThemes = (data: RecapData | null, count = 3): Recommendation[] => {
  if (!data) return [];
  const text = textOf(data);
  const stats = Object.fromEntries((data.stats || []).map(s => [s.name, s.value]));
  const topStats = (data.stats || []).slice().sort((a, b) => b.value - a.value).slice(0, 2).map(s => s.name);

  const scored: Recommendation[] = (Object.keys(THEME_META) as ThemeId[])
    .filter(id => THEME_META[id].category !== 'classic') // recommend carousels; classic stays one click away
    .map(id => {
      const meta = THEME_META[id];
      const hits = meta.keywords.filter(k => hasWord(text, k));
      const statHits = Object.keys(meta.stats || {}).filter(s => topStats.includes(s));
      const score = hits.length * 2 + statHits.length * 1.5;
      const reasons: string[] = [];
      if (hits.length) reasons.push(`Mentions “${hits.slice(0, 3).map(h => wordFor(text, h)).join('”, “')}”`);
      statHits.forEach(s => reasons.push(`High ${s} (${stats[s]})`));
      return { id, score, reasons };
    })
    .sort((a, b) => b.score - a.score);

  const picks = scored.filter(r => r.score > 0).slice(0, count);
  // Fandom styles split people sharply; always keep one clean, neutral option in the picks.
  if (picks.length === count && !picks.some(p => THEME_META[p.id].category === 'design')) {
    const clean = scored.find(r => THEME_META[r.id].category === 'design')!;
    picks[count - 1] = clean.score > 0 ? clean : { id: clean.id, score: 0, reasons: ['A clean option that suits any year'] };
  }
  // Safe, popular fallbacks when the recap gives no signal.
  for (const id of ['spotify', 'aesthetic', 'swiss'] as ThemeId[]) {
    if (picks.length >= count) break;
    if (!picks.some(p => p.id === id)) picks.push({ id, score: 0, reasons: ['Popular, works for any year'] });
  }
  return picks;
};
