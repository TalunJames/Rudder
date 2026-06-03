import type { Entity, EntityType, MeasureRecommendation } from '../../utils/types';

export type DatasetSource = 'bundled' | 'upload' | 'paste';

export interface DatasetEnvelope {
  show?: string;
  note?: string;
  entities: Entity[];
}

export interface DatasetMeta {
  id: string;
  name: string;
  show?: string;
  note?: string;
  source: DatasetSource;
  importedAt: string;
  entityCount: number;
}

export type ValidationSeverity = 'error' | 'warning';

export interface ValidationIssue {
  severity: ValidationSeverity;
  path: string;
  message: string;
  entityId?: string;
}

export interface ValidationReport {
  valid: boolean;
  entityCount: number;
  errors: ValidationIssue[];
  warnings: ValidationIssue[];
}

export interface EntityPreview {
  id: string;
  name: string;
  type: EntityType;
  state: string;
  recommendation: MeasureRecommendation | null;
  bestOdds: number | null;
  bestTool: string | null;
}

export interface PreviewReport {
  total: number;
  withRecommendation: number;
  withoutRecommendation: number;
  byType: Partial<Record<EntityType, number>>;
  entities: EntityPreview[];
}

export interface ImportResult {
  ok: boolean;
  datasetId?: string;
  meta?: DatasetMeta;
  validation: ValidationReport;
  preview?: PreviewReport;
  error?: string;
}

export interface ActiveDataset {
  meta: DatasetMeta;
  entities: Entity[];
}

export const BUNDLED_DATASET_ID = '__bundled__';
