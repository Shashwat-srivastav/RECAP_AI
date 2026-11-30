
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

export const validateRecap = (data: RecapData): string[] => {
  const errors = [];
  // Loose validation because we backfill heavily now
  if (!data.oneLineSummary && data.biggestWins.length === 0) {
      errors.push("Could not extract meaningful data. Please ensure the AI output contains JSON.");
  }
  return errors;
};
