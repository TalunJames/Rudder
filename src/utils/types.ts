// Entity types for the kiosk. Reconciled to the current app's dataset:
// cities, school districts, counties, special districts, community colleges.
export type EntityType = 'city' | 'school' | 'county' | 'special' | 'college';

export interface RecentMeasure {
  year: number;
  name: string;
  result: 'PASS' | 'FAIL' | 'BOARD';
  yes: number;
}

export interface Comp {
  jurisdiction: string;
  measure: string;
  year: number;
  result: string;
  yes: number;
}

export interface EntityCurrent {
  generalFundRevenue?: number;
  revenuePerCapita?: number;
  revenuePerStudent?: number;
  propertyTaxRate?: number;
  salesTaxRate?: number;
  utilityUsersTax?: number;
  transientOccupancy?: number;
  propertyTaxShare?: number;
  basicAidStatus?: boolean;
  perCapitaDebt?: number;
  perStudentDebt?: number;
  recentMeasures: RecentMeasure[];
}

export interface MeasureScenario {
  rate?: number;
  parcels?: number;
  gross?: number;
  amount?: number;
  increment?: number;
  modeledSupport: number;
}

export interface EntityPotential {
  parcelTax: MeasureScenario;
  gobond: MeasureScenario;
  saleTax: MeasureScenario;
  comps: Comp[];
}

export interface Entity {
  id: string;
  type: EntityType;
  name: string;
  state: string;
  county?: string;
  population?: number;
  households?: number;
  enrollment?: number;
  schools?: number;
  campuses?: number;
  parcels?: number;
  serviceArea?: string;
  medianHomeValue?: number;
  assessedValuation?: number;
  nextElection?: string;
  current: EntityCurrent;
  potential: EntityPotential;
}

export interface EntityTypeMeta {
  id: EntityType;
  label: string;
  sublabel: string;
  icon: string;
}

export interface CaseStudy {
  client: string;
  measure: string;
  result: string;
  delta: string;
  year: number;
}

export interface Stat {
  figure: string;
  label: string;
  caption: string;
}

export interface Lead {
  first_name: string;
  last_name: string;
  title: string;
  organization: string;
  email: string;
  phone: string;
  contact_preference: 'email' | 'text' | 'both';
  entity_id: string;
  entity_name: string;
  entity_type: EntityType;
  state: string;
}

// ---------- Multi-tool measure recommendation (win odds + best path + voter cost) ----------
export type RevenueToolKey = 'gobond' | 'parcelTax' | 'saleTax';
export type ToolKind = 'bond' | 'parcel' | 'sales';
export type OddsLevel = 'High' | 'Moderate' | 'Emerging';

// One step on the tax-impact slider. `amount` is the headline value at this
// step (bond principal $, parcel rate $/yr, or sales-tax increment %); the cost
// fields are computed off the pre-modeled data so every number is vetted.
export interface TaxImpactStop {
  key: string;
  label: string;
  amount: number;
  annualHouseholdCost: number | null;
  annualRevenue: number | null;
}

export interface ToolOption {
  key: RevenueToolKey;
  label: string;
  kind: ToolKind;
  available: boolean;
  modeledSupport: number;
  threshold: number;
  thresholdShort: string;
  thresholdLabel: string;
  odds: number;
  oddsLevel: OddsLevel;
  amount: number;
  annualRevenue: number | null;
  stops: TaxImpactStop[];
  recommendedStop: number;
  rationale: string;
}

export interface MeasureRecommendation {
  entity: Entity;
  best: ToolOption;
  options: ToolOption[];
}

export type Screen =
  | 'attract'
  | 'select-type'
  | 'search'
  | 'dashboard'
  | 'comparison'
  | 'contact'
  | 'thank-you'
  | 'admin';
