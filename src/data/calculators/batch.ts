import type { Entity, EntityType } from '../../utils/types';
import type { EntityPreview, PreviewReport } from '../dataset/types';
import { computeMeasureRecommendation } from './measureEngine';

export function buildPreviewReport(entities: Entity[]): PreviewReport {
  const byType: Partial<Record<EntityType, number>> = {};
  let withRecommendation = 0;

  const previews: EntityPreview[] = entities.map((entity) => {
    byType[entity.type] = (byType[entity.type] ?? 0) + 1;
    const recommendation = computeMeasureRecommendation(entity);
    if (recommendation) withRecommendation += 1;
    return {
      id: entity.id,
      name: entity.name,
      type: entity.type,
      state: entity.state,
      recommendation,
      bestOdds: recommendation?.best.odds ?? null,
      bestTool: recommendation?.best.label ?? null,
    };
  });

  return {
    total: entities.length,
    withRecommendation,
    withoutRecommendation: entities.length - withRecommendation,
    byType,
    entities: previews.sort((a, b) => (b.bestOdds ?? -1) - (a.bestOdds ?? -1)),
  };
}

export function summarizePreview(preview: PreviewReport): string {
  const typeParts = Object.entries(preview.byType)
    .map(([t, n]) => `${n} ${t}`)
    .join(', ');
  return `${preview.total} jurisdictions (${typeParts}). ${preview.withRecommendation} ready for dashboard, ${preview.withoutRecommendation} need more potential data.`;
}
