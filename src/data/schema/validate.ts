import type { Entity, EntityType } from '../../utils/types';
import type { DatasetEnvelope, ValidationIssue, ValidationReport } from '../dataset/types';

const ENTITY_TYPES: EntityType[] = ['city', 'school', 'county', 'special', 'college'];
const MEASURE_RESULTS = ['PASS', 'FAIL', 'BOARD'] as const;

function isObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function isNumber(v: unknown): v is number {
  return typeof v === 'number' && Number.isFinite(v);
}

function isString(v: unknown): v is string {
  return typeof v === 'string' && v.trim().length > 0;
}

function pushIssue(
  issues: ValidationIssue[],
  severity: ValidationIssue['severity'],
  path: string,
  message: string,
  entityId?: string,
) {
  issues.push({ severity, path, message, entityId });
}

function validateRecentMeasures(raw: unknown, basePath: string, entityId: string, issues: ValidationIssue[]) {
  if (!Array.isArray(raw)) {
    pushIssue(issues, 'error', `${basePath}.recentMeasures`, 'Must be an array', entityId);
    return;
  }
  raw.forEach((m, i) => {
    const p = `${basePath}.recentMeasures[${i}]`;
    if (!isObject(m)) {
      pushIssue(issues, 'error', p, 'Must be an object', entityId);
      return;
    }
    if (!isNumber(m.year)) pushIssue(issues, 'error', `${p}.year`, 'Must be a number', entityId);
    if (!isString(m.name)) pushIssue(issues, 'error', `${p}.name`, 'Must be a non-empty string', entityId);
    if (!MEASURE_RESULTS.includes(m.result as (typeof MEASURE_RESULTS)[number])) {
      pushIssue(issues, 'error', `${p}.result`, 'Must be PASS, FAIL, or BOARD', entityId);
    }
    if (!isNumber(m.yes)) pushIssue(issues, 'warning', `${p}.yes`, 'Missing or invalid yes percentage', entityId);
  });
}

function validateMeasureScenario(
  raw: unknown,
  basePath: string,
  entityId: string,
  tool: string,
  issues: ValidationIssue[],
) {
  if (raw == null) {
    pushIssue(issues, 'warning', basePath, `${tool} scenario missing — tool will be unavailable`, entityId);
    return;
  }
  if (!isObject(raw)) {
    pushIssue(issues, 'error', basePath, 'Must be an object', entityId);
    return;
  }
  if (!isNumber(raw.modeledSupport)) {
    pushIssue(issues, 'warning', `${basePath}.modeledSupport`, 'Missing modeled support — tool will be unavailable', entityId);
  } else if (raw.modeledSupport <= 0 || raw.modeledSupport > 100) {
    pushIssue(issues, 'warning', `${basePath}.modeledSupport`, 'Should be between 1 and 100', entityId);
  }

  if (tool === 'parcelTax') {
    if (!isNumber(raw.rate) && !isNumber(raw.gross)) {
      pushIssue(issues, 'warning', basePath, 'Need rate or gross for parcel tax sizing', entityId);
    }
  } else if (tool === 'gobond') {
    if (!isNumber(raw.amount)) {
      pushIssue(issues, 'warning', `${basePath}.amount`, 'Missing bond amount', entityId);
    }
  } else if (tool === 'saleTax') {
    if (!isNumber(raw.increment)) {
      pushIssue(issues, 'warning', `${basePath}.increment`, 'Missing sales tax increment', entityId);
    }
  }
}

function validateEntity(raw: unknown, index: number, issues: ValidationIssue[]): Entity | null {
  const base = `entities[${index}]`;
  if (!isObject(raw)) {
    pushIssue(issues, 'error', base, 'Must be an object');
    return null;
  }

  const entityId = isString(raw.id) ? raw.id : undefined;

  if (!isString(raw.id)) pushIssue(issues, 'error', `${base}.id`, 'Required non-empty string');
  if (!isString(raw.name)) pushIssue(issues, 'error', `${base}.name`, 'Required non-empty string', entityId);
  if (!isString(raw.state)) pushIssue(issues, 'error', `${base}.state`, 'Required non-empty string', entityId);
  if (!ENTITY_TYPES.includes(raw.type as EntityType)) {
    pushIssue(issues, 'error', `${base}.type`, `Must be one of: ${ENTITY_TYPES.join(', ')}`, entityId);
  }

  if (!isObject(raw.current)) {
    pushIssue(issues, 'error', `${base}.current`, 'Required object', entityId);
  } else {
    validateRecentMeasures(raw.current.recentMeasures, `${base}.current`, entityId ?? String(index), issues);
  }

  if (!isObject(raw.potential)) {
    pushIssue(issues, 'error', `${base}.potential`, 'Required object', entityId);
  } else {
    validateMeasureScenario(raw.potential.parcelTax, `${base}.potential.parcelTax`, entityId ?? String(index), 'parcelTax', issues);
    validateMeasureScenario(raw.potential.gobond, `${base}.potential.gobond`, entityId ?? String(index), 'gobond', issues);
    validateMeasureScenario(raw.potential.saleTax, `${base}.potential.saleTax`, entityId ?? String(index), 'saleTax', issues);
  }

  const hasErrors = issues.some((i) => i.severity === 'error' && (i.entityId === entityId || i.path.startsWith(base)));
  if (hasErrors) return null;

  return raw as unknown as Entity;
}

export function validateEnvelope(data: unknown): ValidationReport {
  const errors: ValidationIssue[] = [];
  const warnings: ValidationIssue[] = [];

  if (Array.isArray(data)) {
    const entities: Entity[] = [];
    data.forEach((item, i) => {
      const entity = validateEntity(item, i, errors);
      if (entity) entities.push(entity);
    });
    return {
      valid: errors.length === 0 && entities.length > 0,
      entityCount: entities.length,
      errors,
      warnings,
    };
  }

  if (!isObject(data)) {
    pushIssue(errors, 'error', 'root', 'Dataset must be a JSON array or { entities: [...] } object');
    return { valid: false, entityCount: 0, errors, warnings };
  }

  const list = data.entities;
  if (!Array.isArray(list)) {
    pushIssue(errors, 'error', 'entities', 'Must be an array when using object envelope');
    return { valid: false, entityCount: 0, errors, warnings };
  }

  const entities: Entity[] = [];
  list.forEach((item, i) => {
    const entity = validateEntity(item, i, errors);
    if (entity) entities.push(entity);
  });

  return {
    valid: errors.length === 0 && entities.length > 0,
    entityCount: entities.length,
    errors,
    warnings,
  };
}

export function checkDuplicateIds(entities: Entity[]): ValidationIssue[] {
  const seen = new Map<string, number>();
  const issues: ValidationIssue[] = [];
  entities.forEach((e, i) => {
    const prev = seen.get(e.id);
    if (prev != null) {
      issues.push({
        severity: 'error',
        path: `entities[${i}].id`,
        message: `Duplicate id "${e.id}" (also at index ${prev})`,
        entityId: e.id,
      });
    } else {
      seen.set(e.id, i);
    }
  });
  return issues;
}

export function parseEnvelope(data: unknown): DatasetEnvelope | null {
  if (Array.isArray(data)) {
    return { entities: data as Entity[] };
  }
  if (isObject(data) && Array.isArray(data.entities)) {
    return {
      show: typeof data.show === 'string' ? data.show : undefined,
      note: typeof data.note === 'string' ? data.note : undefined,
      entities: data.entities as Entity[],
    };
  }
  return null;
}
