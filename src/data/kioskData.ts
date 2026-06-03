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

// Measure engine lives in the data layer; re-export for UI imports.
export { computeMeasureRecommendation } from './calculators/measureEngine';
