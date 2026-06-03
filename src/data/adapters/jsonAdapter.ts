import type { Entity } from '../../utils/types';
import type { DatasetEnvelope } from '../dataset/types';
import { checkDuplicateIds, parseEnvelope, validateEnvelope } from '../schema/validate';
import type { ImportResult, ValidationReport } from '../dataset/types';
import { enrichEntities } from '../calculators/enrich';
import { buildPreviewReport } from '../calculators/batch';

export interface ParsedDataset {
  envelope: DatasetEnvelope;
  validation: ValidationReport;
  entities: Entity[];
}

function mergeValidation(base: ValidationReport, extra: { errors?: ValidationReport['errors']; warnings?: ValidationReport['warnings'] }): ValidationReport {
  const errors = [...base.errors, ...(extra.errors ?? [])];
  const warnings = [...base.warnings, ...(extra.warnings ?? [])];
  return {
    valid: errors.length === 0 && base.entityCount > 0,
    entityCount: base.entityCount,
    errors,
    warnings,
  };
}

export function parseJsonDataset(text: string): { data: unknown; parseError?: string } {
  try {
    return { data: JSON.parse(text) };
  } catch (e) {
    return { data: null, parseError: e instanceof Error ? e.message : 'Invalid JSON' };
  }
}

export function adaptJsonPayload(data: unknown): ParsedDataset | { error: string } {
  const envelope = parseEnvelope(data);
  if (!envelope) {
    return { error: 'Unrecognized format. Expected a JSON array or { "entities": [...] }.' };
  }

  const baseValidation = validateEnvelope(data);
  const dupes = checkDuplicateIds(envelope.entities);
  const validation = mergeValidation(baseValidation, {
    errors: dupes.filter((d) => d.severity === 'error'),
    warnings: dupes.filter((d) => d.severity === 'warning'),
  });

  if (!validation.valid) {
    return {
      envelope,
      validation,
      entities: [],
    };
  }

  const entities = enrichEntities(envelope.entities);
  return { envelope, validation, entities };
}

export function buildImportPreview(parsed: ParsedDataset): ImportResult {
  const preview = buildPreviewReport(parsed.entities);
  return {
    ok: parsed.validation.valid,
    validation: parsed.validation,
    preview,
  };
}

export async function readFileAsText(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ''));
    reader.onerror = () => reject(reader.error ?? new Error('Failed to read file'));
    reader.readAsText(file);
  });
}

export async function adaptJsonFile(file: File): Promise<ParsedDataset | { error: string }> {
  const text = await readFileAsText(file);
  const { data, parseError } = parseJsonDataset(text);
  if (parseError) return { error: parseError };
  return adaptJsonPayload(data);
}
