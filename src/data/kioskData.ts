// Static brand content + the measure-recommendation engine for the Fog Signal
// Strategies kiosk.
//
// Jurisdiction data is NOT here anymore — it is backloaded per show from
// /public/data/jurisdictions.json (schema = the Entity interface in
// src/utils/types.ts) and loaded at boot. Heavy analytics (assessed value,
// debt, full measure history, modeled support, comps) stay PRIVATE: they only
// feed the engine below, which surfaces a win-odds read, a recommended revenue
// path, and a vetted voter-cost band.
import type {
  Entity,
  EntityType,
  EntityTypeMeta,
  CaseStudy,
  Stat,
  RevenueToolKey,
  ToolKind,
  ToolOption,
  TaxImpactStop,
  OddsLevel,
  MeasureRecommendation,
} from '../utils/types';

export const ENTITY_TYPES: EntityTypeMeta[] = [
  { id: 'city', label: 'Cities', sublabel: 'Municipal general fund', icon: 'city' },
  { id: 'school', label: 'School Districts', sublabel: 'K-12, unified & elementary', icon: 'school' },
  { id: 'county', label: 'Counties', sublabel: 'County government', icon: 'county' },
  { id: 'special', label: 'Special Districts', sublabel: 'Fire, water, parks, library', icon: 'special' },
  { id: 'college', label: 'Community Colleges', sublabel: 'Community college districts', icon: 'college' },
];

export const CASE_STUDIES: CaseStudy[] = [
  { client: 'Coastal Unified School District', measure: '$320M GO Bond', result: 'PASSED — 71.2%', delta: '+14 pts over comp', year: 2024 },
  { client: 'City of Riverside', measure: 'Sales Tax Measure', result: 'PASSED — 58.4%', delta: '+6 pts over polling', year: 2024 },
  { client: 'Valley Fire Protection District', measure: 'Parcel Tax Renewal', result: 'PASSED — 79.8%', delta: 'Highest in district history', year: 2023 },
  { client: 'Mountain CCD', measure: '$485M Facilities Bond', result: 'PASSED — 64.7%', delta: 'First passage since 2008', year: 2022 },
];

export const STATS: Stat[] = [
  { figure: '87%', label: 'Win rate across ballot measures', caption: 'Last 5 election cycles' },
  { figure: '$4.2B', label: 'In approved revenue measures', caption: 'Since 2019' },
  { figure: '120+', label: 'Campaigns run', caption: 'Cities, schools, special districts' },
  { figure: '14', label: 'States with active clients', caption: 'Coast to coast' },
];

// Filters the backloaded pool. `entities` is supplied by the boot loader.
export function searchEntities(entities: Entity[], query: string, entityType?: EntityType): Entity[] {
  const pool = entities.filter((e) => !entityType || e.type === entityType);
  const q = query.trim().toLowerCase();
  if (!q) return pool;
  return pool.filter(
    (e) =>
      e.name.toLowerCase().includes(q) ||
      (e.state || '').toLowerCase().includes(q) ||
      (e.county || '').toLowerCase().includes(q),
  );
}

// ============================================================
// MEASURE RECOMMENDATION ENGINE
// Evaluates all three revenue tools a jurisdiction could run (GO bond, parcel
// tax, sales tax), scores each against its applicable passage threshold using
// modeled support + the jurisdiction's ballot-box track record, and returns the
// strongest path plus a vetted voter-cost band for the slider.
// ============================================================
function clampNum(n: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, n));
}

function roundBond(n: number): number {
  if (n <= 0) return 0;
  let step: number;
  if (n >= 1e9) step = 50e6;
  else if (n >= 3e8) step = 25e6;
  else if (n >= 1e8) step = 10e6;
  else if (n >= 1e7) step = 5e6;
  else step = 1e6;
  return Math.round(n / step) * step;
}

const TOOL_LABEL: Record<RevenueToolKey, string> = {
  gobond: 'GO Bond',
  parcelTax: 'Parcel Tax',
  saleTax: 'Sales Tax',
};
const TOOL_KIND: Record<RevenueToolKey, ToolKind> = {
  gobond: 'bond',
  parcelTax: 'parcel',
  saleTax: 'sales',
};

// Typical annual taxable household spend used to estimate a sales-tax cost.
const SALES_TAX_HOUSEHOLD_SPEND = 32_000;

function thresholdFor(tool: RevenueToolKey, type: EntityType): { pct: number; short: string; label: string } {
  const isSchool = type === 'school' || type === 'college';
  if (tool === 'gobond') {
    return isSchool
      ? { pct: 55, short: '55%', label: '55% · Prop 39' }
      : { pct: 66.67, short: '66.7%', label: '66.7% · 2/3 supermajority' };
  }
  if (tool === 'parcelTax') {
    return { pct: 66.67, short: '66.7%', label: '66.7% · 2/3 special tax' };
  }
  // sales tax — general-purpose majority
  return { pct: 50, short: '50%+1', label: '50% + 1 · general tax' };
}

// Win-odds score (6–98) for a tool: modeled support vs. threshold, adjusted by
// the jurisdiction's recent ballot-box history. Past performance is the
// heaviest single signal.
function scoreTool(
  modeledSupport: number,
  threshold: number,
  entity: Entity,
  isBond: boolean,
): { odds: number; level: OddsLevel } {
  const measures = entity.current?.recentMeasures || [];
  const decided = measures.filter((m) => m.result === 'PASS' || m.result === 'FAIL');
  const bonds = decided.filter((m) => /bond/i.test(m.name));
  const relevant = isBond && bonds.length ? bonds : decided;

  const passed = relevant.filter((m) => m.result === 'PASS');
  const passRate = relevant.length ? passed.length / relevant.length : null;
  const avgYes = relevant.length
    ? relevant.reduce((s, m) => s + (m.yes || 0), 0) / relevant.length
    : null;
  const lastResult = relevant.length ? relevant[0].result : null;

  let score = 50;
  score += clampNum((modeledSupport - threshold) * 2, -28, 28);
  if (passRate != null) score += (passRate - 0.5) * 30;
  if (avgYes != null) score += clampNum((avgYes - threshold) * 0.8, -14, 14);
  if (lastResult === 'FAIL') score -= 8;
  score = Math.round(clampNum(score, 6, 98));

  const level: OddsLevel = score >= 70 ? 'High' : score >= 48 ? 'Moderate' : 'Emerging';
  return { odds: score, level };
}

function trackSentence(entity: Entity, isBond: boolean): string {
  const measures = entity.current?.recentMeasures || [];
  const decided = measures.filter((m) => m.result === 'PASS' || m.result === 'FAIL');
  const bonds = decided.filter((m) => /bond/i.test(m.name));
  const relevant = isBond && bonds.length ? bonds : decided;
  const passed = relevant.filter((m) => m.result === 'PASS');
  const passRate = relevant.length ? passed.length / relevant.length : null;
  const avgYes = relevant.length
    ? relevant.reduce((s, m) => s + (m.yes || 0), 0) / relevant.length
    : null;
  const kind = isBond && bonds.length ? 'bond ' : '';
  const yesNote = avgYes != null ? ` (avg ${avgYes.toFixed(0)}% yes)` : '';
  const nm = entity.name;
  if (!relevant.length) return `${nm} has no decided measure on record in the last decade`;
  if (passRate === 1) {
    const howMany =
      relevant.length === 1
        ? `its most recent ${kind}measure`
        : relevant.length === 2
        ? `both of its recent ${kind}measures`
        : `all ${relevant.length} of its recent ${kind}measures`;
    return `${nm} has passed ${howMany}${yesNote}`;
  }
  if (passRate === 0) return `${nm}'s recent ${kind}measures have come up short${yesNote}`;
  return `${nm} has passed ${passed.length} of its last ${relevant.length} ${kind}measures${yesNote}`;
}

// Build the conservative / recommended / aggressive band for a tool, with a
// vetted household-cost figure at each step.
function buildStops(
  tool: RevenueToolKey,
  entity: Entity,
  baseline: number,
  baseRate: number,
  baseGross: number,
  level: OddsLevel,
): { stops: TaxImpactStop[]; amount: number } {
  const factor = level === 'High' ? 1.0 : level === 'Moderate' ? 0.9 : 0.78;
  const variants: [string, string, number][] = [
    ['conservative', 'Conservative', 0.82],
    ['recommended', 'Recommended', 1.0],
    ['aggressive', 'Aggressive', 1.18],
  ];
  const kind = TOOL_KIND[tool];

  const shape = (raw: number): number => {
    if (kind === 'bond') return roundBond(raw);
    if (kind === 'parcel') return Math.round(raw / 2) * 2; // nearest $2/yr
    return Math.round(raw * 20) / 20; // nearest 0.05% for sales
  };

  const cost = (amount: number): { household: number | null; revenue: number | null } => {
    if (kind === 'bond') {
      const ratePer100k = baseline ? baseRate * (amount / baseline) : 0;
      const household = entity.medianHomeValue
        ? (ratePer100k * entity.medianHomeValue) / 100_000
        : null;
      return { household, revenue: null };
    }
    if (kind === 'parcel') {
      const revenue = baseline ? baseGross * (amount / baseline) : null;
      return { household: amount, revenue }; // rate ≈ per-parcel annual cost
    }
    // sales: amount is the % increment
    const revenue = baseline ? baseGross * (amount / baseline) : null;
    const household = (amount / 100) * SALES_TAX_HOUSEHOLD_SPEND;
    return { household, revenue };
  };

  const recommended = shape(baseline * factor);
  const stops: TaxImpactStop[] = variants.map(([key, label, mult]) => {
    const amount = shape(recommended * mult);
    const { household, revenue } = cost(amount);
    return { key, label, amount, annualHouseholdCost: household, annualRevenue: revenue };
  });
  return { stops, amount: recommended };
}

function buildToolOption(tool: RevenueToolKey, entity: Entity): ToolOption | null {
  const scen = entity.potential?.[tool];
  if (!scen) return null;

  const kind = TOOL_KIND[tool];
  const modeledSupport = scen.modeledSupport || 0;

  // Per-tool baseline + availability.
  let baseline = 0;
  let baseRate = 0;
  let baseGross = 0;
  if (tool === 'gobond') {
    baseline = scen.amount || 0;
    baseRate = scen.rate || 0;
  } else if (tool === 'parcelTax') {
    baseline = scen.rate || 0;
    baseGross = scen.gross || 0;
  } else {
    baseline = scen.increment || 0;
    baseGross = scen.gross || 0;
  }

  const available = baseline > 0 && modeledSupport > 0;
  const { pct: threshold, short: thresholdShort, label: thresholdLabel } = thresholdFor(tool, entity.type);
  const isBond = tool === 'gobond';
  const { odds, level } = scoreTool(modeledSupport, threshold, entity, isBond);
  const { stops, amount } = buildStops(tool, entity, baseline, baseRate, baseGross, level);

  const supportTail =
    modeledSupport >= threshold
      ? `clears the ${thresholdShort} threshold`
      : `sits just under the ${thresholdShort} threshold — within reach with a disciplined campaign`;
  const sizing =
    level === 'High'
      ? 'so we size the ask at the top of the modeled range.'
      : level === 'Moderate'
      ? 'so we trim the ask slightly below modeled capacity to protect the margin.'
      : 'so we recommend a conservative ask and a campaign-first plan.';
  const rationale = `${trackSentence(entity, isBond)}. Modeled support of ${modeledSupport}% ${supportTail}, ${sizing}`;

  const recommendedStop = stops.findIndex((s) => s.key === 'recommended');
  const annualRevenue = kind === 'bond' ? null : stops[recommendedStop]?.annualRevenue ?? null;

  return {
    key: tool,
    label: TOOL_LABEL[tool],
    kind,
    available,
    modeledSupport,
    threshold,
    thresholdShort,
    thresholdLabel,
    odds,
    oddsLevel: level,
    amount,
    annualRevenue,
    stops,
    recommendedStop: recommendedStop < 0 ? 0 : recommendedStop,
    rationale,
  };
}

export function computeMeasureRecommendation(entity: Entity): MeasureRecommendation | null {
  if (!entity?.potential) return null;
  const tools: RevenueToolKey[] = ['gobond', 'parcelTax', 'saleTax'];
  const options = tools
    .map((t) => buildToolOption(t, entity))
    .filter((o): o is ToolOption => o != null && o.available)
    .sort((a, b) => b.odds - a.odds || b.modeledSupport - a.modeledSupport);

  if (!options.length) return null;
  return { entity, best: options[0], options };
}
