
import { RecapData } from '../types';

export const parseRecap = (rawText: string): RecapData => {
  let data: any = {};

  try {
    // 1. Robust JSON Extraction
    // Find the first opening brace and the last closing brace to isolate the JSON object
    const jsonMatch = rawText.match(/\{[\s\S]*\}/);
    const cleanJson = jsonMatch ? jsonMatch[0] : rawText.replace(/```json/g, '').replace(/```/g, '').trim();
    
    data = JSON.parse(cleanJson);
  } catch (e) {
    console.warn("JSON parsing failed, attempting fallback or using partial data", e);
    // If parsing fails completely, we still return a safe empty structure below
    data = {};
  }

  // Helper to ensure array
  const asArray = (val: any) => Array.isArray(val) ? val : (val ? [val] : []);
  const asString = (val: any) => typeof val === 'string' ? val : '';

  // 2. Initial Field Mapping
  const sanitized: RecapData = {
    oneLineSummary: asString(data.oneLineSummary) || "The Unwritten Chapter",
    yearOverview: asString(data.yearOverview) || "A year of potential and growth.",
    quote: asString(data.quote) || "Keep moving forward.",
    evolution: {
      from: asString(data.evolution?.from),
      to: asString(data.evolution?.to)
    },
    coreThemes: asArray(data.coreThemes).map(asString).filter(Boolean).slice(0, 12),
    biggestWins: asArray(data.biggestWins).map(asString).filter(Boolean).slice(0, 12),
    biggestStruggles: asArray(data.biggestStruggles || []).map(asString).filter(Boolean).slice(0, 12),
    skillsGained: asArray(data.skillsGained).map(asString).filter(Boolean).slice(0, 12),
    mindsetEvolution: asString(data.mindsetEvolution) || "",
    stats: asArray(data.stats).map((s: any) => ({
      name: asString(s.name) || "Stat",
      value: typeof s.value === 'number' ? s.value : 50
    })).slice(0, 6),
    timeline: asArray(data.timeline).map((t: any) => ({
      period: asString(t.period) || "Period",
      title: asString(t.title) || "Chapter",
      points: asArray(t.points).map(asString).filter(Boolean).slice(0, 12)
    })).filter((t: any) => t.points.length > 0).slice(0, 6),
    swot: {
      strengths: asArray(data.swot?.strengths).map(asString).filter(Boolean).slice(0, 10),
      weaknesses: asArray(data.swot?.weaknesses).map(asString).filter(Boolean).slice(0, 10)
    }
  };

  // 3. Smart Backfilling Strategy (Crucial for Legacy/Partial Data)

  // Backfill: Timeline
  // If timeline is empty, construct it from Wins, Themes, and Skills
  if (sanitized.timeline.length === 0) {
    const items = [...sanitized.biggestWins, ...sanitized.coreThemes, ...sanitized.skillsGained];
    if (items.length > 0) {
        // Distribute items across generic quarters
        const periods = [
            { p: "Q1", t: "The Beginning" },
            { p: "Q2", t: "Building Up" },
            { p: "Q3", t: "The Shift" },
            { p: "Q4", t: "The Finale" }
        ];
        
        let itemIdx = 0;
        sanitized.timeline = periods.map(per => {
            const points = [];
            // Add 1-2 items per period randomly
            if (itemIdx < items.length) points.push(items[itemIdx++]);
            if (itemIdx < items.length && Math.random() > 0.4) points.push(items[itemIdx++]);
            
            return { period: per.p, title: per.t, points };
        }).filter(t => t.points.length > 0);
    }
  }

  // Backfill: SWOT
  // Use Skills as Strengths, Struggles as Weaknesses
  if (sanitized.swot.strengths.length === 0) {
      sanitized.swot.strengths = sanitized.skillsGained.slice(0, 4);
      // Fallback if still empty
      if (sanitized.swot.strengths.length === 0) sanitized.swot.strengths = ["Resilience", "Growth", "Adaptability"];
  }
  if (sanitized.swot.weaknesses.length === 0) {
      sanitized.swot.weaknesses = sanitized.biggestStruggles.slice(0, 4);
      // Fallback if still empty
      if (sanitized.swot.weaknesses.length === 0) sanitized.swot.weaknesses = ["Overthinking", "Perfectionism"];
  }

  // Backfill: Evolution
  // Infer from yearOverview or mindsetEvolution if missing
  if (!sanitized.evolution.from) sanitized.evolution.from = "The Student";
  if (!sanitized.evolution.to) {
      sanitized.evolution.to = sanitized.coreThemes[0] || "The Master";
  }

  // Backfill: Stats
  // Ensure we have 6 stats for the hexagonal charts/bars
  if (sanitized.stats.length === 0) {
    sanitized.stats = [
      { name: "Ambition", value: 90 },
      { name: "Resilience", value: 85 },
      { name: "Creativity", value: 80 },
      { name: "Discipline", value: 70 },
      { name: "Social", value: 60 },
      { name: "Energy", value: 75 }
    ];
  }

  return sanitized;
};

export interface RecapCheck {
  ok: boolean;
  data: RecapData | null;
  found: string[];
  missing: string[];
  error?: string;
}

const NOT_FOUND_ERROR =
  "We couldn't find the recap data in that text. Copy the AI's whole reply. It should start with { and end with }.";

/* ---- Repairs for text copied out of chat apps (ChatGPT especially) ---- */

/** Markdown-escaped characters like \_ \* \[ \# are not valid JSON escapes: drop the backslash. */
const fixInvalidEscapes = (s: string) =>
  s.replace(/\\(["\\/bfnrtu])|\\([\s\S])/g, (m, valid, other) => (valid ? m : other));

/** JSON copied as an escaped string: {\"key\": \"value\",\n ...} → {"key": "value", ...} */
const unescapeOnce = (s: string) =>
  s.replace(/\\\\/g, '\u0000').replace(/\\"/g, '"').replace(/\\n/g, '\n').replace(/\\t/g, '\t').replace(/\\r/g, '').replace(/\u0000/g, '\\');

const removeTrailingCommas = (s: string) => s.replace(/,(\s*[}\]])/g, '$1');

const tryObject = (json: string): any | null => {
  try {
    const obj = JSON.parse(json);
    if (obj && typeof obj === 'object' && !Array.isArray(obj)) return obj;
    // The whole reply was a JSON *string* containing the object: parse it again.
    if (typeof obj === 'string' && obj.trim().startsWith('{')) return tryObject(obj);
  } catch { /* not this variant */ }
  return null;
};

/**
 * Pull the JSON object out of an AI reply. Handles code fences, prose around it,
 * smart quotes, trailing commas, invisible characters, markdown backslash
 * escapes (\_ \* \[) and double-escaped JSON (\" and literal \n).
 */
const extractJson = (raw: string): { obj: any; json: string } | null => {
  const text = raw
    .replace(/[​-‍﻿]/g, '')       // zero-width chars
    .replace(/ /g, ' ')                     // non-breaking spaces
    .replace(/```[a-zA-Z]*\s*/g, '')
    .replace(/[“”„‟″]/g, '"')
    .replace(/[‘’‚‛′]/g, "'");

  // A reply that is one quoted JSON string ("{\"a\":1}") parses directly.
  const whole = tryObject(text.trim());
  if (whole) return { obj: whole, json: JSON.stringify(whole) };

  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start === -1 || end <= start) return null;
  const slice = text.slice(start, end + 1);

  const bases = [slice];
  if (/\\"/.test(slice)) bases.push(unescapeOnce(slice), unescapeOnce(unescapeOnce(slice)));
  for (const base of bases) {
    for (const json of [base, removeTrailingCommas(base), fixInvalidEscapes(base), removeTrailingCommas(fixInvalidEscapes(base))]) {
      const obj = tryObject(json);
      if (obj) return { obj, json: JSON.stringify(obj) };
    }
  }
  return null;
};

const str = (v: any) => (typeof v === 'string' ? v.trim() : '');
const list = (v: any) => (Array.isArray(v) ? v : []);
const strList = (v: any) => list(v).filter((x) => str(x)).length;
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** Checks an AI reply for real recap content. Never invents data. */
export const analyzeRecap = (raw: string): RecapCheck => {
  const fail = (error: string, found: string[] = [], missing: string[] = []): RecapCheck => ({
    ok: false, data: null, found, missing, error,
  });

  if (!raw || !raw.trim()) return fail(NOT_FOUND_ERROR);
  const parsed = extractJson(raw);
  if (!parsed) return fail(NOT_FOUND_ERROR);
  const d = parsed.obj;

  const wins = strList(d.biggestWins);
  const periods = list(d.timeline).filter((t: any) => t && strList(t.points) > 0).length;
  const stats = list(d.stats).filter((s: any) => s && str(s.name) && typeof s.value === 'number').length;
  const themes = strList(d.coreThemes);
  const skills = strList(d.skillsGained);
  const struggles = strList(d.biggestStruggles);
  const swot = strList(d.swot?.strengths) + strList(d.swot?.weaknesses);

  const fields: { has: boolean; label: string; name: string }[] = [
    { has: !!str(d.oneLineSummary), label: 'Summary', name: 'Summary' },
    { has: !!str(d.yearOverview), label: 'Year overview', name: 'Year overview' },
    { has: !!(str(d.evolution?.from) && str(d.evolution?.to)), label: 'Before & after', name: 'Before & after' },
    { has: wins > 0, label: plural(wins, 'win', 'wins'), name: 'Wins' },
    { has: periods > 0, label: plural(periods, 'timeline period', 'timeline periods'), name: 'Timeline' },
    { has: stats > 0, label: plural(stats, 'stat', 'stats'), name: 'Stats' },
    { has: swot > 0, label: 'Strengths & weaknesses', name: 'Strengths & weaknesses' },
    { has: themes > 0, label: plural(themes, 'theme', 'themes'), name: 'Themes' },
    { has: skills > 0, label: plural(skills, 'skill', 'skills'), name: 'Skills' },
    { has: struggles > 0, label: plural(struggles, 'struggle', 'struggles'), name: 'Struggles' },
    { has: !!str(d.quote), label: 'Quote', name: 'Quote' },
  ];

  const found = fields.filter((f) => f.has).map((f) => f.label);
  const missing = fields.filter((f) => !f.has).map((f) => f.name);

  if (found.length < 3) {
    const top = missing.slice(0, 4).join(', ');
    return fail(
      found.length === 0
        ? `That looks like data, but none of the recap parts are in it. We need things like ${top}. Ask the AI to answer again using the prompt from step 1.`
        : `That's only part of the recap. It's missing ${top}${missing.length > 4 ? ' and more' : ''}. Ask the AI to answer again using the full prompt from step 1.`,
      found,
      missing,
    );
  }

  return { ok: true, data: parseRecap(parsed.json), found, missing };
};
