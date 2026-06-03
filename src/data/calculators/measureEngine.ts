// Measure recommendation engine — extracted from kioskData for the data layer.
import type {
  Entity,
  EntityType,
  RevenueToolKey,
  ToolKind,
  ToolOption,
  TaxImpactStop,
  OddsLevel,
  MeasureRecommendation,
} from '../../utils/types';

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
  return { pct: 50, short: '50%+1', label: '50% + 1 · general tax' };
}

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
    if (kind === 'parcel') return Math.round(raw / 2) * 2;
    return Math.round(raw * 20) / 20;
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
      return { household: amount, revenue };
    }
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
